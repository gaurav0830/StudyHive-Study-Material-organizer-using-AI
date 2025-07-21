const express = require("express");
const router = express.Router();
const Favorite = require("../Model/Favorite");
const File = require("../Model/fileSchema");
const FileFolder = require("../Model/FileFolder");

router.post("/add", async (req,res) => {
    const { fileId, fileType } = req.body;
    const user = req.user || req.session.user;

    if (!user) {
        return res.status(401).json({ message: "Unauthorized"});
    }

    try {
        let existing;

        console.log("Checking fileId:", fileId, "fileType:", fileType);

        if (fileType === "File") {
            existing = await File.findById(fileId);
        } else if (fileType === "FileFolder") {
            existing = await FileFolder.findById(fileId);
        } else  {
            console.error("Unknown fileType:", fileType);
            return res.status(400).json({ message: "Invalid filetype" })
;        }

        if (!existing) {
            console.error("File not found for ID:", fileId);
            return res.status(404).json({ message: "File not found" });
        }

        const alreadyFavorite = await Favorite.findOne({ user: user._id, fileId });

        if (alreadyFavorite) {
            return res.status(400).json({ message: "Already in favorite" });
        }

        const newFavorite = new Favorite({
            user: user._id,
            fileId: fileId,
            fileType: fileType,
        });

        await newFavorite.save();

        res.status(201).json({ message: "Added to favorite!" });
    } catch (err) {
        console.error("Favorite error:", err);
        res.status(500).json({ message: "something went wrong"});
    }
});

router.get("/list", async (req, res) => {
    const user = req.user || req.session.user;

    if (!user) {
        return res.status(401).json({ message: "unauthorized" });
    }

    try {
        const favorites = await Favorite.find({ user: user._id });
        console.log("Fetched favorites:", favorites);

        const populatedFavorites = await Promise.all(
            favorites.map(async (fav) => {
                console.log(`Favorite ID: ${fav._id}, Type: ${fav.fileType}`);

                let fileDetails = null;

                if (fav.fileType === "File") {
                    fileDetails = await File.findById(fav.fileId);
                } else if (fav.fileType === "FileFolder") {
                    fileDetails = await FileFolder.findById(fav.fileId);
                } else {
                    console.warn(`Unknown fileType for favorite ${fav._id}: ${fav.fileType}`);
                }

                return {
                    ...fav.toObject(),
                    fileDetails,
                };
            })
        );

        res.json(populatedFavorites);

    } catch (err) {
        console.error("List favorites error:", err);
        res.status(500).json({ message: "Something went wrong" });
    }
});


router.delete('/remove/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await Favorite.findByIdAndDelete(id);
      res.status(200).json({ message: "Favorite removed successfully" });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  

module.exports = router;