import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  IconFolderPlus,
  IconFolder,
  IconDotsVertical,
  IconTrash,
  IconPencil,
} from "@tabler/icons-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const FileManager = () => {
  const [folders, setFolders] = useState([]);
  const [search, setSearch] = useState("");
  const [days, setDays] = useState("");
  const [folderName, setFolderName] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [renameMode, setRenameMode] = useState(null);
  const [newName, setNewName] = useState("");
  const [dropdownTimeout, setDropdownTimeout] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const fetchFolders = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (days) params.days = days;

      const res = await axios.get("http://localhost:6005/api/folder", {
        params,
        withCredentials: true,
      });

      console.log("Folders response:", res.data); // Make sure this is folders, not auth

      // Filter to show only root folders (those with `parent: null`)
      const rootFolders = res.data.filter((folder) => folder.parent === null);

      setFolders(rootFolders);
    } catch (err) {
      console.error("Error fetching folders:", err);
    }
  };

  // Automatically fetch when filters change
  useEffect(() => {
    fetchFolders();
  }, [search, days]);

  const createFolder = () => {
    if (!folderName) {
      toast.error("Folder name cannot be empty!");
      return;
    }

    const toastId = toast.loading("Creating folder...");
    axios
      .post(
        "http://localhost:6005/api/folder",
        { name: folderName },
        { withCredentials: true }
      )
      .then((response) => {
        setFolders([...folders, response.data.folder]);
        setFolderName("");
        setShowModal(false);
        toast.success("Folder created successfully!", { id: toastId });
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to create folder", { id: toastId });
      });
  };

  const deleteFolder = async (id) => {
    const toastId = toast.loading("Deleting...");
    try {
      await axios.delete(`http://localhost:6005/api/folder/${id}`, {
        withCredentials: true,
      });
      setFolders((prev) => prev.filter((f) => f._id !== id));
      toast.success("Deleted!", { id: toastId });
    } catch {
      toast.error("Delete failed", { id: toastId });
    }
  };

  const renameFolder = async (id) => {
    const toastId = toast.loading("Renaming...");
    try {
      const response = await axios.put(
        `http://localhost:6005/api/folder/${id}/rename`,
        { name: newName },
        { withCredentials: true }
      );
      setFolders((prev) =>
        prev.map((f) => (f._id === id ? response.data.folder : f))
      );
      setRenameMode(null);
      setNewName("");
      toast.success("Renamed!", { id: toastId });
    } catch {
      toast.error("Rename failed", { id: toastId });
    }
  };

  const handleShowDropdown = (folderId) => {
    if (folderId) {
      setActiveDropdown(folderId);
    }
    if (dropdownTimeout) clearTimeout(dropdownTimeout);
  };

  // Hide dropdown with a delay
  const handleHideDropdown = (folderId) => {
    const timeout = setTimeout(() => {
      if (activeDropdown === folderId) {
        setActiveDropdown(null);
      }
    }, 500);

    setDropdownTimeout((prev) => ({
      ...prev,
      [folderId]: timeout,
    }));
  };

  return (
    <div>
      <div>
        <div className="flex justify-between px-4 py-2 bg-gray-200 my-4 dark:bg-neutral-950 rounded-md">
          <h3 className="mt-2 text-lg font-semibold ">Departements</h3>
          <button
            className="flex items-center gap-2 bg-[#6F1AB6] text-white dark:bg-transparent dark:border-2 border-0 dark:border-yellow-400 dark:text-yellow-400 px-4 py-2 rounded "
            onClick={() => setShowModal(true)}
          >
            <IconFolderPlus size={20} />
            <span className="hidden md:inline">Create Department</span>
          </button>
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 transition-opacity duration-300 ease-in-out p-3 md:p-0">
              <div className="bg-white dark:bg-neutral-800 p-6 rounded-lg w-full max-w-md shadow-xl relative transform transition-all duration-300 ease-in-out scale-100">
                <h3 className="text-xl font-customs mb-4 text-[#6F1AB6]">
                  Create Department
                </h3>
                <input
                  type="text"
                  className="w-full p-2 border-2 border-[#6F1AB6] bg-transparent rounded text-white mb-4"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="Department Name"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={createFolder}
                    className="px-4 py-2 rounded dark:bg-[#6F1AB6] hover:bg-gray-400"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded bg-transparent text-[#6F1AB6] border-2 border-[#6F1AB6] "
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {folders.map((folder) => (
            <Link
              key={folder._id}
              to={`/folder/${folder._id}`}
              className="relative flex flex-col items-center justify-center border-2 border-[#6F1AB6] bg-gray-100 dark:bg-neutral-800 p-4 rounded-xl shadow-lg hover:bg-gray-200 dark:hover:bg-neutral-700 transition duration-200"
            >
              <div
                className="absolute top-2 right-2 text-gray-600 dark:text-gray-300 cursor-pointer flex gap-2 z-10"
                onClick={(e) => {
                  e.preventDefault(); // 🛑 Prevent navigation
                  setActiveDropdown((prev) =>
                    prev === folder._id ? null : folder._id
                  );
                }}
              >
                <IconDotsVertical
                  size={24}
                  stroke={1.8}
                  className="text-gray-600"
                />
              </div>

              {activeDropdown === folder._id && (
                <div
                  className="absolute right-0 bottom-full mb-1 bg-white dark:bg-neutral-800 border border-gray-300 rounded shadow-lg w-32 z-20"
                  onClick={(e) => e.preventDefault()} // prevent outer link
                >
                  <button
                    onClick={() => deleteFolder(folder._id)}
                    className="flex gap-3 w-full px-4 py-2 text-sm text-neutral-800 dark:text-gray-200 hover:bg-gray-200 hover:text-red-500 dark:hover:bg-neutral-700"
                  >
                    <IconTrash size={16} stroke={1.5} /> Delete
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setRenameMode(folder._id);
                      setNewName(folder.name);
                      setActiveDropdown(null);
                    }}
                    className="flex gap-3 w-full px-4 py-2 text-sm text-neutral-800 dark:text-gray-200 hover:bg-gray-200 hover:text-blue-500 dark:hover:bg-neutral-700"
                  >
                    <IconPencil size={16} stroke={1.5} /> Rename
                  </button>
                </div>
              )}

              {renameMode === folder._id ? (
                <div
                  className="flex flex-col items-center w-full"
                  onClick={(e) => e.preventDefault()}
                >
                  <IconFolder
                    size={80}
                    stroke={1.8}
                    className="text-[#8000ff] mb-3"
                  />
                  <input
                    type="text"
                    className="w-full px-2 py-1 rounded text-black bg-neutral-300 dark:bg-neutral-700 border-2 border-[#6F1AB6] dark:text-neutral-100"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        renameFolder(folder._id);
                      }
                    }}
                  />
                </div>
              ) : (
                <>
                  <IconFolder
                    size={80}
                    stroke={1.8}
                    className="text-[#8000ff] mb-3"
                  />
                  <div className="text-center text-sm font-semibold text-gray-800 dark:text-white truncate w-full">
                    {folder.name}
                  </div>
                </>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FileManager;
