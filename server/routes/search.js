const express = require("express");
const router = express.Router();
const File = require("../Model/fileSchema");
const FileFolder = require("../Model/FileFolder");
const Folder = require("../Model/folderSchema"); // import Folder model

router.get("/api/search", async (req, res) => {
  const { q } = req.query;
  const user = req.user || req.session.user;
  if (!user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const files = await File.find({
      user: user._id,
      originalname: { $regex: q, $options: "i" },
    });

    const folders = await Folder.find({
      user: user._id,
      name: { $regex: q, $options: "i" },
    });

    const fileFolders = await FileFolder.find({
      user: user._id,
      originalname: { $regex: q, $options: "i" },
    });

    res.json({ files, folders, fileFolders });
  } catch (err) {
    res.status(500).json({ message: "Search failed", error: err.message });
  }
});



module.exports = router;
