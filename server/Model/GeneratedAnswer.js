const mongoose = require("mongoose");

const GeneratedAnswerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: "FileFolder" }, // Reference to FileFolder collection
  folderId: { type: mongoose.Schema.Types.ObjectId, ref: "Folder" },
  content: { type: String, required: true },
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("GeneratedAnswer", GeneratedAnswerSchema);
