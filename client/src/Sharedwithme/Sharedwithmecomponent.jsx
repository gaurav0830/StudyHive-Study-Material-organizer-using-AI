import { useEffect, useRef, useState } from "react";
import {
  IconCalendar,
  IconDownload,
  IconDotsVertical,
  IconEdit,
  IconFile,
  IconStar,
  IconTrash,
  IconUserPlus,
  IconX,
} from "@tabler/icons-react";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import ShareFileModal from "../Components/ShareFileModal";
import LoaderOverlay from "../Components/LoaderOverlay";
import {
  isToday,
  isYesterday,
  isThisWeek,
  isThisMonth,
  differenceInCalendarWeeks,
  parseISO,
} from "date-fns";

const groupFilesByDate = (files) => {
  const grouped = {
    Today: [],
    Yesterday: [],
    "Earlier this week": [],
    "Last week": [],
    "Last month": [],
    Older: [],
  };

  files.forEach((file) => {
    const sharedDate = new Date(file.sharedAt || file.uploadDate);
    const now = new Date();

    if (isToday(sharedDate)) {
      grouped["Today"].push(file);
    } else if (isYesterday(sharedDate)) {
      grouped["Yesterday"].push(file);
    } else if (isThisWeek(sharedDate, { weekStartsOn: 1 })) {
      grouped["Earlier this week"].push(file);
    } else if (
      differenceInCalendarWeeks(now, sharedDate, { weekStartsOn: 1 }) === 1
    ) {
      grouped["Last week"].push(file);
    } else if (
      isThisMonth(sharedDate, { weekStartsOn: 1 }) &&
      sharedDate.getMonth() === now.getMonth() - 1
    ) {
      grouped["Last month"].push(file);
    } else {
      grouped["Older"].push(file);
    }
  });

  return grouped;
};

const Sharedwithmecomponent = ({
  favorites,
}) => {
  const [sharedFiles, setSharedFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const dropdownRef = useRef(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fileURL = (filename) =>
    `http://localhost:6005/api/file/uploads/${encodeURIComponent(filename)}`;

  useEffect(() => {
    const fetchSharedFiles = async () => {
      try {
        const res = await fetch(
          "http://localhost:6005/api/shareFile/shared-with-me",
          {
            credentials: "include",
          }
        );
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.message || "Failed to fetch shared files");
        setSharedFiles(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        toast.error("Error loading shared files");
      }
    };

    fetchSharedFiles();
  }, []);

  const handleViewFile = (file) => {
    setSelectedFile(file);
    setIsModalOpen(true);
    setModalLoading(true);
  };

  const handleCloseModal = () => {
    setSelectedFile(null);
    setIsModalOpen(false);
  };

  const trimFilename = (name) =>
    name.length > 25 ? name.slice(0, 22) + "..." : name;

  return (
    <div>
      <h1 className="font-scustoms text-3xl mb-4 text-[#6F1AB6]">Shared with me</h1>
      <div className="hidden md:grid grid-cols-3 gap-2 text-sm text-gray-600 dark:text-gray-400 font-semibold px-4 border-b dark:border-neutral-500 py-3">
        <span>Name</span>
        <span className="text-center">Shared by</span>
        <span className="text-center">Share date</span>
      </div>

      {sharedFiles.length === 0 ? (
        <p className="text-gray-500 text-center py-5">No files have been shared with you.</p>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupFilesByDate(sharedFiles)).map(
            ([section, files]) =>
              files.length > 0 ? (
                <div key={section}>
                  <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 mt-4">
                    {section}
                  </h2>

                  {files
                    .sort((a, b) => new Date(b.sharedAt) - new Date(a.sharedAt))
                    .map((file) => {
                      const isImage = /\.(png|jpe?g|gif|bmp|webp)$/i.test(
                        file.originalname
                      );
                      const isPDF = /\.pdf$/i.test(file.originalname);
                      const isFavorited = favorites?.some(
                        (fav) => fav.fileId?.toString() === file._id?.toString()
                      );
                      const formattedDate = new Date(
                        file.sharedAt || file.uploadDate
                      ).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      });

                      return (
                        <motion.div
                          key={file._id}
                          className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center bg-gray-200 dark:bg-neutral-700 py-3 px-4 rounded-xl shadow-md border border-gray-800 hover:shadow-lg transition-shadow duration-300"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div>
                            <div className="flex items-center gap-3">
                              {isImage ? (
                                <img
                                  src={fileURL(file.filename)}
                                  alt={file.originalname}
                                  className="w-14 h-14 object-cover rounded cursor-pointer"
                                  onClick={() => handleViewFile(file)}
                                />
                              ) : isPDF ? (
                                <img
                                  src="https://cdn-icons-png.flaticon.com/512/337/337946.png"
                                  alt="PDF"
                                  className="w-12 h-12 object-contain cursor-pointer"
                                  onClick={() => handleViewFile(file)}
                                />
                              ) : (
                                <IconFile className="text-gray-600 dark:text-gray-300 w-10 h-10" />
                              )}
                              <div className="flex flex-col">
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                                  {trimFilename(file.originalname)}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {(file.size / 1024).toFixed(2)} KB
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="text-sm text-gray-700 dark:text-gray-300 md:text-center">
                            {file.sharedBy || "Unknown"}
                          </div>

                          <div className="flex items-center justify-between md:justify-center gap-4 mt-2 md:mt-0 relative">
                            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                              <IconCalendar size={16} />
                              {formattedDate}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                </div>
              ) : null
          )}
        </div>
      )}

      <ShareFileModal
        file={selectedFile}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />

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
              {modalLoading && <LoaderOverlay />}
              {selectedFile.mimetype === "application/pdf" ? (
                <iframe
                  src={fileURL(selectedFile.filename)}
                  allow="fullscreen"
                  title="PDF Viewer"
                  className="w-full h-full rounded-md"
                  onLoad={() => setModalLoading(false)}
                />
              ) : (
                <img
                  src={fileURL(selectedFile.filename)}
                  alt={selectedFile.originalname}
                  className="w-full h-full object-contain rounded-md"
                  onLoad={() => setModalLoading(false)}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sharedwithmecomponent;
