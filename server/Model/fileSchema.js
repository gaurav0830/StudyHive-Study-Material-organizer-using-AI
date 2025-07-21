const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    filename: String,
    originalname: String,
    mimetype: String,
    size: Number,
    path: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 
    

  },
  { timestamps: true }
);

const File = mongoose.model("File", fileSchema);

module.exports = File;
