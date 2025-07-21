// FileUploadWithFolderPicker.jsx
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  IconUpload,
  IconFolder,
  IconFolderOpen,
  IconChevronRight,
  IconChevronDown,
  IconX,
  IconRefresh 
} from "@tabler/icons-react";
import logo from "../assets/images/logo-studyhive.png"

const FolderTree = ({ folders, onSelect, selectedFolderId }) => {
  const rootFolders = folders.filter((f) => !f.parent);
  return (
    <div className="space-y-1">
      {rootFolders.map((folder) => (
        <FolderTreeNode
          key={folder._id}
          folder={folder}
          folders={folders}
          depth={0}
          onSelect={onSelect}
          selectedFolderId={selectedFolderId}
        />
      ))}
    </div>
  );
};

const FolderTreeNode = ({ folder, folders, depth, onSelect, selectedFolderId }) => {
  const [expanded, setExpanded] = useState(false);
  const childFolders = folders.filter((f) => f.parent === folder._id);
  const isSelected = selectedFolderId === folder._id;

  const clickTimeoutRef = useRef(null);

  const handleClick = () => {
    clickTimeoutRef.current = setTimeout(() => {
      onSelect(folder._id);
    }, 200);
  };

  const handleDoubleClick = () => {
    clearTimeout(clickTimeoutRef.current);
    setExpanded(prev => !prev);
  };

  return (
    <div className="ml-2">
      <div
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        className={`flex items-center space-x-2 cursor-pointer px-2 py-1 rounded-md
          ${isSelected ? "bg-purple-100 border-2 dark:bg-neutral-800 dark:border-neutral-700" : "hover:bg-gray-200 dark:hover:bg-neutral-700"}`}
      >
        {expanded ? (
          <IconFolderOpen size={18} className="text-purple-600" />
        ) : (
          <IconFolder size={18} className="text-purple-600" />
        )}
        <span className="truncate text-sm">{folder.name}</span>
      </div>
      {expanded && childFolders.length > 0 && (
        <div className="ml-4">
          {childFolders.map((child) => (
            <FolderTreeNode
              key={child._id}
              folder={child}
              folders={folders}
              depth={depth + 1}
              onSelect={onSelect}
              selectedFolderId={selectedFolderId}
            />
          ))}
        </div>
      )}
    </div>
  );
};


const getFolderDepth = (folderId, folders) => {
  let depth = 0;
  let current = folders.find(f => f._id === folderId);
  while (current && current.parent) {
    current = folders.find(f => f._id === current.parent);
    depth++;
  }
  return depth;
};

const FileUploadWithFolderPicker = ({ onUploadSuccess = () => {} } ) => {
  const inputRef = useRef();
  const [isDragging, setIsDragging] = useState(false);
  const [isTreeModalOpen, setIsTreeModalOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [allFolders, setAllFolders] = useState([]);
  const [rotateRefresh, setRotateRefresh] = useState(false);
  const [selectedFolderName, setSelectedFolderName] = useState("");



  const fetchAllFolders = async () => {
    try {
        const response = await axios.get("http://localhost:6005/api/folders/all", {
        withCredentials: true,
        });
        setAllFolders(response.data);
    } catch (error) {
        console.error("Error fetching folders:", error);
        toast.error("Failed to refresh folders");
    }
    };

    useEffect(() => {
    if (isTreeModalOpen) {
        fetchAllFolders();
    }
    }, [isTreeModalOpen]);

    const fetchAndAnimateFolders = async () => {
        setRotateRefresh(true); // trigger rotation
        await fetchAllFolders(); // call your fetch function
        setTimeout(() => setRotateRefresh(false), 300); // reset rotation
    };

    const handleSelectFolder = (folderId) => {
        setSelectedFolderId(folderId);
        const folder = allFolders.find(f => f._id === folderId);
        setSelectedFolderName(folder?.name || "");
        };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPendingFile(file);
      setIsTreeModalOpen(true);
    }
  };

  const confirmUploadToFolder = () => {
    // Check if at least one root folder exists
    const rootFolders = allFolders.filter((f) => !f.parent);
    if (rootFolders.length === 0) {
        toast.error("No root folders found. Please create a root folder first.");
        return;
    }

    // Check if at least one first-level subfolder exists
    const hasFirstLevelSubfolder = allFolders.some((f) =>
        rootFolders.some((root) => f.parent === root._id)
    );
    if (!hasFirstLevelSubfolder) {
        toast.error("No subfolders found. Please create one under a root folder.");
        return;
    }

    // Check selected folder depth
    const depth = getFolderDepth(selectedFolderId, allFolders);
    if (depth < 1) {
        toast.error("Cannot upload to this folder");
        return;
    }

    // All checks passed
    uploadFileToFolder(pendingFile, selectedFolderId);
    setIsTreeModalOpen(false);
    setPendingFile(null);
    setSelectedFolderId(null);
    };


  const uploadFileToFolder = async (file, folderId) => {
    const formData = new FormData();
    formData.append("file", file);

    const uploadPromise = axios.post(`http://localhost:6005/api/file/${folderId}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      withCredentials: true,
    });

    toast.promise(uploadPromise, {
      loading: "Uploading file...",
      success: "File uploaded successfully!",
      error: "Failed to upload the file.",
    });

    try {
      await uploadPromise;

      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setPendingFile(file);
      setIsTreeModalOpen(true);
    }
  };

  return (
    <>
      <motion.div
        className={`border-4 border-dashed border-purple-500 rounded-2xl shadow-xl p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? "border-[#6F1AB6] bg-blue-50 dark:bg-neutral-800"
            : "border-gray-300 bg-gray-50 dark:bg-neutral-800"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <IconUpload size={48} className="text-[#6F1AB6]" />
          <p className="text-[#6F1AB6] text-lg font-medium">
            Drag & Drop files here or{" "}
            <span className="underline text-[#6F1AB6]">click to upload</span>
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Supports PDF, DOCX, PNG, etc.</p>
        </div>
        <input type="file" hidden ref={inputRef} onChange={handleFileChange} />
      </motion.div>

      {/* Modal with folder tree and file preview */}
      {isTreeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white dark:bg-neutral-900 w-full max-w-4xl rounded-xl shadow-lg  flex flex-col border-2 dark:border-neutral-700">
            <div className="flex justify-between items-center dark:bg-neutral-800 border-b dark:border-neutral-700 py-1 px-4  rounded-t-xl">
              <div className="flex gap-1">
                <img src={logo} alt="studyHive-logo" className="w-7 h-7" />
                <h2 className="text-md font-scustoms text-[#6F1AB6]">StudyHive</h2>
              </div>
              <button onClick={() => setIsTreeModalOpen(false)}>
                <IconX size={20} />
              </button>
            </div>
            <div className="flex justify-between items-center border-b dark:border-neutral-700 py-2 px-4 mb-4 ">
              <div className="flex gap-3">
                <h2 className="text-md font-scustoms">Select a Folder to Upload</h2>
                <button
                onClick={fetchAndAnimateFolders}
                className="text-sm px-2 py-1 bg-gray-100 dark:bg-neutral-800 rounded hover:bg-gray-200 dark:hover:bg-neutral-700"
                >
                <IconRefresh
                    size={16}
                    className={`transition-transform duration-300 ${
                    rotateRefresh ? "rotate-180" : ""
                    }`}
                />
                </button>
              </div>
              {selectedFolderName && (
                <p className="text-sm text-gray-600 dark:text-gray-400 border-2 dark:border-neutral-700 py-2 px-6 rounded-md">
                    Selected Folder: <strong>{selectedFolderName}</strong>
                </p>
                )}
            </div>

            <div className="flex flex-1 gap-4 overflow-hidden px-4">
              {/* Folder Tree */}
              <div className="w-1/2 max-h-96 overflow-y-auto border-r pr-4 select-none">
                <FolderTree
                folders={allFolders}
                onSelect={handleSelectFolder}
                selectedFolderId={selectedFolderId}
                />
              </div>

              {/* File Preview */}
              <div className="w-1/2 flex flex-col justify-center items-center border-dashed border-2 rounded-xl p-6">
                {pendingFile ? (
                  <>
                    <IconUpload size={32} className="text-purple-600 mb-2" />
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      Ready to upload: <strong>{pendingFile.name}</strong>
                    </p>
                  </>
                ) : (
                  <p className="text-gray-400">No file selected.</p>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-end px-4 py-3 mb-2">
              <button
                onClick={() => setIsTreeModalOpen(false)}
                className="mr-3 px-4 py-2 bg-gray-200 dark:bg-neutral-700 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmUploadToFolder}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Upload Here
              </button>
            </div>
          </div>
        </div>
      )}
      

    </>
  );
};

export default FileUploadWithFolderPicker;
