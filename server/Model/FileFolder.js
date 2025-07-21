const mongoose = require("mongoose");

const fileFolderSchema = new mongoose.Schema({
  filename: String,
  originalname: String,
  mimetype: String,
  size: Number,
  folder: { type: mongoose.Schema.Types.ObjectId, ref: "Folder" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  fileId: mongoose.Schema.Types.ObjectId,
  sharedWith: [{ type: String }],
  isPublic: { type: Boolean, default: false },
  approvedUsers: [{ type: String }],
  pendingRequests: [{ type: String }],
  lastAccessed: {type: Date,default: Date.now,},
  uploadDate: { type: Date, default: Date.now },
});

const FileFolder = mongoose.model("FileFolder", fileFolderSchema);
module.exports = FileFolder;
