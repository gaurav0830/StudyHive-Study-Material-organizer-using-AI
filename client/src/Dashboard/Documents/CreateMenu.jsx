import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { IconX,IconFolderPlus,IconFilePlus,IconRefresh } from "@tabler/icons-react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

const CreateMenu = () => {
  const { folderId } = useParams();
  const [folder, setFolder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isFirstLevelSubfolder, setIsFirstLevelSubfolder] = useState(false);

  useEffect(() => {
    if (!folderId) return;

    const checkIfRootFolder = async () => {
      try {
        const res = await axios.get(
          `http://localhost:6005/api/folder/get/${folderId}`,
          {
            withCredentials: true,
          }
        );

        const current = res.data;
        setFolder(current);

        // If the folder has no parent → it's a root folder like "Folder A"
        if (!current.parent) {
          setIsFirstLevelSubfolder(true); // Disable upload
        } else {
          setIsFirstLevelSubfolder(false); // Allow upload
        }
      } catch (err) {
        console.error("Error checking folder level:", err);
      } finally {
        setLoading(false);
      }
    };

    checkIfRootFolder();
  }, [folderId]);

  const handleUpload = async () => {
    if (!file) return toast.error("Please select a file");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(
        `http://localhost:6005/api/file/${folderId}/upload`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      toast.success("File uploaded!");
      setFile(null);
      setActiveModal(null);
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return toast.error("Enter folder name");
    try {
      await axios.post(
        "http://localhost:6005/api/folder",
        { name: newFolderName, parent: folderId || null },
        { withCredentials: true }
      );
      toast.success("Folder created");
      setNewFolderName("");
      setActiveModal(null);
    } catch (err) {
      toast.error("Failed to create folder");
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="text-xl border-none bg-transparent cursor-pointer"
      >
        ⋮
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-neutral-800 rounded-md shadow-lg z-50 border">
          <ul className="py-2">
            <li>
              <button
                onClick={() => {
                  setActiveModal("createFolder");
                  setIsDropdownOpen(false);
                }}
                className="flex gap-2 w-full text-left px-4 py-2 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-neutral-700"
              >
                <IconFolderPlus />Create Folder
              </button>
            </li>

            <li>
              <button
                onClick={() => {
                  if (isFirstLevelSubfolder) {
                    toast.error("Upload not allowed in root-level folders.");
                    return;
                  }
                  setActiveModal("uploadFile");
                  setIsDropdownOpen(false);
                }}
                className={`flex gap-2 w-full text-left px-4 py-2 text-gray-800 dark:text-gray-100 hover:bg-gray-200 hover:dark:bg-neutral-700 ${
                  isFirstLevelSubfolder ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={isFirstLevelSubfolder}
              >
                <IconFilePlus />Upload File
              </button>
            </li>

            <li>
              <button
                onClick={() => window.location.reload()}
                className="flex gap-2 w-full text-left px-4 py-2 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-neutral-700"
              >
                <IconRefresh />Refresh Page
              </button>
            </li>
          </ul>
        </div>
      )}

      {/* Create Folder Modal */}
      {activeModal === "createFolder" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-neutral-800 p-6 rounded w-80">
            <h3 className="text-lg font-semibold mb-4 text-[#6F1AB6]">
              Create Folder
            </h3>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full p-2 border rounded mb-4 bg-gray-100 dark:bg-neutral-800"
            />
            <div className="flex justify-between">
              <button
                onClick={handleCreateFolder}
                className="bg-[#6F1AB6] text-white py-2 px-4 rounded"
              >
                Create
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="border border-[#6F1AB6] text-[#6F1AB6] py-2 px-4 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload File Modal */}
      {activeModal === "uploadFile" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-lg w-80 border-2 border-neutral-600">
            <div className="flex justify-end mb-3">
              <button
                onClick={() => {
                  setFile(null);
                  setActiveModal(null);
                }}
                className="text-neutral-500"
              >
                <IconX />
              </button>
            </div>
            <h3 className="text-lg font-bold mb-4 text-center">Upload File</h3>
            <div
              className="w-full h-32 text-center border-2 border-dashed border-[#6F1AB6] rounded flex items-center justify-center mb-4 text-gray-500 cursor-pointer"
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files.length > 0) {
                  setFile(e.dataTransfer.files[0]);
                }
              }}
            >
              {file ? (
                <span>{file.name}</span>
              ) : (
                <span>Drag or click to select</span>
              )}
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
            <button
              onClick={handleUpload}
              disabled={uploading || !file}
              className="w-full bg-[#6F1AB6] text-white py-2 px-4 rounded"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateMenu;
