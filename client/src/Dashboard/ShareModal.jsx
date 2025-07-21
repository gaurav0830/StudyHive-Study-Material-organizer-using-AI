import React, { useState, useEffect } from "react";
import { IconX, IconCopy } from "@tabler/icons-react";

const ShareModal = ({ isOpen, onClose, fileId, selectedFile, shareLink }) => {
  const [searchEmail, setSearchEmail] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    const fetchFilteredUsers = async () => {
      if (!searchEmail) {
        setFilteredUsers([]);
        return;
      }

      try {
        const response = await fetch(
          `/api/shareFile?email=${encodeURIComponent(searchEmail)}`
        );
        const data = await response.json();

        console.log("💡 Response data from /api/shareFile:", data);
        console.log("✅ Is data.users an array?", Array.isArray(data.users));

        if (response.ok && Array.isArray(data.users)) {
          setFilteredUsers(data.users);
        } else {
          console.warn("⚠️ data.users is not a valid array");
          setFilteredUsers([]);
        }
      } catch (err) {
        console.error("❌ Fetch error:", err);
        setFilteredUsers([]);
      }
    };

    fetchFilteredUsers();
  }, [searchEmail]);

  const handleCollaborate = async (email) => {
    try {
      const res = await fetch(`/api/shareFile/${file._id}/add-collaborator`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        throw new Error("Failed to add collaborator");
      }

      // Update the local file state so the UI reflects changes
      setFileState((prev) => ({
        ...prev,
        sharedWith: [...(prev.sharedWith || []), email],
      }));

      toast.success(`File shared with ${email}`);

      // Clear search and results
      setSearchEmail("");
      setFilteredUsers([]);
    } catch (error) {
      toast.error(error.message || "Error sharing file");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 font-scustoms bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white dark:bg-neutral-800 p-6 rounded-lg w-full max-w-md shadow-xl relative">
        <button
          onClick={onClose}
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
              {Array.isArray(filteredUsers) && filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <li
                    key={user._id}
                    onClick={() => handleCollaborate(user.email)}
                    className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-neutral-700 cursor-pointer"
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
              ) : (
                <p className="text-[#6F1AB6] dark:text-gray-500 px-4 py-2">
                  No Email found.
                </p>
              )}
            </ul>
          )}
        </div>

        <div className="mb-4">
          <label className="text-lg text-gray-700 dark:text-gray-500 mb-1 block">
            People with Access
          </label>
          <ul className="text-sm text-gray-600 dark:text-gray-300 list-disc ml-5">
            {Array.isArray(selectedFile?.sharedWith) &&
            selectedFile.sharedWith.length > 0 ? (
              selectedFile.sharedWith.map((email, index) => (
                <li key={index}>{email}</li>
              ))
            ) : (
              <li>No one yet</li>
            )}
          </ul>
        </div>

        <div className="flex justify-between gap-2 mt-6">
          <button
            onClick={() => {
              navigator.clipboard.writeText(shareLink);
              alert("Link copied to clipboard!");
            }}
            className="px-4 py-3 text-sm border-2 border-[#6F1AB6] hover:bg-[#6F1AB6] hover:text-white text-[#6F1AB6] rounded-2xl"
          >
            <IconCopy size={16} className="inline mr-1" />
            Copy
          </button>

          <button
            onClick={onClose}
            className="px-4 py-3 text-sm bg-[#6F1AB6] hover:bg-[#9439de] text-white rounded-2xl"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
