const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  siteTitle: { type: String, required: true },
  logo: { type: String },
  maintenanceMode: { type: Boolean, default: false },
  darkMode: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Settings', SettingsSchema);
