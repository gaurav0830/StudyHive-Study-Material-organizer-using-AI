// fileRoutes.js
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const { Readable } = require("stream");
const FileFolder = require("../Model/FileFolder");
const Folder = require("../Model/folderSchema");
const fileController = require("../controllers/fileController");

const router = express.Router();

// Setup multer memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

const updateLastAccessed = async (fileId) => {
  const file = await FileFolder.findById(fileId);
  const now = new Date();
  const THRESHOLD_MS = 30 * 1000;

  if (!file) {
    console.warn("No file found for update:", fileId);
    return;
  }

  if (!file.lastAccessed || now - file.lastAccessed > THRESHOLD_MS) {
    file.lastAccessed = now;
    await file.save(); // ✅ this guarantees the update
    console.log("lastAccessed updated:", fileId);
  } else {
    console.log("lastAccessed not updated - recently accessed");
  }
};


// Upload file to folder using GridFSBucket
router.post("/:id/upload", upload.single("file"), async (req, res) => {
  const { id } = req.params;
  const userId = req.user?._id || req.session?.user?._id;

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  try {
    const folder = await Folder.findOne({ _id: id, user: userId });
    if (!folder) {
      return res
        .status(404)
        .json({ message: "Folder not found or you do not have permission" });
    }

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });

    const filename = Date.now() + "-" + req.file.originalname;
    const stream = Readable.from(req.file.buffer);

    const uploadStream = bucket.openUploadStream(filename, {
      contentType: req.file.mimetype,
      metadata: {
        user: userId.toString(),
        folder: id,
      },
    });

    stream
      .pipe(uploadStream)
      .on("error", (error) => {
        console.error("Upload error:", error);
        res.status(500).json({ error: "Upload failed" });
      })
      .on("finish", async () => {
        const newFile = new FileFolder({
          user: userId,
          folder: id,
          originalname: req.file.originalname,
          filename: uploadStream.filename,
          mimetype: req.file.mimetype,
          size: req.file.size,
          fileId: uploadStream.id,
          uploadDate: new Date(),
        });

        const savedFile = await newFile.save();
        await Folder.findByIdAndUpdate(id, { $push: { files: savedFile._id } });

        res
          .status(200)
          .json({ message: "File uploaded successfully", file: savedFile });
      });
  } catch (e) {
    console.error("Upload error:", e);
    res.status(500).json({ error: "Upload failed" });
  }
});

// For example, get all files for current user (or in a folder)
router.get("/", async (req, res) => {
  const userId = req.user?._id || req.session?.user?._id;
  try {
    const files = await FileFolder.find({ user: userId });
    res.status(200).json(files);
  } catch (err) {
    console.error("Fetch files error:", err);
    res.status(500).json({ error: "Failed to fetch files" });
  }
});

// Serve file by filename from GridFS
router.get("/uploads/:filename", async (req, res) => {
  try {
    const { filename } = req.params;

    // Find the FileFolder document first
    const fileDoc = await FileFolder.findOne({ filename });
    if (!fileDoc) {
      return res.status(404).json({ error: "File not found" });
    }

    // Update lastAccessed only if necessary
    await updateLastAccessed(fileDoc._id);

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });

    const downloadStream = bucket.openDownloadStreamByName(filename);

    downloadStream.on("file", (file) => {
      res.setHeader(
        "Content-Type",
        file.contentType || "application/octet-stream"
      );
    });

    downloadStream.on("error", (err) => {
      console.error("Download error:", err);
      res.status(404).json({ error: "File not found" });
    });

    downloadStream.pipe(res);
  } catch (error) {
    console.error("Error fetching file:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


router.get("/:id", async (req, res) => {
  const userId = req.user?._id || req.session?.user?._id;
  const fileId = req.params.id;

  try {
    const file = await FileFolder.findOne({ _id: fileId });

    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    // Optional: Check if user has access
    if (file.user.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to view this file" });
    }

    // ✅ Explicitly add `owner` to response
    res.status(200).json({
      ...file.toObject(),
      owner: file.user.toString(),
    });
  } catch (err) {
    console.error("Fetch file by ID error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/rename", async (req, res) => {
  const fileId = req.params.id;
  const { newName } = req.body;
  const userId = req.user?._id || req.session?.user?._id;

  if (!newName || newName.trim() === "") {
    return res.status(400).json({ message: "Invalid file name" });
  }

  try {
    const file = await FileFolder.findOne({ _id: fileId, user: userId });
    if (!file) {
      return res
        .status(404)
        .json({ message: "File not found or access denied" });
    }

    file.originalname = newName;
    await file.save();

    res.status(200).json({ message: "File renamed successfully" });
  } catch (err) {
    console.error("Rename error:", err);
    res.status(500).json({ message: "Error renaming file" });
  }
});

router.delete("/:id", async (req, res) => {
  const fileId = req.params.id;
  const userId = req.user?._id || req.session?.user?._id;

  try {
    const file = await FileFolder.findOne({ _id: fileId, user: userId });
    if (!file) {
      return res
        .status(404)
        .json({ message: "File not found or access denied" });
    }

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });

    // Delete from GridFS
    await bucket.delete(file.fileId);

    // Delete from DB
    await FileFolder.deleteOne({ _id: fileId });

    // Optionally remove reference from folder
    await Folder.updateOne(
      { _id: file.folder },
      { $pull: { files: file._id } }
    );

    res.status(200).json({ message: "File deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Error deleting file" });
  }
});

router.get("/:id/download", async (req, res) => {
  const fileId = req.params.id;
  const userId = req.user?._id || req.session?.user?._id;

  try {
    const file = await FileFolder.findOne({ _id: fileId, user: userId });
    if (!file) {
      return res
        .status(404)
        .json({ message: "File not found or access denied" });
    }

     await updateLastAccessed(fileId);

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });

    res.set({
      "Content-Type": file.mimetype || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${file.originalname}"`,
    });

    const downloadStream = bucket.openDownloadStream(
      new mongoose.Types.ObjectId(file.fileId)
    );

    downloadStream.pipe(res).on("error", (err) => {
      console.error("Download error:", err);
      res.status(500).json({ message: "Error downloading file" });
    });
  } catch (err) {
    console.error("Download route error:", err);
    res.status(500).json({ message: "Server error during download" });
  }
});

router.put("/:id/move", async (req, res) => {
  const fileId = req.params.id;
  const { targetFolderId } = req.body;
  const userId = req.user?._id || req.session?.user?._id;

  if (!targetFolderId) {
    return res.status(400).json({ message: "Target folder ID is required" });
  }

  try {
    const file = await FileFolder.findOne({ _id: fileId, user: userId });
    if (!file) {
      return res.status(404).json({ message: "File not found or access denied" });
    }

    const oldFolderId = file.folder;

    // Update file's folder reference
    file.folder = targetFolderId;
    await file.save();

    // Remove from old folder's files array
    if (oldFolderId) {
      await Folder.findByIdAndUpdate(oldFolderId, {
        $pull: { files: file._id },
      });
    }

    // Add to new folder's files array
    await Folder.findByIdAndUpdate(targetFolderId, {
      $addToSet: { files: file._id },
    });

    res.status(200).json({ message: "File moved successfully" });
  } catch (err) {
    console.error("Error moving file:", err);
    res.status(500).json({ message: "Server error during file move" });
  }
});


module.exports = router;
