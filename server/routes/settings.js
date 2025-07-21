const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Settings = require('../Model/settings');

// File upload destination
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/logos');
  },
  filename: (req, file, cb) => {
    cb(null, `logo_${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

// GET settings
router.get('/settings', async (req, res) => {
  try {
    const settings = await Settings.findOne().sort({ updatedAt: -1 });
    res.json(settings || {});
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch settings', error: err.message });
  }
});

// POST settings
router.post('/settings', upload.single('logo'), async (req, res) => {
  try {
    const { siteTitle, maintenanceMode, darkMode } = req.body;
    const logoPath = req.file ? `/uploads/logos/${req.file.filename}` : undefined;

    const existing = await Settings.findOne();

    const isMaintenanceMode = maintenanceMode === 'true';
    const isDarkMode = darkMode === 'true';

    if (existing) {
      if (siteTitle) existing.siteTitle = siteTitle;
      if (logoPath) existing.logo = logoPath;
      existing.maintenanceMode = isMaintenanceMode;
      existing.darkMode = isDarkMode;

      await existing.save();
      res.status(200).json({ message: 'Settings updated', settings: existing });
    } else {
      const newSettings = new Settings({
        siteTitle,
        logo: logoPath,
        maintenanceMode: isMaintenanceMode,
        darkMode: isDarkMode,
      });
      await newSettings.save();
      res.status(201).json({ message: 'Settings created', settings: newSettings });
    }
  } catch (err) {
    console.error("Error updating settings:", err);
    res.status(500).json({ message: 'Failed to update settings', error: err.message });
  }
});

module.exports = router;
