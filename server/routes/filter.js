// routes/filter.js
const express = require("express");
const router = express.Router();
const Favorite = require("../Model/Favorite");
const FileFolder = require("../Model/FileFolder");
const Folder = require("../Model/folderSchema");

router.get("/filterFavorites", async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized - No session" });

    const { favoriteSort, fileType, sortBy } = req.query;

    let favorites = await Favorite.find({ user: userId }).populate("fileId");

    favorites = favorites.filter(fav => fav.fileId !== null);

    // Apply file type filter
    if (fileType && fileType !== "all") {
      favorites = favorites.filter((fav) => {
        const file = fav.fileId;
        if (!file) return false;
        if (fileType === "image" && !file.originalname?.match(/\.(png|jpe?g|gif|bmp|webp)$/i)) return false;
        if (fileType === "pdf" && !file.originalname?.match(/\.pdf$/i)) return false;
        return true;
      });
    }

    // Apply sorting
    if (favoriteSort === "newest") {
      favorites.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (favoriteSort === "oldest") {
      favorites.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === "lastAccessed") {
      favorites.sort((a, b) => new Date(b.fileId.lastAccessed || 0) - new Date(a.fileId.lastAccessed || 0));
    }

    const result = favorites.map((fav) => ({
      _id: fav._id,
      fileId: fav.fileId._id,
      fileType: fav.fileType,
      fileDetails: fav.fileId,
    }));

    res.status(200).json({ favorites: result });
  } catch (error) {
    console.error("Error filtering favorites:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get('/folder', async (req, res) => {
  try {
    const { folderId, fileType, sort, sortBy } = req.query;

    if (!folderId) {
      return res.status(400).json({ error: "Missing folderId" });
    }

    const query = { folder: folderId };

    if (fileType && fileType !== "all") {
      if (fileType === "image") {
        query.mimetype = { $regex: /^image\// };
      } else if (fileType === "pdf") {
        query.mimetype = "application/pdf";
      }
    }

    let sortOption = {};
    if (sort === "newest") sortOption = { uploadDate: -1 };
    else if (sort === "oldest") sortOption = { uploadDate: 1 };
    else if (sortBy === "lastAccessed") sortOption = { lastAccessed: -1 };

    const files = await FileFolder.find(query).sort(sortOption).lean();

    res.json({ files });
  } catch (err) {
    console.error("Error in /api/filter/folder:", err);
    res.status(500).json({ error: "Server error" });
  }
});



module.exports = router;
