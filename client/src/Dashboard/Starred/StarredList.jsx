import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import DropdownButtons from "../Documents/DropdownButtons";
import FileFilterBar from "../Documents/FileFilterBar";
import { IconFile, IconDotsVertical, IconX } from "@tabler/icons-react";
import toast from "react-hot-toast";
import ShareFileModal from "../../Components/ShareFileModal";
import FileLoader from "../../Components/FileLoader";
import LoaderOverlay from "../../Components/LoaderOverlay";

const StarredList = () => {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [fileType, setFileType] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedFolder, setSelectedFolder] = useState("all");
  const [dateRange, setDateRange] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Used for dropdown hover timeout
  let timeout;

  // Fetch favorites list from backend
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

  // Fetch all files info for folder filtering, etc.
  const fetchFiles = async () => {
    try {
      const res = await axios.get("http://localhost:6005/api/favorites/list", {
        withCredentials: true,
      });
      setFiles(res.data.map((fav) => fav.fileDetails));
    } catch (error) {
      if (error.response && error.response.status === 401) {
        alert("You must be logged in to view your files.");
      } else {
        console.error("Error fetching files:", error);
      }
    }
  };

  // Fetch users (for share modal etc)
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/users", { method: "GET" });
        if (!response.ok) {
          console.error("Failed to fetch user data:", response.status);
          return;
        }
        const data = await response.json();
        setAllUsers(data.users); // assuming API returns { users: [...] }
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);

  // Filter users based on email input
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

  // Initial load
  useEffect(() => {
    fetchFavorites();
    fetchFiles();
  }, []);

  useEffect(() => {
  if (selectedFile) {
    setIsLoading(true);
  }
}, [selectedFile]);

  // Handle rename file
  const handleRename = async (fileId, currentName) => {
    const newName = prompt("Enter new file name", currentName);
    if (!newName || newName.trim() === "" || newName === currentName) return;

    const toastId = toast.loading("Renaming file...");
    try {
      await axios.put(
        `http://localhost:6005/api/file/${fileId}/rename`,
        { newName },
        { withCredentials: true }
      );

      // Update files state
      setFiles((prev) =>
        prev.map((file) =>
          file._id === fileId ? { ...file, originalname: newName } : file
        )
      );
      toast.success("File renamed successfully!", { id: toastId });
    } catch (err) {
      console.error("Rename error:", err);
      toast.error("Something went wrong while renaming.", { id: toastId });
    }
  };

  // Handle delete file
  const handleDelete = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    const toastId = toast.loading("Deleting file...");
    try {
      const res = await axios.delete(
        `http://localhost:6005/api/file/${fileId}`,
        {
          withCredentials: true,
        }
      );

      if (res.status === 200) {
        setFiles((prev) => prev.filter((f) => f._id !== fileId));
        toast.success("File deleted successfully!", { id: toastId });
      } else {
        toast.error("Delete failed.", { id: toastId });
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong while deleting.", { id: toastId });
    }
  };

  // Handle file download
  const handleDownload = async (fileId, originalname) => {
    try {
      const response = await axios.get(
        `http://localhost:6005/api/file/${fileId}/download`,
        {
          responseType: "blob",
          withCredentials: true,
        }
      );

      const fileURL = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", originalname);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download file.");
    }
  };

  // Open file preview modal
  const handleViewFile = (file) => {
    setSelectedFile(file);
    setIsModalOpen(true);
  };

  // Close preview modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedFile(null);
  };

  // Handle favorite toggle
  const handleFavorite = async (fileId, fileType) => {
    try {
      const existing = favorites.find((fav) => fav.fileId === fileId);
      if (existing) {
        await axios.delete(
          `http://localhost:6005/api/favorites/remove/${existing._id}`,
          {
            withCredentials: true,
          }
        );
      } else {
        await axios.post(
          "http://localhost:6005/api/favorites/add",
          { fileId, fileType },
          { withCredentials: true }
        );
      }
      fetchFavorites();
    } catch (err) {
      console.error("Error toggling favorite:", err);
    }
  };

  // Dropdown hover handlers
  const handleMouseEnter = () => {
    clearTimeout(timeout);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeout = setTimeout(() => {
      setIsOpen(false);
    }, 500);
  };

  // Trim long filenames for display
  const trimFilename = (name, maxLength = 16) => {
    if (!name || typeof name !== "string") return "";
    return name.length > maxLength
      ? `${name.slice(0, maxLength - 3)}...`
      : name;
  };

  // Filter and sort files for display
  const filteredAndSortedFiles = favorites
    .map((fav) => ({
      ...fav.fileDetails,
      favoriteId: fav._id,
      fileType: fav.fileType,
    }))
    .filter((file) => {
      if (selectedFolder !== "all" && file.folder !== selectedFolder) {
        return false;
      }

      if (fileType !== "all") {
        if (
          fileType === "pdf" &&
          (!file.mimetype || !file.mimetype.includes("pdf"))
        ) {
          return false;
        } else if (
          fileType === "image" &&
          (!file.mimetype || !file.mimetype.startsWith("image/"))
        ) {
          return false;
        }
      }

      if (dateRange && dateRange.from && dateRange.to) {
        const fileDate = new Date(file.createdAt);
        const from = new Date(dateRange.from);
        const to = new Date(dateRange.to);
        if (fileDate < from || fileDate > to) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-3xl font-customs text-[#6F1AB6]">Starred</h2>

      <FileFilterBar
        fileType={fileType}
        setFileType={setFileType}
        setFavorites={setFavorites} // ✅ pass this instead of setFiles
        fetchAllFiles={fetchFiles}
        setDateRange={setDateRange}
      />

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        {filteredAndSortedFiles.length === 0 ? (
          <p className="text-gray-500">No starred files found.</p>
        ) : (
          filteredAndSortedFiles.map((file) => {
            const isImage = /\.(png|jpe?g|gif|bmp|webp)$/i.test(
              file.originalname
            );
            const isPDF = /\.pdf$/i.test(file.originalname);
            const fileURL = `http://localhost:6005/api/file/uploads/${encodeURIComponent(
              file.filename
            )}`;

            return (
              <motion.div
                key={file._id}
                className="bg-gray-100 dark:bg-neutral-700 py-3 px-4 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 w-full max-w-md sm:max-w-full"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 mb-3">
                  <div className="flex items-center gap-1 w-full sm:w-auto">
                    <div className="flex-1">
                      <p className="font-medium text-xs md:text-sm text-gray-800 dark:text-gray-200 truncate max-w-[200px] sm:max-w-xs">
                        {trimFilename(file.originalname)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <div
                      className="relative group"
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                    >
                      <IconDotsVertical className="w-5 h-5 text-gray-600 dark:text-gray-300 cursor-pointer" />

                      <div className="hidden group-hover:flex flex-col absolute top-2 left-0 mt-1 bg-white dark:bg-neutral-800 rounded-md shadow-lg z-50 text-sm w-40 transition-opacity duration-1000 delay-1000 ease-in-out">
                        <DropdownButtons
                          file={file}
                          isFavorited={favorites.some(
                            (fav) =>
                              fav?.fileId?.toString() === file?._id?.toString()
                          )}
                          handleFavorite={handleFavorite}
                          setShareLink={() => {}}
                          setIsShareModalOpen={setIsShareModalOpen}
                          handleRename={handleRename}
                          handleDelete={handleDelete}
                          handleDownload={() =>
                            handleDownload(file._id, file.originalname)
                          }
                          setSelectedFile={setSelectedFile}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {isImage ? (
                  <img
                    src={fileURL}
                    alt={file.originalname}
                    className="w-full h-32 object-cover rounded cursor-pointer"
                    onClick={() => handleViewFile(file)}
                  />
                ) : isPDF ? (
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/337/337946.png"
                    alt="PDF Thumbnail"
                    className="w-full h-32 object-contain cursor-pointer"
                    onClick={() => handleViewFile(file)}
                  />
                ) : (
                  <IconFile className="text-gray-600 dark:text-gray-300 w-10 h-10" />
                )}
              </motion.div>
            );
          })
        )}

        <ShareFileModal
          file={selectedFile}
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
        />

        {isModalOpen && selectedFile && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center mb-3 justify-center p-2 sm:p-4 overflow-y-auto">
            <div className="relative bg-white rounded-lg shadow-lg w-full max-w-screen-lg h-[90vh] flex flex-col">
              <button
                onClick={handleCloseModal}
                className="absolute top-2 right-2 text-gray-600 hover:text-gray-800 z-10"
              >
                <IconX size={24} />
              </button>

              <div className="flex-1 mt-10 overflow-hidden relative">
                {/* Loader Overlay */}
                {isLoading && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-white bg-opacity-70">
                    <LoaderOverlay />
                  </div>
                )}

                {/* File Content */}
                {selectedFile.mimetype === "application/pdf" ? (
                  <>
                    <div className="hidden sm:block h-full">
                      <iframe
                        src={`http://localhost:6005/api/file/uploads/${encodeURIComponent(
                          selectedFile.filename
                        )}`}
                        title="PDF Viewer"
                        className={`w-full h-full rounded-md transition-opacity duration-300 ${
                          isLoading ? "opacity-0" : "opacity-100"
                        }`}
                        onLoad={() => setIsLoading(false)}
                      />
                    </div>

                    <div className="sm:hidden flex flex-col items-center justify-center h-full">
                      <p className="text-gray-700 text-center mb-4">
                        PDF preview is not supported on small screens.
                      </p>
                      <a
                        href={`http://localhost:6005/api/file/uploads/${encodeURIComponent(
                          selectedFile.filename
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition"
                      >
                        Open PDF in New Tab
                      </a>
                    </div>
                  </>
                ) : (
                  <img
                    src={`http://localhost:6005/api/file/uploads/${encodeURIComponent(
                      selectedFile.filename
                    )}`}
                    alt={selectedFile.originalname}
                    className={`w-full h-full object-contain rounded-md transition-opacity duration-300 ${
                      isLoading ? "opacity-0" : "opacity-100"
                    }`}
                    onLoad={() => setIsLoading(false)}
                    onError={() => setIsLoading(false)}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StarredList;
