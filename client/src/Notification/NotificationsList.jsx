import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { IconX, IconCheck } from "@tabler/icons-react";

const NotificationsList = ({ isNotifOpen, setIsNotifOpen }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!isNotifOpen) return;
    const fetchRequests = async () => {
      try {
        const response = await axios.get("/api/sharelink/access-request", {
          withCredentials: true,
        });
        setRequests(response.data);
      } catch (error) {
        console.error("Error fetching access requests:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [isNotifOpen]);

  const handleApprove = async (id, email) => {
    try {
      await axios.put(
        `/api/sharelink/${id}/approve`,
        { email },
        { withCredentials: true }
      );

      setRequests((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: "approved" } : r))
      );
    } catch (err) {
      console.error("Approval failed:", err);
    }
  };

  const handleDeny = async (id, email) => {
    try {
      await axios.delete(`/api/sharelink/access-request/${id}?email=${email}`, {
        withCredentials: true,
      });

      setRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error("Deny failed:", err);
    }
  };

  return (
    <AnimatePresence>
      {isNotifOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black z-40"
            onClick={() => setIsNotifOpen(false)}
          />

          {/* Slide-in Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex justify-end p-4 sm:pt-20 sm:pr-8 sm:pb-8 sm:pl-4"
          >
            <div className="w-full sm:w-[22rem] max-w-full h-full sm:h-[calc(100vh-6rem)] bg-white dark:bg-neutral-900 border dark:border-neutral-700 shadow-xl rounded-xl overflow-y-auto">
              {/* Header */}
              <div className="flex justify-between items-center p-4 border-b border-gray-300 dark:border-neutral-700">
                <h2 className="text-lg font-semibold">Notifications</h2>
                <button
                  onClick={() => setIsNotifOpen(false)}
                  className="text-gray-500 hover:text-gray-600"
                >
                  <IconX size={22} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4">
                {!userId ? (
                  <p>Please login to view notifications.</p>
                ) : loading ? (
                  <p>Loading...</p>
                ) : requests.length === 0 ? (
                  <p>No pending requests.</p>
                ) : (
                  <ul className="space-y-3">
                    {requests.map((req) => (
                      <li
                        key={req._id}
                        className="border dark:border-neutral-700 p-3 rounded-lg shadow-sm"
                      >
                        <div className="font-medium text-[#6F1AB6] break-words">
                          {req.fileName || "Unknown"}
                        </div>
                        <div className="text-sm text-neutral-400">
                          Req. by: {req.requestedByEmails}
                        </div>
                        {req.status?.toLowerCase() === "pending" && (
                          <div className="flex gap-2 pt-2">
                            <button
                              className="p-2 bg-green-600 text-white rounded hover:bg-green-700"
                              onClick={() =>
                                handleApprove(req._id, req.requestedByEmails)
                              }
                              aria-label="Approve"
                            >
                              <IconCheck size={16} />
                            </button>
                            <button
                              className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
                              onClick={() =>
                                handleDeny(req._id, req.requestedByEmails)
                              }
                              aria-label="Deny"
                            >
                              <IconX size={16} />
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationsList;
