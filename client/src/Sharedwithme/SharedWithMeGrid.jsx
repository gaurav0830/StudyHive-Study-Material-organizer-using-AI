import React, { useRef, useState, useEffect } from "react";
import axios from "axios";

import toast from "react-hot-toast";
import FileUploadWithFolderPicker from "../Components/FileUploadWithFolderPicker";
import FileGrid from "../Components/FileGrid";
import FilePreviewModal from "../Components/FilePreviewModal";
import Sharedwithmecomponent from "./Sharedwithmecomponent";

// Utility functions to detect file type (you can replace with your actual logic)
const isImage = (file) => /\.(jpe?g|png|gif|bmp|webp)$/i.test(file.originalname);
const isPDF = (file) => /\.pdf$/i.test(file.originalname);

const FileUpload = () => {
  const inputRef = useRef();
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [fileType, setFileType] = useState("all"); // add state for file type filter
  const [selectedFolder, setSelectedFolder] = useState("all"); // add state for folder filter
  const [sortOrder, setSortOrder] = useState("desc"); // add state for sort order
  let timeout;

  // Fetch files from server
  const fetchFiles = async () => {
    try {
      const response = await axios.get("http://localhost:6005/api/file", {
        withCredentials: true,
      });
      setFiles(response.data);
    } catch (err) {
      console.error("Error fetching files:", err);
    }
  };

  const handleViewFile = (file) => {
    setSelectedFile(file);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedFile(null);
  };

  const trimFilename = (name, maxLength = 16) => {
    return name.length > maxLength
      ? name.slice(0, maxLength - 3) + "..."
      : name;
  };

  const handleMouseEnter = () => {
    clearTimeout(timeout);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeout = setTimeout(() => {
      setIsOpen(false);
    }, 1500);
  };

  // Fetch users for collaboration
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/users", { method: "GET" });

        if (!response.ok) {
          console.error("Failed to fetch user data:", response.status);
          return;
        }

        const data = await response.json();
        setAllUsers(data.users);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);

  // Filter users by search email
  useEffect(() => {
    if (searchEmail && Array.isArray(allUsers)) {
      const filtered = allUsers.filter((user) =>
        user.email.toLowerCase().includes(searchEmail.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers([]);
    }
  }, [searchEmail, allUsers]);

  // Share file collaboration
  const handleCollaborate = async (email) => {
    if (!selectedFile?._id) {
      console.error("No file selected");
      return;
    }

    try {
      const response = await fetch(
        `/api/files/${selectedFile._id}/collaborate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
          },
          body: JSON.stringify({ email }),
          redirect: "manual",
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Collaboration successful:", data);
      } else {
        console.error("Failed to share file", response.status);
      }
    } catch (error) {
      console.error("Error sharing file:", error);
    }
  };



  // Filter and sort files based on your example logic:
  const filteredSortedFiles = files
    .filter((file) => {
      const isFavorite = favorites.some(
        (fav) => fav?.fileId?.toString() === file?._id?.toString()
      );
      const matchesFavorite = !showFavorites || isFavorite;

      const matchesType =
        fileType === "all" ||
        (fileType === "image" && isImage(file)) ||
        (fileType === "pdf" && isPDF(file)) ||
        (fileType === "other" && !isImage(file) && !isPDF(file));

      const matchesFolder = selectedFolder === "all" || file.folder === selectedFolder;

      return matchesFavorite && matchesType && matchesFolder;
    })
    .sort((a, b) => {
      if (sortOrder === "asc")
        return new Date(a.uploadDate) - new Date(b.uploadDate);
      return new Date(b.uploadDate) - new Date(a.uploadDate);
    });

  return (
    <div className="p-2 md:p-6 space-y-6">
    
      <Sharedwithmecomponent
        files={filteredSortedFiles}
        favorites={favorites}
        filteredUsers={filteredUsers}
        trimFilename={trimFilename}
        handleViewFile={handleViewFile}
        isImage={isImage}
        isPDF={isPDF}
      />
      
    </div>
  );
};

export default FileUpload;
