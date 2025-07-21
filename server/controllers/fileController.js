const express = require("express");
const mongoose = require("mongoose");
const File = require("../Model/FileFolder"); 

const router = express.Router();

// Helper function to apply date filtering
const filterByDateRange = (dateRange) => {
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);
  let filter = {};

  switch (dateRange) {
    case "newest":
      return { createdAt: -1 }; // Sort by newest
    case "oldest":
      return { createdAt: 1 }; // Sort by oldest
    case "custom":
      if (dateRange.start && dateRange.end) {
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        filter = { createdAt: { $gte: startDate, $lte: endDate } };
      }
      break;
    default:
      break;
  }

  return filter;
};

// Route to fetch files with filters
router.get("/api/files", async (req, res) => {
  try {
    const { fileType, dateRange, startDate, endDate } = req.query;

    // Prepare query object
    let query = {};

    // Filter by file type (if provided and not 'all')
    if (fileType && fileType !== "all") {
      query.type = fileType; // Filter by file type (image, pdf, etc.)
    }

    // Apply date range filter if any
    if (dateRange) {
      const dateFilter = filterByDateRange({ start: startDate, end: endDate });
      if (Object.keys(dateFilter).length > 0) {
        query.createdAt = dateFilter.createdAt || dateFilter; // Apply date range filter
      }
    }

    // Fetch files based on the filters
    const files = await File.find(query).sort({ createdAt: -1 }); // Default sorting by newest if no other sorting is applied

    res.json({ files });
  } catch (error) {
    console.error("Error fetching files:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
