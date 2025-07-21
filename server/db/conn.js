require("dotenv").config();
const mongoose = require("mongoose");

const DB = process.env.DATABASE;

if (!DB) {
    console.error("❌ Database URI not defined in .env file");
    process.exit(1);
}

mongoose.connect(DB)
    .then(() => {
        console.log("✅ Database connected successfully");
        console.log("🌐 Connected to database:", mongoose.connection.name);
    })
    .catch((err) => console.error("❌ Database connection error:", err));
