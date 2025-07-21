const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const File = require("../Model/FileFolder");
const { GridFSBucket } = require("mongodb");

router.get("/public/:id/view", async (req, res) => {
  const { email } = req.query;
  const file = await File.findById(req.params.id);
  if (!file) return res.status(404).send("File not found");

  if (!email || !file.approvedUsers.includes(email)) {
    return res.status(403).json({ message: "Access not granted" });
  }

  const bucket = new GridFSBucket(mongoose.connection.db, {
    bucketName: "uploads",
  });

  const stream = bucket.openDownloadStream(
    new mongoose.Types.ObjectId(file.fileId)
  );
  res.set("Content-Type", file.mimetype);
  return stream.pipe(res);
});

router.post("/:id/make-public", async (req, res) => {
  try {
    console.log("Making public:", req.params.id); // <-- Add this
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    file.isPublic = true;
    await file.save();

    res.status(200).json({ message: "File is now public" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/protected/:id/view", async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Login required" });
    }

    const userEmail = req.user.email;
    const file = await File.findById(req.params.id);

    if (!file) return res.status(404).send("File not found");

    // Only allow if user is in approvedUsers
    const isApproved = file.isPublic || file.approvedUsers.includes(userEmail);

    if (!isApproved) {
      return res.status(403).json({ message: "Access not granted" });
    }

    // Proceed to stream file
    if (!file.fileId || !mongoose.Types.ObjectId.isValid(file.fileId)) {
      return res.status(400).json({ message: "Invalid fileId" });
    }

    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });

    const stream = bucket.openDownloadStream(
      new mongoose.Types.ObjectId(file.fileId)
    );

    res.set("Content-Type", file.mimetype);

    stream.on("error", (error) => {
      console.error("GridFS stream error:", error);
      if (!res.headersSent) {
        res.status(404).json({ message: "File not found in storage" });
      }
    });

    stream.pipe(res);
  } catch (err) {
    console.error("Error viewing file:", err);
    res.status(500).json({ message: "Server error" });
  }
});


router.get("/:id/check-access", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Login required" });
  }

  const userEmail = req.user.email;
  const file = await File.findById(req.params.id);
  if (!file) return res.status(404).json({ message: "File not found" });

  // Only approved users can access
  if (file.approvedUsers.includes(userEmail)) {
    return res.status(200).json({ message: "Access granted" });
  } else {
    // Pending or unauthorized users get denied
    return res.status(403).json({ message: "Access denied" });
  }
});







// POST /api/sharelink/:id/request-access
router.post("/:fileId/request-access", async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).send("Login required");

  const file = await File.findById(req.params.fileId);
  if (!file) return res.status(404).send("File not found");

  const email = req.user.email;
  const isOwner = file.user?.toString() === req.user._id.toString();

  console.log("User email:", email);
  console.log("Logged-in user id:", req.user._id.toString());
  console.log("File owner id:", file.user?.toString());
  console.log("Is owner:", isOwner);
  console.log("SharedWith:", file.sharedWith);
  console.log("PendingRequests:", file.pendingRequests);

  if (isOwner) {
    return res.status(400).send("You are the owner");
  }
  if ((file.sharedWith || []).includes(email)) {
    return res.status(400).send("You already have access");
  }
  if (file.pendingRequests.includes(email)) {
    return res.status(400).send("Access request already pending");
  }

  file.pendingRequests.push(email);
  await file.save();
  res.send("Request recorded");
});

router.put("/:id/approve", async (req, res) => {
  try {
    let { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Defensive fix: if email is an array, take the first element
    if (Array.isArray(email)) {
      email = email[0];
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    if (file.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You are not the file owner" });
    }

    if (file.pendingRequests.includes(email)) {
      file.pendingRequests = file.pendingRequests.filter((e) => e !== email);
      file.approvedUsers.push(email);
      await file.save();
      return res.status(200).json({ message: "Access approved" });
    }

    return res.status(400).json({ message: "User has not requested access" });

  } catch (err) {
    console.error("Approval route error:", err);
    return res.status(500).json({ message: "Internal server error", error: err.message });
  }
});


router.get("/access-request", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const ownerId = req.user._id;

  const files = await File.find({
    user: ownerId,
    pendingRequests: { $exists: true, $ne: [] },
  });

  const result = files.map((file) => ({
    _id: file._id,
    fileName: file.filename,
    requestedByEmails: file.pendingRequests || [],
    status: "Pending",
  }));

  res.json(result);
});


// DELETE: Remove an email from file's pendingRequests array
router.delete("/access-request/:id", async (req, res) => {
  const { id } = req.params;       // file id
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const file = await File.findById(id);
    if (!file) {
      return res.status(404).json({ error: "File not found" });
    }

    if (!Array.isArray(file.pendingRequests)) {
      return res.status(500).json({ error: "Invalid pendingRequests format" });
    }

    // Remove email from pendingRequests
    file.pendingRequests = file.pendingRequests.filter((e) => e !== email);

    await file.save();

    res.status(200).json({ message: "Access request denied and updated" });
  } catch (error) {
    console.error("Error denying access request:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


router.get("/:fileId", async (req, res) => {
  console.log("🔍 Route /api/sharelink/:fileId hit");
  try {
    const file = await File.findById(req.params.fileId);

    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    console.log("typeof file.user:", typeof file.user);
    console.log("file.user == null:", file.user == null);


    res.json({
      id: file._id,
      filename: file.filename,
      pendingRequests: file.pendingRequests || [],
      approvedUsers: file.approvedUsers || [],
      owner: file.user ? file.user.toString() : null, // ✅ always returns a string or null
    });
  } catch (err) {
    console.error("Error in /sharelink/:fileId:", err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
