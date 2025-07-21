  const mongoose = require("mongoose");

  const FolderSchema = new mongoose.Schema(
    {
      name: { type: String, required: true },
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      parent: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", default: null },
      files: [{ type: mongoose.Schema.Types.ObjectId, ref: "FileFolder" }],
      children: [{ type: mongoose.Schema.Types.ObjectId, ref: "Folder" }]  // Add this field for nested folders
    },
    { timestamps: true }
  );

  module.exports = mongoose.model("Folder", FolderSchema);
