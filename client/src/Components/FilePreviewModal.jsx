import React, { useState, useEffect } from "react";
import { Dialog } from "@headlessui/react";
import { IconX } from "@tabler/icons-react";
import LoaderOverlay from "../Components/LoaderOverlay"; // Ensure this path is correct

const FilePreviewModal = ({ isOpen, onClose, file }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (file) {
      setIsLoading(true);
    }
  }, [file]);

  if (!file) return null;

  const fileUrl = `http://localhost:6005/api/file/uploads/${encodeURIComponent(file.filename)}`;
  const fileType = file.contentType || "";

  const isImage = fileType.startsWith("image/");
  const isPDF = fileType === "application/pdf";

  return (
    <Dialog open={isOpen} onClose={onClose} className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Background Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-60" aria-hidden="true" />

      {/* Modal Content */}
      <Dialog.Panel className="relative w-full max-w-3xl p-4 bg-white rounded-lg shadow-lg z-10 dark:bg-neutral-900">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            {file.originalname}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500">
            <IconX />
          </button>
        </div>

        {/* Loader Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 dark:bg-neutral-900/70 transition-opacity duration-300">
            <LoaderOverlay />
          </div>
        )}

        {/* File Preview Content */}
        <div className="w-full h-[70vh] overflow-hidden rounded border bg-neutral-100 dark:bg-neutral-800 relative">
          {isImage ? (
            <img
              src={fileUrl}
              alt={file.originalname}
              className="w-full h-full object-contain"
              onLoad={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
            />
          ) : isPDF ? (
            <iframe
              src={fileUrl}
              title={file.originalname}
              className="w-full h-full border-none"
              onLoad={() => setIsLoading(false)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-600 dark:text-gray-300">
              <p className="mb-4">Preview not available for this file type.</p>
              <a
                href={fileUrl}
                download
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition"
              >
                Download File
              </a>
            </div>
          )}
        </div>
      </Dialog.Panel>
    </Dialog>
  );
};

export default FilePreviewModal;
