const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const userdb = require('../Model/userSchema');

router.get('/api/admin/dashboard', async (req, res) => {
  try {
    const totalUsers = await userdb.countDocuments();

    // DB usage (MongoDB must support `dbStats`)
    const dbStats = await mongoose.connection.db.command({ dbStats: 1 });
    const usageMB = (dbStats.storageSize / (1024 * 1024)).toFixed(2);

    // Count users by registration method (OAuth vs Manual)
    const oauthCount = await userdb.countDocuments({ googleId: { $exists: true, $ne: null } });
    const manualCount = await userdb.countDocuments({ googleId: { $exists: false } });

    // Optional: Fake monthly usage data (replace with real analytics if needed)
    const usageByMonth = [
      { month: 'Jan', usage: 20.5 },
      { month: 'Feb', usage: 35.2 },
      { month: 'Mar', usage: 42.1 },
      { month: 'Apr', usage: 60.0 },
      { month: 'May', usage: 78.3 },
      { month: 'Jun', usage: 95.6 }
    ];

    // Format for pie chart
    const userAuthMethods = [
      { method: 'Manual', count: manualCount },
      { method: 'Google OAuth', count: oauthCount }
    ];

    res.json({
      stats: {
        totalUsers,
        usage: usageMB
      },
      usageByMonth,
      userAuthMethods
    });
  } catch (err) {
    console.error("❌ Error in /api/admin/dashboard:", err);
    res.status(500).json({ message: 'Dashboard data fetch failed' });
  }
});

module.exports = router;
