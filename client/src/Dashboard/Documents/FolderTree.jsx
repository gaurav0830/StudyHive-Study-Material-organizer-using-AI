import { useState } from "react";
import { IconFolder, IconPlus, IconMinus } from "@tabler/icons-react";

const FolderTree = ({ folders, parent = null, draggedId, onSelect }) => {
  const children = folders.filter(
    (f) =>
      (f.parent?.toString?.() || null) === (parent?.toString?.() || null) &&
      f._id !== draggedId
  );

  if (!children.length) return null;

  return (
    <ul className="ml-2 space-y-1">
      {children.map((folder) => (
        <FolderTreeNode
          key={folder._id}
          folder={folder}
          folders={folders}
          draggedId={draggedId}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
};

const FolderTreeNode = ({ folder, folders, draggedId, onSelect }) => {
  const [expanded, setExpanded] = useState(false);
  const children = folders.filter((f) => f.parent === folder._id);

  const isDraggedOver = folder._id === draggedId;

  return (
    <li className="mb-1">
      <div
        onClick={() => onSelect(folder._id)} // Folder select action
        className={`flex items-center cursor-pointer px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-neutral-800 ${
          isDraggedOver ? "bg-purple-200 dark:bg-purple-600" : ""
        }`}
      >
        {/* Display the + icon for both root and subfolders if they have children */}
        {children.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((prev) => !prev); // Toggle expand/collapse
            }}
            className="mr-1 text-sm border rounded-sm p-[1px]"
          >
            {expanded ? <IconMinus size={14} /> : <IconPlus size={14} />}
          </button>
        )}

        <IconFolder size={16} className="text-purple-600 mr-1" />
        <span className="truncate text-sm">{folder.name}</span>
      </div>

      {/* Render child folders if expanded */}
      {expanded && children.length > 0 && (
        <FolderTree
          folders={folders}
          parent={folder._id}
          draggedId={draggedId}
          onSelect={onSelect}
        />
      )}
    </li>
  );
};

export default FolderTree;
