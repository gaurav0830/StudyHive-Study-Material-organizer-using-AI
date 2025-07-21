import { IconFile, IconFolder } from "@tabler/icons-react";
import React, { useState } from "react";

const FolderTreeView = ({
  folders,
  files,
  onFolderDoubleClick,
  onFolderSelect,
  onFileClick,
  selectedFolder,
  selectedFile,
}) => {
  const [activeFolderId, setActiveFolderId] = useState(null);

  const handleFolderClick = (folder) => {
    setActiveFolderId(folder._id);
    onFolderSelect(folder);
  };

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] gap-4 mt-2 bg-gray-300 dark:bg-neutral-800 p-4 rounded-lg">
      {/* Folder Section */}
      <div className="p-3">
        <h4 className="flex gap-2 font-semibold mb-3 bg-gray-100 dark:bg-neutral-900 text-[#6F1AB6] p-2 rounded">
          <IconFolder size={24} fill="#6F1AB6" /> Folders
        </h4>
        <ul className="space-y-1 max-h-64 overflow-y-auto pr-1 ">
          {folders.length > 0 ? (
            folders.map((folder) => (
              <li
                key={folder._id}
                onClick={() => handleFolderClick(folder)}
                onDoubleClick={() => onFolderDoubleClick(folder)}
                className={`select-none cursor-pointer px-2 py-1 rounded transition ${
                  selectedFolder?._id === folder._id
                    ? "bg-gray-400 dark:bg-neutral-800 text-neutral-800 dark:text-gray-100 font-medium"
                    : "hover:bg-gray-200 hover:dark:bg-neutral-700"
                }`}
              >
                <span className="flex gap-2">
                  <IconFolder size={24} />
                  {folder.name.length > 25
                    ? folder.name.slice(0, 25) + "..."
                    : folder.name}
                </span>
              </li>
            ))
          ) : (
            <span className="text-gray-400 italic">No Folders</span>
          )}
        </ul>
      </div>

      {/* Vertical Divider */}
      <div className="border-l border-gray-500 dark:border-neutral-600" />

      {/* File Section */}
      <div className="p-3">
        <h4 className="flex gap-2 font-semibold mb-3  p-2 rounded text-[#6F1AB6] bg-gray-100 dark:bg-neutral-900">
          <IconFile size={22} fill="#6F1AB6" /> Files
        </h4>
        <ul className="space-y-1 max-h-64 overflow-y-auto pr-1 ">
          {files.length > 0 ? (
            files.map((file) => (
              <li
                key={file._id}
                onClick={() => onFileClick(file)}
                className={`cursor-pointer px-2 py-1 rounded transition ${
                  selectedFile?._id === file._id
                    ? "bg-gray-400 dark:bg-neutral-800 text-neutral-800 dark:text-gray-100 font-medium "
                    : "hover:bg-gray-200 hover:dark:bg-neutral-700"
                }`}
              >
                <span className="flex gap-2">
                    <IconFile size={22} />
                {(file.originalname || file.name || file.filename).length > 30
                  ? (file.originalname || file.name || file.filename).slice(
                      0,
                      30
                    ) + "..."
                  : file.originalname || file.name || file.filename}
                  </span>
              </li>
            ))
          ) : (
            <li className="text-neutral-800 dark:text-gray-400 italic">No files</li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default FolderTreeView;
