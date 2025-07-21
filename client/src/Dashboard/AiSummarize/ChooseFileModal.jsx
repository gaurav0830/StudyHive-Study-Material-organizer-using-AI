import React, { useEffect, useState } from "react";
import axios from "axios";
import FolderTreeView from "./FolderTreeView";
import {
  IconFolderPlus,
  IconX,
  IconFile,
  IconFolder,
} from "@tabler/icons-react";

const ChooseFileModal = ({ onClose, onSelectFile, onSelectFolderFiles }) => {
  const [selectedFolderId, setSelectedFolderId] = useState("all");
  const [items, setItems] = useState({ folders: [], files: [] });
  const [loading, setLoading] = useState(false); // NEW STATE
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchContents = async () => {
    try {
      setLoading(true); // START LOADING
      const res =
        selectedFolderId === "all"
          ? await axios.get("http://localhost:6005/api/folder/contents/all", {
              withCredentials: true,
            })
          : await axios.get("http://localhost:6005/api/folder/contents", {
              params: { folderId: selectedFolderId },
              withCredentials: true,
            });

      setItems(res.data);
    } catch (err) {
      console.error(
        "❌ Failed to fetch contents:",
        err.response?.data || err.message
      );
    } finally {
      setLoading(false); // STOP LOADING
    }
  };

  const handleFolderSelect = (folder) => {
    setSelectedFolder(folder);
    setSelectedFile(null);
  };

  const handleFolderDoubleClick = (folder) => {
    setSelectedFolderId(folder._id);
    setSelectedFolder(folder);
    setSelectedFile(null);
  };

  const handleFileClick = (file) => {
    const isImage = file.mimetype?.startsWith("image/");
    const isPdf = file.mimetype === "application/pdf";

    if (!isPdf || isImage) return;
    setSelectedFile(file);
    setSelectedFolder(null);
  };

  const handleChoose = () => {
    if (selectedFile) {
      const cleanFile = {
        ...selectedFile,
        fileId: selectedFile.fileId?.$oid || selectedFile.fileId,
        docId: selectedFile._id,
      };
      onSelectFile(cleanFile);
    } else if (selectedFolder && selectedFolder.name) {
      const cleanedFiles = items.files.map((file) => ({
        ...file,
        fileId: file.fileId?.$oid || file.fileId || file._id,
      }));

      onSelectFolderFiles({
        folder: selectedFolder,
        files: cleanedFiles,
      });
    }
    onClose();
  };

  useEffect(() => {
    fetchContents();
  }, [selectedFolderId]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4">
      <div className="bg-white dark:bg-neutral-900 border-2 border-gray-600 dark:border-neutral-500 w-full max-w-4xl p-4 rounded shadow-xl overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center bg-gray-200 dark:bg-neutral-800 p-3 rounded">
          <h2 className="flex gap-2 text-base sm:text-lg font-bold">
            <IconFolderPlus size={24} className="text-[#6F1AB6]" />
            Select File or Folder
          </h2>
          <button onClick={onClose} className="text-red-500 hover:text-red-700">
            <IconX size={20} />
          </button>
        </div>

        {/* Selection Info */}
        <div className="flex flex-col md:flex-row justify-end gap-4 mt-4">
          {selectedFolder && (
            <div className="md:w-1/2 w-full text-sm bg-gray-200 dark:bg-neutral-800 border dark:border-neutral-500 rounded p-3">
              <div className="flex gap-2 items-center">
                <strong className="flex gap-1 text-[#6F1AB6]">
                  <IconFolder size={18} /> Selected Folder:
                </strong>
                <span className="truncate max-w-[200px] text-gray-700 dark:text-white">
                  {selectedFolder.name}
                </span>
              </div>
            </div>
          )}

          {selectedFile && (
            <div className="md:w-1/2 w-full text-sm bg-gray-100 dark:bg-neutral-800 border dark:border-neutral-500 rounded p-3">
              <div className="flex gap-2 items-center">
                <strong className="flex gap-1">
                  <IconFile size={18} /> Selected File:
                </strong>
                <span className="truncate max-w-[200px] text-gray-700 dark:text-white">
                  {selectedFile.originalname ||
                    selectedFile.name ||
                    selectedFile.filename}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* FolderTreeView Section */}
        <div className="mt-4">
          {loading ? (
            <div className="text-center text-gray-700 dark:text-white py-6 font-medium">
              Loading files and folders...
            </div>
          ) : (
            <FolderTreeView
              folders={items.folders}
              files={items.files}
              onFolderSelect={handleFolderSelect}
              onFolderDoubleClick={handleFolderDoubleClick}
              onFileClick={handleFileClick}
              selectedFolder={selectedFolder}
              selectedFile={selectedFile}
            />
          )}
        </div>

        {/* Choose Button */}
        {(selectedFile || selectedFolder) && (
          <div className="flex justify-end mt-6">
            <button
              onClick={handleChoose}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Choose
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChooseFileModal;
