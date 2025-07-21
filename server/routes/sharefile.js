const express = require("express");
const router = express.Router();
const File = require("../Model/FileFolder"); 
const userdb = require("../Model/userSchema"); 

router.get("/", async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ message: "Email is required" });

  try {
    const users = await userdb.find({
      email: { $regex: email, $options: "i" },
    }).select("email displayName image");

    res.status(200).json({ users: Array.isArray(users) ? users : [] });
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/:fileId/add-collaborator", async (req, res) => {
  const { fileId } = req.params;
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: "Email is required" });

  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: "File not found" });

    // Add to file.sharedWith
    if (!file.sharedWith) file.sharedWith = [];
    if (!file.sharedWith.includes(email)) {
      file.sharedWith.push(email);
      await file.save();
    }

    // Notify recipient
    const recipient = await userdb.findOne({ email });
    if (recipient) {
      recipient.notifications = recipient.notifications || [];

      recipient.notifications.push({
        message: `File has been shared with you by ${req.user.email}.`,
        date: new Date(),
        fileId,
        sharedBy: req.user.email, 
        seen: false,
      });

      await recipient.save();
    }

    res.json({ message: "Collaborator added and user notified." });
  } catch (error) {
    console.error("Add collaborator error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


router.get("/shared-with-me", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const user = await userdb.findById(req.user._id);

    const validNotifications = user.notifications.filter(n => n.fileId && n.sharedBy);

    const fileIds = validNotifications.map(n => n.fileId);
    const sharedByEmails = [...new Set(validNotifications.map(n => n.sharedBy))]; // unique emails

    const sharedByUsers = await userdb.find({ email: { $in: sharedByEmails } });

    const emailToNameMap = {};
    sharedByUsers.forEach(u => {
      emailToNameMap[u.email] = u.displayName || u.email;
    });

    const sharedFiles = await File.find({ _id: { $in: fileIds } });

    const enrichedFiles = sharedFiles.map(file => {
      const match = validNotifications.find(n => n.fileId.toString() === file._id.toString());
      const sharedByEmail = match?.sharedBy;
      return {
        ...file.toObject(),
        sharedBy:  sharedByEmail || "Unknown",
        sharedAt: match?.date || file.uploadDate,
      };
    });

    res.status(200).json(enrichedFiles);
  } catch (err) {
    console.error("Error fetching shared files:", err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
