const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User"},
    fileId: { type: mongoose.Schema.Types.ObjectId, refPath: "fileType"},
    fileType: { type: String, enum: ["FileFolder"] },
}, { timestamps: true });

const Favorite = mongoose.model("Favorite", favoriteSchema);
module.exports = Favorite;