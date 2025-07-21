const pdfParse = require("pdf-parse");
const textract = require("textract");
const mammoth = require("mammoth");
const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

const conn = mongoose.connection;

const extractText = async (file) => {
  const bucket = new GridFSBucket(conn.db, { bucketName: "uploads" });
  const chunks = [];

  return new Promise((resolve, reject) => {
    const stream = bucket.openDownloadStreamByName(file.filename);

    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("end", async () => {
      const buffer = Buffer.concat(chunks);
      const ext = file.originalname.split('.').pop().toLowerCase();

      try {
        if (ext === "pdf") {
          const data = await pdfParse(buffer);
          resolve(data.text);
        } else if (["docx", "doc"].includes(ext)) {
          const result = await mammoth.extractRawText({ buffer });
          resolve(result.value);
        } else {
          textract.fromBufferWithName(file.originalname, buffer, (err, text) => {
            if (err) reject(err);
            else resolve(text);
          });
        }
      } catch (e) {
        reject(e);
      }
    });

    stream.on("error", reject);
  });
};

module.exports = extractText;
