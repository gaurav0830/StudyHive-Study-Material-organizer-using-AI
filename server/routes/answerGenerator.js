const express = require("express");
const router = express.Router();
const pdfParse = require("pdf-parse");
const axios = require("axios");
const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");
const File = require("../Model/FileFolder");
const GeneratedAnswer = require("../Model/GeneratedAnswer");

// 🔍 Detect scanned/image PDFs
async function isImagePDF(buffer) {
  const data = await pdfParse(buffer);
  return data.text.trim().length < 20; // scanned/image-based PDFs usually extract minimal text
}

async function getFileBufferFromGridFS(filename) {
  const client = mongoose.connection.getClient();
  const bucket = new GridFSBucket(client.db(), { bucketName: "uploads" });

  const chunks = [];
  return new Promise((resolve, reject) => {
    bucket
      .openDownloadStreamByName(filename)
      .on("data", (chunk) => chunks.push(chunk))
      .on("error", reject)
      .on("end", () => resolve(Buffer.concat(chunks)));
  });
}

// 🤖 Generate answer using Ollama (LLaMA2)
async function generateAnswer(text, marks) {
  const prompt = `Answer this question for a ${marks}-mark exam:\n\n"${text}"`;
  const response = await axios.post("http://localhost:11434/api/generate", {
    model: "llama2",
    prompt,
    stream: false,
  });
  return response.data.response;
}

// 📥 Get PDF buffer from GridFS using filename
async function getFileBufferFromGridFS(filename) {
  const client = mongoose.connection.getClient();
  const bucket = new GridFSBucket(client.db(), { bucketName: "uploads" });

  const chunks = [];
  return new Promise((resolve, reject) => {
    bucket
      .openDownloadStreamByName(filename)
      .on("data", (chunk) => chunks.push(chunk))
      .on("error", reject)
      .on("end", () => resolve(Buffer.concat(chunks)));
  });
}

// 📂 GET all stored files for selection
router.get("/stored-files", async (req, res) => {
  try {
    const files = await File.find({}, "_id originalname");
    res.json({ files });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch files." });
  }
});

function extractSectionByHeading(text, sectionName) {
  const lines = text.split("\n").map((line) => line.trim());

  const sectionRegex = new RegExp(`^(\\d+\\.?\\s*)?${sectionName}\\s*$`, "i"); // matches "1. Introduction", "INTRODUCTION"
  const nextHeadingRegex = /^(\d+\.\s*)?[A-Z][A-Za-z\s]{3,}$/; // likely next heading (e.g., "2. Methodology")

  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (sectionRegex.test(lines[i])) {
      start = i;
      break;
    }
  }

  if (start === -1) return null; // Section not found

  let end = lines.length;
  for (let j = start + 1; j < lines.length; j++) {
    if (nextHeadingRegex.test(lines[j]) && !sectionRegex.test(lines[j])) {
      end = j;
      break;
    }
  }

  return lines
    .slice(start + 1, end)
    .join(" ")
    .trim();
}

// Improved question extraction function
function extractPartAQuestionsOnly(text) {
  const questions = [];
  const lines = text.split("\n");
  let inPartA = false;
  let buffer = "";
  let currentQuestion = null;

  const flush = () => {
    if (currentQuestion && buffer.trim().length > 0) {
      currentQuestion.text = buffer.trim();
      questions.push(currentQuestion);
      currentQuestion = null;
      buffer = "";
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Start PART-A
    if (line.toUpperCase().includes("PART-A")) {
      inPartA = true;
      continue;
    }

    // Stop if PART-B starts
    if (line.toUpperCase().includes("PART-B")) {
      flush();
      break;
    }

    // Only process Part-A
    if (!inPartA || line === "") continue;

    // Skip headers
    if (/^(Q\.?No|BL|CO|PO|Marks|Note|Duration|Max|Answer all)/i.test(line)) {
      continue;
    }

    // Match numbered questions (Q1. or 1. or 1)
    const match = line.match(/^(\d+)\.?\s+(.*)/);
    if (match) {
      flush();
      currentQuestion = {
        number: "Q" + match[1],
        text: "",
        marks: 2,
        part: "A",
      };
      buffer = match[2];
    } else if (currentQuestion) {
      buffer += " " + line; // Append continuation lines
    }
  }

  flush(); // final

  return questions;
}


// Updated route handler
router.post("/generate-answers-or-summary", async (req, res) => {
  try {
    const { fileId, description, marks, isSummary, isQuestionPaper } = req.body;
    const userId = req.user?._id || req.session?.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const fileRecord = await File.findById(fileId);
    if (!fileRecord) return res.status(404).json({ message: "File not found" });

    const fileBuffer = await getFileBufferFromGridFS(fileRecord.filename);
    if (await isImagePDF(fileBuffer)) {
      return res
        .status(400)
        .json({ message: "Scanned/image-based PDFs are not supported." });
    }

    const data = await pdfParse(fileBuffer);

    // Clean the PDF text
    const cleanedText = data.text
      .replace(/\s+/g, " ")
      .replace(/\n+/g, "\n")
      .trim();

    // Question Paper Logic
    if (isQuestionPaper) {
      if (!marks)
        return res.status(400).json({ message: "Marks type required." });

      const questions = extractAllQuestionsFromStart(data.text);
      console.log("First 3 extracted questions:", questions.slice(0, 3));

      const filteredQuestions =
        marks === "All"
          ? questions
          : questions.filter((q) => q.marks.toString() === marks);

      if (filteredQuestions.length === 0) {
        return res
          .status(404)
          .json({ message: `No questions found for ${marks}-mark.` });
      }

      const results = [];
      for (const q of filteredQuestions) {
        const prompt = `Provide a ${q.marks}-mark answer for ${
          q.part === "A" ? "Q" + q.number : q.number
        }:\n\n${q.text}`;
        const answerText = await generateAnswer(prompt);

        results.push({
          questionNumber:
            q.part === "A" ? "Q" + q.number : `Module ${q.module} ${q.number}`,
          questionText: q.text,
          marks: q.marks,
          part: q.part,
          module: q.module,
          answer: answerText,
        });

        // ... [save to database]
      }

      return res.json({
        success: true,
        questions: results,
      });
    }

    // Section-based Summary Logic (unchanged)
    let sectionText = "";
    if (description && description.trim() !== "") {
      sectionText = extractSectionByHeading(data.text, description.trim());
      if (!sectionText || sectionText.length < 50) {
        return res.status(400).json({
          message: `Section "${description}" not found or is too short.`,
        });
      }
    } else {
      sectionText = cleanedText.substring(0, 4000); // Limit summary length
    }

    const prompt =
      description && description.trim() !== ""
        ? `Summarize the following "${description}" section in 150–200 words:\n\n${sectionText}`
        : `Summarize the following academic content in 150–200 words:\n\n${sectionText}`;

    const summary = await generateAnswer(prompt);

    await GeneratedAnswer.create({
      user: userId,
      fileId: fileRecord._id,
      folderId: fileRecord.folder || null,
      content: summary,
      description: description || "Document summary",
    });

    res.json({ result: summary });
  } catch (err) {
    console.error("Error in generate-answers-or-summary:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/answers/history", async (req, res) => {
  try {
    const userId = req.user?._id || req.session?.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const history = await GeneratedAnswer.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    const gridFsIds = history.map((h) => h.fileId).filter(Boolean);

    // Find files whose GridFS ID matches GeneratedAnswer.fileId
    const files = await File.find({ fileId: { $in: gridFsIds } }).lean();

    const fileMap = {};
    files.forEach((f) => {
      fileMap[f.fileId.toString()] = f;
    });

    const finalHistory = history.map((h) => ({
      ...h,
      filename:
        fileMap[h.fileId?.toString()]?.originalname ||
        fileMap[h.fileId?.toString()]?.filename ||
        "Unnamed File",
    }));

    res.json(finalHistory);
  } catch (err) {
    console.error("Error fetching history:", err);
    res.status(500).json({ message: "Failed to fetch history" });
  }
});

router.delete("/answers/history/:id", async (req, res) => {
  try {
    const userId = req.user?._id || req.session?.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const answer = await GeneratedAnswer.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!answer) {
      return res
        .status(404)
        .json({ message: "History not found or unauthorized" });
    }

    res.json({ message: "History deleted successfully" });
  } catch (err) {
    console.error("Error deleting history:", err);
    res.status(500).json({ message: "Failed to delete history" });
  }
});

module.exports = router;
