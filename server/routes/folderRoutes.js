// routes/folderRoutes.js
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Folder = require("../Model/folderSchema");
const FileFolder = require("../Model/FileFolder");

// Helper function to fetch nested folders
const fetchNestedFolders = async (folderId) => {
  const folder = await Folder.findById(folderId).populate("files").lean();
  if (!folder) return null;
  const children = await Folder.find({ parent: folder._id }).lean();
  const nestedChildren = await Promise.all(
    children.map(async (child) => {
      const childWithFiles = await Folder.findById(child._id).populate("files").lean();
      const subChildren = await fetchNestedFolders(child._id);
      return { ...childWithFiles, children: subChildren };
    })
  );
  return { ...folder, children: nestedChildren };
};

// GET all folders (with search)
router.get("/", async (req, res) => {
  try {
    const userId = req.user?._id || req.session.user._id;
    const { search = "", days, parent } = req.query;

    const query = { user: userId };
    if (search) query.name = { $regex: search, $options: "i" };
    if (days) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(days));
      query.createdAt = { $gte: cutoff };
    }
    if (parent !== undefined) query.parent = parent || null;

    const folders = await Folder.find(query).populate("files");
    res.json(folders);
  } catch (err) {
    console.error("Error fetching folders:", err);
    res.status(500).json({ error: "Failed to fetch folders" });
  }
});

// Create folder
router.post("/", async (req, res) => {
  try {
    const { name, parent } = req.body;
    const userId = req.user?._id || req.session.user._id;

    const folder = await Folder.create({ name, user: userId, parent: parent || null });
    if (parent) {
      await Folder.findByIdAndUpdate(parent, { $addToSet: { children: folder._id } });
    }

    res.status(201).json({ folder });
  } catch (err) {
    res.status(500).json({ error: "Failed to create folder" });
  }
});

// Get folder with nested contents
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.user?._id || req.session?.user?._id;
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

  try {
    const folder = await Folder.findOne({ _id: id, user: userId });
    if (!folder) return res.status(404).json({ message: "Folder not found" });
    const tree = await fetchNestedFolders(folder._id);
    res.json(tree);
  } catch (error) {
    console.error("Fetch folder error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get single folder by ID
router.get("/get/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.user?._id || req.session?.user?._id;

  try {
    const folder = await Folder.findOne({ _id: id, user: userId });
    if (!folder) return res.status(404).json({ message: "Folder not found" });
    res.json(folder);
  } catch (err) {
    console.error("Error fetching folder by ID:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// Rename folder
router.put("/:id/rename", async (req, res) => {
  try {
    const updated = await Folder.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Folder not found" });
    res.status(200).json({ folder: updated });
  } catch (err) {
    res.status(500).json({ error: "Error renaming folder" });
  }
});


// Delete folder and its files
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.user?._id || req.session.user._id; // Ensure you're getting the correct user ID
    const deleted = await Folder.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });
    if (!deleted) return res.status(404).json({ error: "Folder not found or access denied" });

    // Delete all files associated with the folder
    await FileFolder.deleteMany({ folder: deleted._id });
    await FileFolder.deleteMany({ _id: { $in: deleted.files } });

    res.status(200).json({ message: "Folder deleted" });
  } catch (err) {
    console.error(err); // Log the error for debugging
    res.status(500).json({ error: "Error deleting folder" });
  }
});

// Move folder to another subfolder
router.put("/:id/move", async (req, res) => {
  try {
    const folderId = req.params.id;
    const { newParentId } = req.body;

    // Check if the new parent folder exists
    const newParentFolder = await Folder.findById(newParentId);
    if (!newParentFolder) {
      return res.status(404).json({ error: "New parent folder not found" });
    }

    // Get the folder to move and its old parent
    const folderToMove = await Folder.findById(folderId);
    if (!folderToMove) {
      return res.status(404).json({ error: "Folder not found" });
    }

    const oldParentId = folderToMove.parent;

    // Update parent
    folderToMove.parent = newParentId;
    await folderToMove.save();

    // Add to new parent's children
    if (!newParentFolder.children.includes(folderToMove._id)) {
      newParentFolder.children.push(folderToMove._id);
      await newParentFolder.save();
    }

    // Remove from old parent's children
    if (oldParentId) {
      const oldParentFolder = await Folder.findById(oldParentId);
      if (oldParentFolder) {
        oldParentFolder.children = oldParentFolder.children.filter(
          (childId) => childId.toString() !== folderId
        );
        await oldParentFolder.save();
      }
    }

    res.status(200).json({ folder: folderToMove });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error moving folder" });
  }
});

module.exports = router;
