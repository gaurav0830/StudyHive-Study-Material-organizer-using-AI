import React, { useRef, useState, useEffect } from "react";
import axios from "axios";

import toast from "react-hot-toast";
import FileUploadWithFolderPicker from "../Components/FileUploadWithFolderPicker";
import FileGrid from "../Components/FileGrid";
import FilePreviewModal from "../Components/FilePreviewModal";

// Utility functions to detect file type (you can replace with your actual logic)
const isImage = (file) => /\.(jpe?g|png|gif|bmp|webp)$/i.test(file.originalname);
const isPDF = (file) => /\.pdf$/i.test(file.originalname);

const FileUpload = () => {
  const inputRef = useRef();
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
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
    setIsLoading(true); // Start loader
    const response = await axios.get("http://localhost:6005/api/file", {
      withCredentials: true,
    });
    setFiles(response.data);
  } catch (error) {
    console.error("Error fetching files:", error);
    if (error.response?.status === 401) {
      alert("You must be logged in to view your files.");
    }
  } finally {
    setIsLoading(false); // Stop loader
  }
};

useEffect(() => {
  fetchFiles();
}, []);


  // Fetch favorites from server
  const fetchFavorites = async () => {
    try {
      const res = await axios.get("http://localhost:6005/api/favorites/list", {
        withCredentials: true,
      });
      setFavorites(res.data);
    } catch (err) {
      console.error("Error fetching favorites:", err);
    }
  };

  useEffect(() => {
    fetchFiles();
    fetchFavorites();
  }, []);

  const handleRename = async (fileId, currentName) => {
    const newName = prompt("Enter new file name", currentName);
    if (!newName || newName.trim() === "" || newName === currentName) return;
  
    const toastId = toast.loading('Renaming file...');
    try {
      const res = await axios.put(
        `http://localhost:6005/api/file/${fileId}/rename`,
        { newName },
        { withCredentials: true }
      );
  
      setFiles((prev) =>
        prev.map((file) =>
          file._id === fileId ? { ...file, originalname: newName } : file
        )
      );
      toast.success('File renamed successfully!', { id: toastId });
    } catch (err) {
      console.error("Rename error:", err);
      toast.error('Something went wrong while renaming.', { id: toastId });
    }
  };  

  const handleDelete = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;
  
    const toastId = toast.loading('Deleting file...');
    try {
      const res = await axios.delete(
        `http://localhost:6005/api/file/${fileId}`,
        { withCredentials: true }
      );
  
      if (res.status === 200) {
        setFiles((prev) => prev.filter((f) => f._id !== fileId));
        toast.success('File deleted successfully!', { id: toastId });
      } else {
        toast.error('Delete failed.', { id: toastId });
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error('Something went wrong while deleting.', { id: toastId });
    }
  };

  const handleDownload = async (fileId, originalname) => {
    try {
      const response = await axios.get(`http://localhost:6005/api/file/${fileId}/download`, {
        responseType: "blob",
        withCredentials: true,
      });
  
      const fileURL = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", originalname); // Preserves original file name
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download file.");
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

  // Add/remove favorite
  const handleFavorite = async (file) => {
    try {
      const existingFavorite = favorites.find((fav) => {
        const favId = fav.fileId?._id || fav.fileId;
        return favId?.toString() === file._id.toString();
      });

      if (existingFavorite) {
        await axios.delete(
          `http://localhost:6005/api/favorites/remove/${existingFavorite._id}`,
          { withCredentials: true }
        );
      } else {
        await axios.post(
          "http://localhost:6005/api/favorites/add",
          {
            fileId: file._id,
            fileType: file.fileType || (file.folder ? "FileFolder" : "File"),
          },
          {
            withCredentials: true,
          }
        );
      }
      fetchFavorites();
    } catch (err) {
      console.error("Error adding/removing favorite:", err);
      alert("Failed to update favorite status");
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
      <h1 className="text-2xl lg:text-4xl font-customs mb-4 mt-3 md:mt-0 text-[#6F1AB6]">
        Welcome To Dashboard!
      </h1>

      <div>
        <FileUploadWithFolderPicker
          setFiles={setFiles}
          fetchFiles={fetchFiles}
          onUploadSuccess={fetchFiles}
        />
      </div>

      {/* Uploaded Files */}
      <h2 className="text-2xl font-scustoms text-[#6F1AB6]">Recent Uploads</h2>

      <FileGrid
        files={filteredSortedFiles}
        favorites={favorites}
        filteredUsers={filteredUsers}
        handleFavorite={handleFavorite}
        handleDelete={handleDelete}
        handleDownload={handleDownload}
        handleRename={handleRename}
        handleCollaborate={handleCollaborate}
        trimFilename={trimFilename}
        handleViewFile={handleViewFile}
        isImage={isImage}
        isPDF={isPDF}
      />

      <FilePreviewModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        file={selectedFile}
      />
    </div>
  );
};

export default FileUpload;
