import { useEffect, useState } from "react";
import axios from "axios";
import FolderTree from "../Documents/FolderTree";
import { IconX, IconFile } from "@tabler/icons-react";
import { toast } from "react-hot-toast";

const MoveFileModal = ({ isOpen, onClose, fileId, refreshFiles }) => {
  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [folderFiles, setFolderFiles] = useState([]);

  const fetchFolders = async () => {
    try {
      const response = await axios.get(
        "http://localhost:6005/api/folders/all",
        {
          withCredentials: true,
        }
      );
      setFolders(response.data);
    } catch (error) {
      console.error("Error fetching folders:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFolderDepth = (folder, allFolders) => {
    let depth = 0;
    let current = folder;
    while (current && current.parent) {
      current = allFolders.find((f) => f._id === current.parent);
      depth++;
    }
    return depth;
  };

  const fetchFolderFiles = async (folderId) => {
    try {
      const res = await axios.get("http://localhost:6005/api/filter/folder", {
        params: { folderId },
        withCredentials: true,
      });
      setFolderFiles(res.data.files || []);
    } catch (err) {
      console.error("Error fetching files:", err);
    }
  };

  const handleMove = async () => {
    if (!selectedFolderId) {
      toast.error("Please select a folder to move the file into.");
      return;
    }

    const selectedFolder = folders.find((f) => f._id === selectedFolderId);
    if (!selectedFolder) {
      toast.error("Invalid folder selected.");
      return;
    }

    const depth = getFolderDepth(selectedFolder, folders);
    if (depth < 1) {
      toast.error("You cannot move files here.");
      return;
    }

    try {
      await axios.put(
        `http://localhost:6005/api/file/${fileId}/move`,
        { targetFolderId: selectedFolderId },
        { withCredentials: true }
      );

      toast.success("File moved successfully!");
      refreshFiles();
      onClose();
    } catch (error) {
      console.error("Error moving file:", error);
      toast.error("Failed to move file.");
    }
  };

  const disabledFolderIds = folders
    .filter((f) => getFolderDepth(f, folders) < 2)
    .map((f) => f._id);

  useEffect(() => {
    if (isOpen) {
      fetchFolders();
      setSelectedFolderId(null);
      setFolderFiles([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedFolderId) {
      fetchFolderFiles(selectedFolderId);
    } else {
      setFolderFiles([]);
    }
  }, [selectedFolderId]);

  if (!isOpen) return null;

  const selectedFolderName = folders.find(
    (f) => f._id === selectedFolderId
  )?.name;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-neutral-900 border-2 dark:border-neutral-500 p-4 md:p-6 rounded-lg w-full max-w-lg relative max-h-[90vh] overflow-y-auto shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Move File to Folder</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"
          >
            <IconX size={20} />
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Loading folders...</p>
        ) : (
          <div className="max-h-48 overflow-y-auto border p-2 rounded mb-3">
            <FolderTree
              folders={folders}
              onSelect={(folderId) => setSelectedFolderId(folderId)}
              disabledFolders={disabledFolderIds}
            />
          </div>
        )}

        {selectedFolderName && (
          <div className="mb-3">
            <p className="text-sm font-medium text-purple-700">
              Selected Folder:{" "}
              <span className="font-semibold text-gray-300 ml-1">{selectedFolderName}</span>
            </p>
            <div className="max-h-32 overflow-y-auto mt-2 border p-2 rounded text-sm bg-gray-50 dark:bg-neutral-800 ">
              {folderFiles.length > 0 ? (
                folderFiles.map((file) => (
                  <div key={file._id} className="flex gap-2 truncate py-0.5">
                    <IconFile size={20} />{file.originalname}
                  </div>
                ))
              ) : (
                <p className="text-gray-500 italic">No files in this folder.</p>
              )}
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-2 bg-gray-200 dark:bg-neutral-700 rounded hover:bg-gray-300 dark:hover:bg-neutral-600 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleMove}
            className="px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm"
          >
            Move
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoveFileModal;
