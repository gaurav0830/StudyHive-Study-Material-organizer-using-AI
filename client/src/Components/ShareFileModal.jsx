import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  IconCopy,
  IconShare,
  IconX,
  IconChevronRight,
} from "@tabler/icons-react";

const ShareFileModal = ({ file, isOpen, onClose }) => {
  // Local state to keep the file updated when sharing changes
  const [fileState, setFileState] = useState(file);

  const [searchEmail, setSearchEmail] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isSecondModalOpen, setIsSecondModalOpen] = useState(false);

  // Update fileState when the file prop changes
  useEffect(() => {
    setFileState(file);
  }, [file]);

  // Fetch users matching the email search query
  useEffect(() => {
    if (!fileState) return;

    const fetchUsers = async () => {
      try {
        const res = await fetch(`/api/shareFile?email=${searchEmail}`);
        const data = await res.json();

        setFilteredUsers(Array.isArray(data.users) ? data.users : []);
      } catch (error) {
        toast.error("Error fetching users");
        setFilteredUsers([]);
      }
    };

    if (searchEmail) fetchUsers();
    else setFilteredUsers([]);
  }, [searchEmail, fileState]);

  // Add collaborator and update UI + notify
  const handleCollaborate = async (email) => {
    try {
      const fileId = fileState._id; // define fileId here

      const res = await fetch(
        `http://localhost:6005/api/shareFile/${fileId}/add-collaborator`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to add collaborator");
      }

      // Update local fileState with new sharedWith email
      setFileState((prev) => ({
        ...prev,
        sharedWith: [...(prev.sharedWith || []), email],
      }));

      toast.success(`File shared with ${email}`);

      // Clear search input and results
      setSearchEmail("");
      setFilteredUsers([]);
    } catch (error) {
      toast.error(error.message || "Error sharing file");
    }
  };

  // Copy public view link to clipboard
  const handleCopyLink = async (fileId) => {
    try {
      await fetch(`http://localhost:6005/api/sharelink/${fileId}/make-public`, {
        method: "POST",
        credentials: "include",
      });

      const publicLink = `http://localhost:5174/view/${fileId}`;
      await navigator.clipboard.writeText(publicLink);
      toast.success("View link copied to clipboard!");
    } catch (error) {
      toast.error("Failed to generate view link.");
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-neutral-800 p-6 rounded-lg w-full max-w-md shadow-lg relative">
            <button
              onClick={onClose}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              <IconX size={24} />
            </button>

            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              Share File
            </h2>

            <div className="flex flex-col gap-1">
              <button
                className="px-4 py-2 w-full text-left bg-gray-200 hover:bg-gray-300 text-sm rounded dark:bg-neutral-700 dark:hover:bg-neutral-500"
                onClick={() => setIsSecondModalOpen(true)}
              >
                <span className="flex justify-between">
                  <span className="flex gap-2">
                    <IconShare size={20} />
                    Share
                  </span>
                  <IconChevronRight size={20} />
                </span>
              </button>

              <button
                onClick={() => handleCopyLink(fileState._id)}
                className="px-4 py-2 w-full mt-2 text-left bg-gray-200 hover:bg-gray-300 text-sm rounded dark:bg-neutral-700 dark:hover:bg-neutral-500"
              >
                <span className="flex gap-2">
                  <IconCopy size={20} />
                  Copy Link
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isSecondModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-neutral-800 p-6 rounded-lg w-full max-w-md shadow-xl relative">
            <button
              onClick={() => setIsSecondModalOpen(false)}
              className="absolute top-4 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-300 p-2"
            >
              <IconX size={24} />
            </button>

            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              Share File
            </h2>

            <div className="relative gap-2 mb-4">
              <input
                type="text"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Type email to share"
                className="w-full p-2 border-2 border-[#6F1AB6] rounded dark:bg-neutral-800 dark:text-white"
              />

              {searchEmail && (
                <ul className="absolute mt-2 bg-white dark:bg-neutral-800 w-full border dark:border-neutral-600 rounded shadow max-h-40 overflow-y-auto z-10 text-sm">
                  {filteredUsers.length === 0 ? (
                    <p className="text-[#6F1AB6] dark:text-gray-500 px-4 py-2">
                      No Email found.
                    </p>
                  ) : (
                    filteredUsers.map((user) => (
                      <li
                        key={user._id}
                        onClick={() => handleCollaborate(user.email)}
                        className="flex px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 cursor-pointer"
                      >
                        <img
                          src={user?.image || "/images/gamer.png"}
                          alt="user"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/images/gamer.png";
                          }}
                          className="w-5 h-5 rounded-full mx-2"
                        />
                        {user.email}
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>

            <div className="mb-4">
              <label className="text-lg text-gray-700 dark:text-gray-500 mb-1 block">
                People with Access
              </label>
              <ul className="text-sm text-gray-600 dark:text-gray-300 list-disc ml-5 max-h-32 overflow-y-auto">
                {Array.isArray(fileState?.sharedWith) &&
                fileState.sharedWith.length > 0 ? (
                  fileState.sharedWith.map((email, index) => (
                    <li key={index}>{email}</li>
                  ))
                ) : (
                  <li>No one yet</li>
                )}
              </ul>
            </div>

            <div className="flex justify-between gap-2 mb-3 mt-6">
              <button
                onClick={() => handleCopyLink(fileState._id)}
                className="px-4 py-3 text-sm border-2 border-[#6F1AB6] hover:bg-[#6F1AB6] hover:text-white text-[#6F1AB6] rounded-2xl"
              >
                <IconCopy size={16} className="inline mr-1" />
                Copy
              </button>

              <button
                onClick={() => setIsSecondModalOpen(false)}
                className="px-4 py-3 text-sm bg-[#6F1AB6] hover:bg-[#9439de] text-white rounded-2xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ShareFileModal;
