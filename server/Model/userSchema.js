const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    googleId: String,
    displayName: String,
    email: { type: String, required: true, unique: true },
    password: String,
    image: String,
    role: { type: String, default: "User" },
    notifications: [
      {
        message: String,
        date: Date,
        fileId: mongoose.Schema.Types.ObjectId,
        sharedBy: String,
        seen: Boolean,
      },
    ],
  },
  { timestamps: true }
);

const userdb = new mongoose.model("users", userSchema);

module.exports = userdb;
