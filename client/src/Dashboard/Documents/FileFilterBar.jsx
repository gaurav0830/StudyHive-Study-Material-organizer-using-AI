import React, { useRef, useState } from "react";
import { IconX } from "@tabler/icons-react";
import axios from "axios";
import toast from "react-hot-toast";

const FileFilterBar = ({
  fileType,
  setFileType,
  setFavorites,
  fetchAllFiles,
  setDateRange,
}) => {
  const scrollRef = useRef(null);
  const [selectedRange, setSelectedRange] = useState(null);

  const handleWheel = (e) => {
    if (scrollRef.current) scrollRef.current.scrollLeft += e.deltaY;
  };

  const applyFilters = async (overrideRange = null, overrideFileType = null) => {
    const dr = overrideRange !== null ? overrideRange : selectedRange;
    const typeToUse = overrideFileType !== null ? overrideFileType : fileType;

    const params = {};

    if (typeToUse && typeToUse !== "all") params.fileType = typeToUse;

    if (dr === "newest" || dr === "oldest") {
      params.favoriteSort = dr;
      setDateRange?.(dr);
    } else if (dr === "recentlyAccessed") {
      params.sortBy = "lastAccessed";
      setDateRange?.("recentlyAccessed");
    }

    try {
      const query = new URLSearchParams(params).toString();
      const res = await axios.get(
        `http://localhost:6005/api/filter/filterFavorites?${query}`,
        { withCredentials: true }
      );
      const files = res.data.favorites;
      setFavorites(files);
    } catch (err) {
      console.error("Error fetching favorite files:", err);
      toast.error("Failed to fetch filtered files.");
    }
  };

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
      {/* File Type Buttons */}
      {["all", "image", "pdf"].map((type) => (
        <button
          key={type}
          className={`px-4 py-2 rounded-lg transition-all ${
            fileType === type
              ? "bg-[#6F1AB6] text-white"
              : "bg-transparent text-[#6F1AB6] dark:text-white border-2 border-[#6F1AB6] dark:border-white"
          }`}
          onClick={() => {
            setFileType(type);
            applyFilters(null, type); // Explicitly pass new type
          }}
        >
          {type === "all" ? "All Files" : type === "image" ? "Images" : "PDFs"}
        </button>
      ))}

      {/* Date Filter Buttons */}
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

export default FileFilterBar;
