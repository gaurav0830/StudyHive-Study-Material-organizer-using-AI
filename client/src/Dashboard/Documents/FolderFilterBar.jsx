import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const FolderFilterBar = ({ folderId, setFilteredFiles, setDateRange }) => {
  const scrollRef = useRef(null);
  const [fileType, setFileType] = useState("all");
  const [selectedRange, setSelectedRange] = useState(null);

  // Horizontal scroll handler for overflow
  const handleWheel = (e) => {
    if (scrollRef.current) scrollRef.current.scrollLeft += e.deltaY;
  };

  // Fetch filtered files from backend
  const applyFilters = async (overrideRange = null, overrideFileType = null) => {
    if (!folderId) return; // folderId is required

    const dr = overrideRange !== null ? overrideRange : selectedRange;
    const fileTypeToUse = overrideFileType || fileType;

    const params = { folderId };

    if (fileTypeToUse && fileTypeToUse !== "all") {
      params.fileType = fileTypeToUse;
    }

    // Map filter UI values to backend expected params
    if (dr === "newest" || dr === "oldest") {
      params.sort = dr; // backend expects sort=newest or oldest
      setDateRange?.(dr);
    } else if (dr === "recentlyAccessed") {
      params.sortBy = "lastAccessed"; // backend expects sortBy=lastAccessed
      setDateRange?.("recentlyAccessed");
    } else {
      // no sorting param if no filter
      setDateRange?.(null);
    }

    try {
      const query = new URLSearchParams(params).toString();

      const res = await axios.get(
        `http://localhost:6005/api/filter/folder?${query}`,
        { withCredentials: true }
      );

      const { files } = res.data;

      setFilteredFiles(files || []);

     
    } catch (err) {
      console.error("Error filtering files:", err);
      toast.error("Failed to fetch filtered files.");
    }
  };

  // Whenever folderId changes, reset filters and fetch files for new folder
  useEffect(() => {
    setFileType("all");
    setSelectedRange(null);
    applyFilters(null, "all");
  }, [folderId]);

  const fileTypes = ["all", "image", "pdf"];
  const filterOptions = [
    { label: "Newest", value: "newest" },
    { label: "Oldest", value: "oldest" },
    { label: "Recently Accessed", value: "recentlyAccessed" },
  ];

  return (
    <div
      ref={scrollRef}
      onWheel={handleWheel}
      className="flex gap-3 mb-6 overflow-x-auto scrollbar-hide whitespace-nowrap font-sans"
    >
      {/* File Type Filters */}
      {fileTypes.map((type) => (
        <button
          key={type}
          className={`px-4 py-2 rounded-lg transition-all ${
            fileType === type
              ? "bg-[#6F1AB6] text-white"
              : "bg-transparent text-[#6F1AB6] dark:text-white border-2 border-[#6F1AB6] dark:border-white"
          }`}
          onClick={() => {
            setFileType(type);
            applyFilters(null, type);
          }}
        >
          {type === "all" ? "All Files" : type === "image" ? "Images" : "PDFs"}
        </button>
      ))}

      {/* Date Filters */}
      {filterOptions.map((option) => (
        <button
          key={option.value}
          className={`px-4 py-2 rounded-lg border-2 transition-all ${
            selectedRange === option.value
              ? "bg-[#6F1AB6] text-white border-[#6F1AB6]"
              : "bg-transparent text-[#6F1AB6] dark:text-white border-[#6F1AB6] dark:border-white"
          }`}
          onClick={() => {
            setSelectedRange(option.value);
            applyFilters(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

export default FolderFilterBar;
