import { IconStar, IconUserPlus, IconEdit, IconTrash, IconDownload, IconArrowBarRight } from "@tabler/icons-react";
import React from "react";

const DropdownButtons = ({
  file,
  isFavorited,
  setShareLink,
  setIsShareModalOpen,
  handleRename,
  handleDelete,
  handleDownload,
  handleFavorite,
  setSelectedFile,
  handleMove
}) => {
  return (
    <>
      <button
        className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
        onClick={() => handleFavorite(file._id)}
      >
        {isFavorited ? (
          <>
            <IconStar size={20} fill="#6F1AB6" className="text-[#6F1AB6]" /> Unstarred
          </>
        ) : (
          <>
            <IconStar size={20} /> Starred
          </>
        )}
      </button>

      <button
        className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
        onClick={() => {
          setShareLink(`http://localhost:6005/uploads/${encodeURIComponent(file.filename)}`);
          setSelectedFile(file);
          setIsShareModalOpen(true);
        }}
      >
        <IconUserPlus size={20} /> Share
      </button>

      <button
        className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
        onClick={() => handleRename(file._id, file.originalname)}
      >
        <IconEdit size={20} /> Rename
      </button>

      <button
        className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
        onClick={() => handleDelete(file._id)}
      >
        <IconTrash size={20} /> Delete
      </button>

      <button
        className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
        onClick={() => handleDownload(file.filename)}
      >
        <IconDownload size={20} /> Download
      </button>

      <button
        className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
        onClick={() => handleMove(file)}
      >
        <IconArrowBarRight size={20} /> Move
      </button>
    </>
  );
};

export default DropdownButtons;
