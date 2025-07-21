import { useState, useEffect, useRef } from "react";
import {
  IconCalendar,
  IconCopy,
  IconDownload,
  IconDotsVertical,
  IconEdit,
  IconFile,
  IconShare,
  IconStar,
  IconTrash,
  IconUserPlus,
  IconX,
  IconChevronRight,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import ShareFileModal from "./ShareFileModal"; // adjust path if needed

const FileGrid = ({
  files,
  favorites,
  filteredUsers,
  handleFavorite,
  handleDelete,
  handleDownload,
  handleRename,
  handleCollaborate,
  trimFilename,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const dropdownRef = useRef(null);

  const handleViewFile = (file) => {
    setSelectedFile(file);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedFile(null);
    setIsModalOpen(false);
  };

  const fileURL = (filename) =>
    `http://localhost:6005/api/file/uploads/${encodeURIComponent(filename)}`;

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-1 gap-4">
      {files
        .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
        .map((file) => {
          const isImage = /\.(png|jpe?g|gif|bmp|webp)$/i.test(
            file.originalname
          );
          const isPDF = /\.pdf$/i.test(file.originalname);
          const isFavorited = favorites.some(
            (fav) => fav.fileId.toString() === file._id.toString()
          );
          const formattedDate = new Date(file.uploadDate).toLocaleString(
            "en-IN",
            {
              dateStyle: "medium",
              timeStyle: "short",
            }
          );

          const isDropdownOpen = openDropdownId === file._id;

          return (
            <motion.div
              key={file._id}
              className="flex justify-between bg-gray-100 dark:bg-neutral-700 py-2 px-4 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 relative"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center gap-3 mb-2">
                {isImage ? (
                  <img
                    src={fileURL(file.filename)}
                    alt={file.originalname}
                    className="w-16 h-16 object-cover rounded cursor-pointer"
                    onClick={() => handleViewFile(file)}
                  />
                ) : isPDF ? (
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/337/337946.png"
                    alt="PDF"
                    className="w-14 h-14 object-contain cursor-pointer"
                    onClick={() => handleViewFile(file)}
                  />
                ) : (
                  <IconFile className="text-gray-600 dark:text-gray-300 w-10 h-10" />
                )}
                <div className="flex-1">
                  <p className="font-medium text-xs md:text-sm text-gray-800 dark:text-gray-200 truncate p-[1px]">
                    {trimFilename(file.originalname)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 p-[1px]">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                  <p className="flex gap-1 text-xs text-gray-400 dark:text-gray-500 italic p-[1px]">
                    <IconCalendar size={17} /> {formattedDate}
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex justify-end items-center space-x-4 mt-2 relative">
                <button
                  title={isFavorited ? "Unfavorite" : "Favorite"}
                  onClick={() => handleFavorite(file)}
                >
                  {isFavorited ? (
                    <IconStar
                      size={20}
                      fill="#6F1AB6"
                      className="text-[#6F1AB6]"
                    />
                  ) : (
                    <IconStar size={20} />
                  )}
                </button>
                <button
                  title="Collaborate"
                  onClick={() => {
                    setSelectedFile(file);
                    setIsShareModalOpen(true);
                    setOpenDropdownId(null);
                  }}
                >
                  <IconUserPlus size={20} />
                </button>

                <div
                  className="relative"
                  ref={isDropdownOpen ? dropdownRef : null}
                >
                  <button
                    onClick={() =>
                      setOpenDropdownId(isDropdownOpen ? null : file._id)
                    }
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="true"
                    aria-label="Options"
                  >
                    <IconDotsVertical className="w-5 h-5 cursor-pointer" />
                  </button>

                  {isDropdownOpen && (
                    <div className="flex flex-col absolute right-0 bottom-full mb-1 bg-white dark:bg-neutral-800 rounded-md shadow-lg z-50 w-40 text-sm">
                      <button
                        onClick={() => {
                          handleRename(file._id, file.originalname);
                          setOpenDropdownId(null);
                        }}
                        className="flex gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700"
                      >
                        <IconEdit size={20} /> Rename
                      </button>
                      <button
                        onClick={() => {
                          handleDelete(file._id);
                          setOpenDropdownId(null);
                        }}
                        className="flex gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700"
                      >
                        <IconTrash size={20} /> Delete
                      </button>
                      <button
                        onClick={() => {
                          handleDownload(file._id, file.originalname);
                          setOpenDropdownId(null);
                        }}
                        className="flex gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700"
                      >
                        <IconDownload size={20} /> Download
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      <ShareFileModal
        file={selectedFile}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />

      {/* File View Modal */}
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
              {selectedFile.mimetype === "application/pdf" ? (
                <>
                  <div className="hidden sm:block h-full">
                    <iframe
                      src={fileURL(selectedFile.filename)}
                      title="PDF Viewer"
                      className="w-full h-full rounded-md"
                    />
                  </div>
                  <div className="sm:hidden flex flex-col items-center justify-center h-full">
                    <p className="text-gray-700 text-center mb-4">
                      PDF preview is not supported on small screens.
                    </p>
                    <a
                      href={fileURL(selectedFile.filename)}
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
                  src={fileURL(selectedFile.filename)}
                  alt={selectedFile.originalname}
                  className="w-full h-full object-contain rounded-md"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileGrid;
