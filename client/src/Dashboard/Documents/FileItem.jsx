import { IconUserPlus } from "@tabler/icons-react";

const FileItem = ({ file, setShareLink, setSelectedFile, setIsShareModalOpen }) => {
  return (
    <button
      className="flex gap-3 w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 text-left"
      title="Collaborate"
      onClick={() => {
        // Set the share link and file data (including fileId)
        setShareLink(`http://localhost:6005/uploads/${encodeURIComponent(file.filename)}`);
        setSelectedFile({ ...file, fileId: file._id }); // ✅ set selected file with fileId
        setIsShareModalOpen(true); // Open the share modal
      }}
    >
      <IconUserPlus size={20} /> Share
    </button>
  );
};

export default FileItem;
