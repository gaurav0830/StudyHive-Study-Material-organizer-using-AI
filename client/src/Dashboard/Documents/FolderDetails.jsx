import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import {
  IconFile,
  IconFolder,
  IconDotsVertical,
  IconTrash,
  IconPencil,
  IconX,
  IconRefresh,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import CreateMenu from "../Documents/CreateMenu";
import SearchBar from "../SearchBar";
import DropdownButtons from "../Documents/DropdownButtons";
import { toast } from "react-hot-toast";
import FolderFilterBar from "./FolderFilterBar";
import FolderTree from "../Documents/FolderTree";
import Tooltip from "../../Components/Tooltip";
import FolderBreadcrumb from "../../Components/FolderBreadcrumb ";
import FileLoader from "../../Components/FileLoader";
import ShareFileModal from "../../Components/ShareFileModal";
import LoaderOverlay from "../../Components/LoaderOverlay";
import MoveFileModal from "./MoveFileModal";

const FolderDetails = () => {
  const [files, setFiles] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [fileType, setFileType] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const { folderId } = useParams();
  const [folder, setFolder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [isMoveMode, setIsMoveMode] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [renameMode, setRenameMode] = useState(null);
  const [newName, setNewName] = useState("");
  const [draggedFolder, setDraggedFolder] = useState(null);
  const [isTreeModalOpen, setIsTreeModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState("all");
  const [allFolders, setAllFolders] = useState([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState(null);
  const [filteredFolders, setFilteredFolders] = useState([]);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const timeoutRef = useRef(null);

  const handleFileShare = () => {
    setIsModalOpen(true);
  };

  const getFolderPath = (folder, allFolders) => {
    const path = [];
    let current = folder;

    while (current) {
      path.unshift(current.name);
      current = allFolders.find((f) => f._id === current.parent);
    }

    return path.join(" / ");
  };

  const fetchFolderData = async () => {
    setLoading(true);
    try {
      const folderResponse = await axios.get(
        `http://localhost:6005/api/folder/${folderId}`,
        { withCredentials: true }
      );
      setFolder(folderResponse.data);

      const allFoldersResponse = await axios.get(
        "http://localhost:6005/api/folders/all",
        { withCredentials: true }
      );
      setAllFolders(allFoldersResponse.data);
    } catch (error) {
      console.error("Error fetching folder data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFolderData(); // now accessible
  }, [folderId]);

  useEffect(() => {
    if (!isTreeModalOpen) return;

    const fetchAllFolders = async () => {
      try {
        const response = await axios.get(
          "http://localhost:6005/api/folders/all",
          {
            withCredentials: true,
          }
        );
        console.log("Folders fetched:", response.data);
        setAllFolders(response.data); // ✅ Corrected: store in allFolders, not overwrite current folder
      } catch (error) {
        if (error.response) {
          console.error("Error fetching folders:", error.response.data);
        } else if (error.request) {
          console.error("No response received:", error.request);
        } else {
          console.error("Request setup error:", error.message);
        }
      }
    };

    fetchAllFolders();
  }, [isTreeModalOpen]);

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
    if (selectedFile) {
      setIsLoading(true);
    }
  }, [selectedFile]);

  const trimFilename = (name, maxLength = 16) =>
    name?.length > maxLength ? `${name.slice(0, maxLength - 3)}...` : name;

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

  const deleteFolder = async (id) => {
    try {
      const response = await axios.delete(
        `http://localhost:6005/api/folder/${id}`,
        {
          withCredentials: true,
        }
      );
      // Remove the folder from the UI state if deletion is successful
      if (response.status === 200) {
        setFolder((prev) => ({
          ...prev,
          children: prev.children.filter((f) => f._id !== id),
        }));
      }
    } catch (err) {
      console.error("Failed to delete folder:", err);
    }
  };

  const renameFolder = async (id) => {
    if (!newName.trim()) return;
    const toastId = toast.loading("Renaming...");
    try {
      const response = await axios.put(
        `http://localhost:6005/api/folder/${id}/rename`,
        { name: newName },
        { withCredentials: true }
      );
      // Update folder name in the UI if renaming was successful
      if (response.data.folder) {
        setRenameMode(null); // Close rename mode
        setFolder((prev) => ({
          ...prev,
          children: prev.children.map((f) =>
            f._id === id ? { ...f, name: newName } : f
          ),
        }));
      }
      toast.success("Renamed!", { id: toastId });
    } catch {
      toast.error("Rename failed", { id: toastId });
    }
  };

  const moveFolder = async (id, newParentId) => {
    try {
      const response = await axios.put(
        `http://localhost:6005/api/folder/${id}/move`,
        { newParentId },
        { withCredentials: true }
      );
      if (response.data.folder) {
        setIsMoveMode(false); // Exit move mode
        toast.success("Folder moved successfully!");
        setFolder((prev) => ({
          ...prev,
          parent: newParentId,
        }));
      }
    } catch (err) {
      console.error("Failed to move folder:", err);
      toast.error("Error moving folder.");
    }
  };

  const handleMouseEnter = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 500);
  };

  const isImage = (file) => /\.(jpg|jpeg|png|gif)$/i.test(file.originalname);
  const isPDF = (file) => /\.pdf$/i.test(file.originalname);

  const handleViewFile = (file) => {
    setSelectedFile(file);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedFile(null);
  };

  const handleMove = (file) => {
    setSelectedFile(file);
    setIsMoveModalOpen(true);
  };

  const handleRefreshFiles = () => {
    fetchFilesAndFolders();
  };

  const handleRename = async (fileId, currentName) => {
    const newName = prompt("Enter new file name", currentName);
    if (!newName || newName.trim() === "" || newName === currentName) return;

    const toastId = toast.loading("Renaming file...");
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
      toast.success("File renamed successfully!", { id: toastId });
    } catch (err) {
      console.error("Rename error:", err);
      toast.error("Something went wrong while renaming.", { id: toastId });
    }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    const toastId = toast.loading("Deleting file...");
    try {
      const res = await axios.delete(
        `http://localhost:6005/api/file/${fileId}`,
        { withCredentials: true }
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
      link.setAttribute("download", originalname); // Preserves original file name
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download file.");
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/users", { method: "GET" });

        if (!response.ok) {
          console.error("Failed to fetch user data:", response.status);
          return;
        }

        const data = await response.json();
        setAllUsers(data.users); // Assuming response contains an array of users in 'users' property
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);

  // Update filtered users based on search email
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

  const getFolderDepth = (folder, allFolders) => {
    let depth = 0;
    let current = folder;
    while (current && current.parent) {
      current = allFolders.find((f) => f._id === current.parent);
      depth++;
    }
    return depth;
  };

  const currentFolderDepth =
    folder && allFolders?.length ? getFolderDepth(folder, allFolders) : 0;

  const fetchFilesAndFolders = async () => {
    try {
      const res = await axios.get(`http://localhost:6005/api/filter/folder`, {
        params: {
          folderId,
          fileType,
          sort:
            dateRange === "newest"
              ? "newest"
              : dateRange === "oldest"
              ? "oldest"
              : undefined,
          sortBy: dateRange === "recentlyAccessed" ? "lastAccessed" : undefined,
        },
        withCredentials: true,
      });

      const files = res.data.files || [];
      setItems(files); // Only files now, not folders
    } catch (err) {
      console.error("Failed to load files", err);
    }
  };

  useEffect(() => {
    fetchFilesAndFolders();
  }, [fileType, dateRange]);

  // 🧠 Utility to determine folder depth
  const isBeyondFirstSubfolder =
    folder && allFolders.length > 0 && getFolderDepth(folder, allFolders) > 0;

  const foldersToShow = (folder?.children ?? [])
    .map((child) => {
      const childId = typeof child === "string" ? child : child._id; // handle both string and object
      return allFolders.find((f) => f._id?.toString() === childId?.toString());
    })
    .filter(Boolean);

  const filesToShow =
    filteredFiles !== null ? filteredFiles : folder?.files || [];

  if (loading) return <FileLoader />;
  if (!folder) return <div className="p-6 text-red-500">Folder not found.</div>;

  return (
    <div className=" p-4 dark:bg-black min-h-screen text-neutral-900 dark:text-white">
      <div className="">
         <SearchBar />
      </div>
      <div className="bg-gray-200 dark:bg-neutral-800 h-screen rounded-lg">
      <div className="flex justify-between py-5 px-3 border-b-2 border-neutral-600 mx-4">
        <FolderBreadcrumb folder={folder} allFolders={allFolders} />

        <CreateMenu parentFolderId={folderId} />
      </div>
      <div className="px-4 pt-4">
        {isBeyondFirstSubfolder && (
          <FolderFilterBar
            folderId={folder._id}
            setFilteredFiles={setFilteredFiles}
            setFilteredFolders={setFilteredFolders}
            setDateRange={setDateRange}
          />
        )}
      </div>

      {folder.children?.length > 0 && (
        <div className="mb-6 px-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2 bg-gray-100 dark:bg-neutral-950 border-2 border-neutral-900 dark:border-0 p-3 pl-6 rounded-lg">
            <h2 className="text-xl font-semibold  font-scustoms">Folders</h2>

            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 bg-gray-200 dark:bg-neutral-900 text-black dark:text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              <IconRefresh size={18} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2  py-4">
            {foldersToShow.map((sub) => (
              <Tooltip text="Drag folder to move" key={sub._id}>
                <div
                  draggable
                  onDragStart={() => {
                    setDraggedFolder(sub);
                    setIsTreeModalOpen(true);
                  }}
                  className="relative border-2 border-[#6F1AB6] bg-gray-100 dark:bg-neutral-800 p-4 rounded-xl shadow-md hover:bg-gray-200 dark:hover:bg-neutral-700 transition duration-200"
                >
                  {/* Dropdown */}
                  <div className="absolute top-2 right-2">
                    <IconDotsVertical
                      onClick={() =>
                        setActiveDropdown((prev) =>
                          prev === sub._id ? null : sub._id
                    )
                      }
                      className="cursor-pointer"
                    />
                    {activeDropdown === sub._id && (
                      <div className="absolute left-0 bottom-full mb-1 bg-white dark:bg-neutral-800 border rounded shadow-lg w-32 mt-1 z-10">
                        <button
                          onClick={() => deleteFolder(sub._id)}
                          className="flex gap-2 px-4 py-2 w-full text-sm text-left hover:bg-red-100 dark:hover:bg-red-900"
                        >
                          <IconTrash size={16} /> Delete
                        </button>
                        <button
                          onClick={() => {
                            setRenameMode(sub._id);
                            setNewName(sub.name);
                            setActiveDropdown(null);
                          }}
                          className="flex gap-2 px-4 py-2 w-full text-sm text-left hover:bg-blue-100 dark:hover:bg-blue-900"
                        >
                          <IconPencil size={16} /> Rename
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Folder UI */}
                  {renameMode === sub._id ? (
                    <>
                      <IconFolder
                        size={60}
                        className="text-[#8000ff] mx-auto"
                      />
                      <input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && renameFolder(sub._id, newName)
                        }
                        className="w-full mt-2 px-2 py-1 text-sm text-black dark:text-white bg-neutral-200 border-2 border-gray-400 dark:border-neutral-900 dark:bg-neutral-700 rounded"
                      />
                    </>
                  ) : (
                    <Link
                      to={`/folder/${sub._id}`}
                      className="flex flex-col items-center"
                    >
                      <IconFolder
                        size={80}
                        stroke={1.8}
                        className="text-[#8000ff]"
                      />
                      <span className="mt-2 text-center text-sm font-semibold truncate w-full">
                        {sub.name}
                      </span>
                    </Link>
                  )}
                </div>
              </Tooltip>
            ))}
          </div>
        </div>
      )}

      {/* Move Modal */}
      {isTreeModalOpen && draggedFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white dark:bg-neutral-900 w-[400px] max-h-[80vh] overflow-y-auto rounded-xl p-4 shadow-lg border-2 border-neutral-700">
            <h2 className="text-lg font-bold mb-4 font-scustoms text-black dark:text-white p-3 px-5 dark:bg-neutral-800 rounded-lg">
              Move “{draggedFolder.name}”
            </h2>

            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 px-5 pb-2">
              <span>Current location:</span>
              <span className="font-medium text-black dark:text-white border-[1px] py-1 px-3 rounded-md bg-gray-200 dark:bg-neutral-800 ml-2 truncate max-w-[60%]">
                {getFolderPath(draggedFolder, allFolders)}
              </span>
            </div>

            <div className="py-4">
              <FolderTree
                folders={allFolders}
                parent={null}
                draggedId={draggedFolder._id}
                onSelect={(targetId) => {
                  if (!targetId || targetId === "root") {
                    alert("Cannot move folder to root.");
                    setIsTreeModalOpen(false);
                    return;
                  }
                  moveFolder(draggedFolder._id, targetId);
                  setIsTreeModalOpen(false);
                }}
              />
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setIsTreeModalOpen(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-neutral-900 border-2 hover:dark:bg-neutral-800 rounded "
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {(filesToShow?.length || 0) === 0 &&
        (folder?.children?.length || 0) === 0 && (
          <p className="text-center mt-10 text-gray-400 text-lg">
            This folder is empty.
          </p>
        )}

      {currentFolderDepth > 0 && (filesToShow?.length || 0) > 0 && (
        <div className="mb-6 px-4">
          <h2 className="text-xl font-semibold mb-2 w-full bg-gray-100 dark:bg-neutral-950 border-2 border-neutral-900 dark:border-0 p-3 pl-6 rounded-lg font-scustoms">
            Files
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 ">
            {filesToShow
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
                const matchesFolder =
                  selectedFolder === "all" || file.folder === selectedFolder;

                return matchesFavorite && matchesType && matchesFolder;
              })
              .map((file) => {
                const fileURL = `http://localhost:6005/api/file/uploads/${encodeURIComponent(
                  file.filename
                )}`;
                return (
                  <motion.div
                    key={file._id}
                    className="bg-gray-100 dark:bg-neutral-700 p-4 rounded-lg shadow-lg mt-2"
                    whileHover={{ scale: 1.03 }}
                    onClick={() => handleViewFile(file)}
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
                          onClick={(e) => e.stopPropagation()}
                        >
                          <IconDotsVertical className="w-5 h-5 text-gray-600 dark:text-gray-300 cursor-pointer" />
                          <div className="hidden group-hover:flex flex-col absolute bottom-2 right-0 mt-1 bg-white dark:bg-neutral-800 rounded-md shadow-lg z-50 text-sm w-40 transition-opacity duration-300 ease-in-out">
                            <DropdownButtons
                              file={file}
                              isFavorited={favorites.some(
                                (fav) =>
                                  fav?.fileId?.toString() ===
                                  file?._id?.toString()
                              )}
                              handleFavorite={handleFavorite}
                              setShareLink={(link) => setShareLink(link)}
                              setIsShareModalOpen={setIsShareModalOpen}
                              handleRename={handleRename}
                              handleDelete={handleDelete}
                              handleDownload={() =>
                                handleDownload(file._id, file.originalname)
                              }
                              setSelectedFile={setSelectedFile}
                              handleMove={() => handleMove(file)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {isImage(file) ? (
                      <img
                        src={fileURL}
                        alt={file.originalname}
                        className="w-full h-32 object-cover rounded cursor-pointer"
                      />
                    ) : isPDF(file) ? (
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/337/337946.png"
                        alt="PDF"
                        className="w-full h-32 object-contain cursor-pointer"
                      />
                    ) : (
                      <IconFile className="w-10 h-10 text-gray-600 mx-auto mt-5" />
                    )}
                  </motion.div>
                );
              })}

            {/* ✅ Share Modal Rendered Here */}
            <ShareFileModal
              file={selectedFile}
              isOpen={isShareModalOpen}
              onClose={() => setIsShareModalOpen(false)}
            />

            <MoveFileModal
              isOpen={isMoveModalOpen}
              onClose={() => setIsMoveModalOpen(false)}
              fileId={selectedFile?._id}
              refreshFiles={() => {
                setIsMoveModalOpen(false);
                handleRefreshFiles();
              }}
            />
          </div>
        </div>
      )}

      {isModalOpen && selectedFile && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-screen-lg h-[90vh] flex flex-col">
            <button
              onClick={handleCloseModal}
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-800 z-10"
            >
              <IconX size={24} />
            </button>

            <div className="flex-1 mt-10 overflow-hidden">
              {isLoading && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-white bg-opacity-70">
                  <LoaderOverlay />
                </div>
              )}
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

export default FolderDetails;
