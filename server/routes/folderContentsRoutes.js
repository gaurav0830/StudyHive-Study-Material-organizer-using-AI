const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Folder = require("../Model/folderSchema");
const FileFolder = require("../Model/FileFolder");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const { GridFSBucket, ObjectId } = require("mongodb");
const { default: axios } = require("axios");
const GeneratedAnswer = require("../Model/GeneratedAnswer");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const isScannedPdfGridFS = async (fileId) => {
  return new Promise((resolve) => {
    try {
      const db = mongoose.connection.getClient().db("studyhive");
      const bucket = new GridFSBucket(db, { bucketName: "uploads" });
      const downloadStream = bucket.openDownloadStream(new ObjectId(fileId));

      let dataBuffer = Buffer.alloc(0);
      downloadStream.on("data", (chunk) => {
        dataBuffer = Buffer.concat([dataBuffer, chunk]);
      });

      downloadStream.on("end", async () => {
        try {
          const data = await pdfParse(dataBuffer);
          const textLength = (data.text || "").trim().length;
          const numPages = data.numpages || 1;
          const textPerPage = textLength / numPages;

          if (textPerPage < 10) {
            return resolve(true);
          }
          resolve(false);
        } catch {
          resolve(true);
        }
      });

      downloadStream.on("error", () => resolve(true));
    } catch {
      resolve(true);
    }
  });
};

const extractPdfTextFromGridFS = async (fileId) => {
  return new Promise((resolve, reject) => {
    try {
      const db = mongoose.connection.getClient().db("studyhive");
      const bucket = new GridFSBucket(db, { bucketName: "uploads" });
      const downloadStream = bucket.openDownloadStream(new ObjectId(fileId));

      let dataBuffer = Buffer.alloc(0);
      downloadStream.on("data", (chunk) => {
        dataBuffer = Buffer.concat([dataBuffer, chunk]);
      });

      downloadStream.on("end", async () => {
        try {
          const data = await pdfParse(dataBuffer);
          resolve(data.text);
        } catch {
          reject("Failed to parse PDF");
        }
      });

      downloadStream.on("error", () =>
        reject("Failed to read PDF from GridFS")
      );
    } catch (err) {
      reject(err.message);
    }
  });
};

const saveGridFSToTemp = async (fileId, outputPath) => {
  const db = mongoose.connection.getClient().db("studyhive");
  const bucket = new GridFSBucket(db, { bucketName: "uploads" });

  return new Promise((resolve, reject) => {
    const downloadStream = bucket.openDownloadStream(new ObjectId(fileId));
    const writeStream = fs.createWriteStream(outputPath);

    downloadStream.pipe(writeStream);

    writeStream.on("finish", resolve);
    writeStream.on("error", reject);
  });
};

const extractTableFromPDF = (pdfPath) => {
  return new Promise((resolve, reject) => {
    const tabulaJar = path.join(
      __dirname,
      "../utils/tabula/tabula-1.0.5-jar-with-dependencies.jar"
    );
    const command = `java -jar "${tabulaJar}" -p all -f JSON "${pdfPath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) return reject(`Tabula error: ${stderr}`);
      try {
        const json = JSON.parse(stdout);
        resolve(json);
      } catch (err) {
        reject("Failed to parse Tabula output");
      }
    });
  });
};
router.get("/all", async (req, res) => {
  console.log("🔥 Hit GET /api/folder/contents/all");
  const userId = req.user?._id || req.session?.user?._id;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid or missing user ID" });
  }

  try {
    const folders = await Folder.find({ user: userId, parent: null });
    const files = await FileFolder.find({ user: userId, folder: null });
    const validFiles = [];

    for (const file of files) {
      const isImage = file.mimetype?.startsWith("image/");
      const isPdf = file.mimetype === "application/pdf";
      if (isImage) continue;
      if (isPdf) {
        const scanned = await isScannedPdfGridFS(file.fileId);
        if (!scanned) validFiles.push(file);
      }
    }

    res.json({ folders, files: validFiles });
  } catch (err) {
    console.error("❌ Error fetching root contents:", err);
    res.status(500).json({ message: "Failed to fetch root contents" });
  }
});

router.get("/", async (req, res) => {
  let folderId = req.query.folderId;
  folderId = Array.isArray(folderId) ? folderId[0] : folderId;
  folderId = folderId?.trim();

  const userId = req.user?._id || req.session?.user?._id;
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid or missing user ID" });
  }
  if (!folderId || !mongoose.Types.ObjectId.isValid(folderId)) {
    return res.status(400).json({ message: "Invalid folder ID" });
  }

  try {
    const folders = await Folder.find({ parent: folderId, user: userId });
    const files = await FileFolder.find({ folder: folderId, user: userId });
    const validFiles = [];

    for (const file of files) {
      const isImage = file.mimetype?.startsWith("image/");
      const isPdf = file.mimetype === "application/pdf";
      if (isImage) continue;
      if (isPdf) {
        const scanned = await isScannedPdfGridFS(file.fileId);
        if (!scanned) validFiles.push(file);
      }
    }

    res.json({ folders, files: validFiles });
  } catch (err) {
    console.error("❌ Error fetching folder contents:", err);
    res.status(500).json({ message: "Failed to fetch folder contents" });
  }
});

// Updated generate-answers-or-summary route with logic to exclude BL, CO, PO columns and only extract question number, question text, and marks.
router.post("/generate-answers-or-summary", async (req, res) => {
  let { fileId, description, marks, isSummary, isQuestionPaper } = req.body;
  const userId = req.user?._id || req.session?.user?._id;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid or missing user ID" });
  }

  if (typeof fileId === "object" && fileId.$oid) {
    fileId = fileId.$oid;
  }

  if (!fileId || !mongoose.Types.ObjectId.isValid(fileId)) {
    return res.status(400).json({ message: "Invalid or missing fileId" });
  }

  try {
    const fileDoc = await FileFolder.findOne({
      fileId: new mongoose.Types.ObjectId(fileId),
      user: userId,
    });

    if (!fileDoc) {
      return res
        .status(404)
        .json({ message: "File not found or unauthorized" });
    }

    let prompt = "";

    if (isQuestionPaper) {
      if (!marks) {
        return res
          .status(400)
          .json({ message: "Mark type is required for question papers." });
      }

      const tempPath = path.join(__dirname, "../temp/temp.pdf");
      await saveGridFSToTemp(fileId, tempPath);
      const tableData = await extractTableFromPDF(tempPath);
      fs.unlinkSync(tempPath);

      const extractedQuestions = [];

      tableData.forEach((table) => {
        table.data.forEach((row) => {
          const cells = row.map((cell) => cell.text.trim()).filter(Boolean);
          if (cells.length < 3) return;

          let qNoCandidate = cells[0]
            .replace(/\s+/g, "") // Remove spaces
            .replace(/[\.\)\(]/g, ""); // Remove dots, parentheses

          console.log("Raw Question No Extracted:", qNoCandidate);

          // Accept formats like 1, 2, 3a, 4b, 5A etc.
          const qNoMatch = qNoCandidate.match(/^\d{1,2}[a-zA-Z]?$/);
          if (!qNoMatch) return;

          const marksCandidate = cells[cells.length - 1];
          const marksMatch = marksCandidate.match(/\d+/);
          if (!marksMatch) return;

          const marksInt = parseInt(marksMatch[0]);
          if (![2, 5, 8, 10].includes(marksInt)) return; // Accept typical marks only

          // Remove BL, CO, PO columns if present
          const excludeIndex = cells.findIndex((c) =>
            ["BL", "CO", "PO"].includes(c.toUpperCase())
          );

          const questionText =
            excludeIndex !== -1
              ? cells.slice(1, excludeIndex).join(" ")
              : cells.slice(1, cells.length - 1).join(" ");

          if (!questionText) return;

          extractedQuestions.push({
            number: qNoCandidate,
            question: questionText,
            marks: marksInt,
          });
        });
      });

      if (extractedQuestions.length === 0) {
        return res
          .status(400)
          .json({
            message:
              "Unable to detect questions with marks. Please verify the document structure.",
          });
      }

      if (marks === "All") {
        prompt = `You are an expert teacher. Below are questions from a Model Question Paper with their marks. Generate clear, concise answers for each based on its marks (short answers for 2 marks, detailed answers for 8/10 marks):\n\n`;
        extractedQuestions.forEach((q) => {
          prompt += `Q${q.number}. ${q.question} (${q.marks} Marks)\nAnswer:\n\n`;
        });
      } else {
        prompt = `You are an expert teacher. From this Model Question Paper, generate clear and concise answers specifically for the ${marks}-mark questions only:\n\n`;
        extractedQuestions.forEach((q) => {
          if (q.marks === parseInt(marks)) {
            prompt += `Q${q.number}. ${q.question} (${q.marks} Marks)\nAnswer:\n\n`;
          }
        });
      }
    } else if (isSummary) {
      const text = await extractPdfTextFromGridFS(fileId);
      if (!text || text.trim().length < 50) {
        return res
          .status(400)
          .json({ message: "PDF content is too short or empty" });
      }

      if (description?.trim()) {
        prompt = `You are an AI summarizer. Based on the following notes, generate a summary focusing on: "${description.trim()}":\n\n${text}`;
      } else {
        prompt = `You are an AI summarizer. Please generate a clear and concise summary of approximately 200 words for the following notes:\n\n${text}`;
      }
    } else {
      const text = await extractPdfTextFromGridFS(fileId);
      if (!text || text.trim().length < 50) {
        return res
          .status(400)
          .json({ message: "PDF content is too short or empty" });
      }

      if (description?.trim()) {
        prompt = `You are an AI assistant. Based on the following content, generate a response or summary focusing on: "${description.trim()}":\n\n${text}`;
      } else {
        prompt = `You are an AI assistant. Please summarize the following content clearly and concisely:\n\n${text}`;
      }
    }

    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2:latest",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      return res
        .status(500)
        .json({ message: `Ollama server error: ${response.status}` });
    }

    const stream = response.body;
    const decoder = new TextDecoder();
    let resultText = "";

    for await (const chunk of stream) {
      const textChunk = decoder.decode(chunk, { stream: true });
      const lines = textChunk.split("\n").filter(Boolean);
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          if (parsed?.message?.content) {
            resultText += parsed.message.content;
          }
        } catch {
          // Ignore malformed chunks
        }
      }
    }

    if (resultText.trim().length < 5) {
      return res.status(500).json({ message: "No valid response from Ollama" });
    }

    await GeneratedAnswer.create({
      user: userId,
      fileId,
      folderId: fileDoc.folder || null,
      content: resultText,
      description: description?.trim() || "",
      marks: marks || "",
    });

    return res.json({ result: resultText });
  } catch (err) {
    console.error("Error generating AI response:", err);
    return res
      .status(500)
      .json({ message: err.message || "Internal server error" });
  }
});

router.post("/extract-text-and-marks", async (req, res) => {
  let { fileId } = req.body;
  const userId = req.user?._id || req.session?.user?._id;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid or missing user ID" });
  }

  if (typeof fileId === "object" && fileId.$oid) {
    fileId = fileId.$oid;
  }

  if (!fileId || !mongoose.Types.ObjectId.isValid(fileId)) {
    return res.status(400).json({ message: "Invalid or missing fileId" });
  }

  try {
    const fileDoc = await FileFolder.findOne({
      fileId: new mongoose.Types.ObjectId(fileId),
      user: userId,
    });

    if (!fileDoc) {
      return res
        .status(404)
        .json({ message: "File not found or unauthorized" });
    }

    const text = await extractPdfTextFromGridFS(fileId);
    if (!text || text.trim().length < 20) {
      return res
        .status(400)
        .json({ message: "PDF content is too short or empty" });
    }

    const lowerText = text.toLowerCase();
    const isQuestionPaper =
      lowerText.includes("model question paper") ||
      lowerText.includes("maximum marks") ||
      lowerText.includes("duration:");

    const extractedQuestions = [];

    // Regex to extract: question number, question text, marks (2,5,8,10)
    const regex = /^(\d{1,2}[a-zA-Z]?)\)?\.?\s+(.*?)\s+\(?([25810])\)?\s*Marks?/gim;
    let match;

    while ((match = regex.exec(text)) !== null) {
      extractedQuestions.push({
        number: match[1],
        question: match[2].trim(),
        marks: parseInt(match[3]),
      });
    }

    return res.json({
      isQuestionPaper,
      extractedQuestions,
      plainText: text,
    });
  } catch (err) {
    console.error("Error extracting questions:", err);
    return res
      .status(500)
      .json({ message: err.message || "Internal server error" });
  }
});


module.exports = router;
