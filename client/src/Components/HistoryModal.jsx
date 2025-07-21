import { IconTrash, IconX } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Dialog } from "@headlessui/react";

const HistoryModal = ({ isOpen, onClose, onSelectHistory }) => {
  const [history, setHistory] = useState([]);

  const fetchHistory = () => {
    axios
      .get("http://localhost:6005/api/answers/history", {
        withCredentials: true,
      })
      .then((res) => setHistory(res.data))
      .catch((err) => console.error("Failed to fetch history", err));
  };

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
    }
  }, [isOpen]);

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this history?")) {
      axios
        .delete(`http://localhost:6005/api/answers/history/${id}`, {
          withCredentials: true,
        })
        .then(() => {
          toast.success("History deleted");
          fetchHistory();
        })
        .catch(() => toast.error("Failed to delete history"));
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        className="fixed inset-0 bg-black bg-opacity-50"
        aria-hidden="true"
      />
      <Dialog.Panel className="bg-white dark:bg-neutral-900 p-6 rounded-lg shadow-lg z-10 w-full max-w-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Generated Answer History
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500"
          >
            <IconX />
          </button>
        </div>

        {history.length === 0 ? (
          <p className="text-center text-gray-500">No history available.</p>
        ) : (
          <ul className="space-y-3 max-h-80 overflow-y-auto">
            {history.map((item) => (
              <li
                key={item._id}
                className="p-3 rounded bg-gray-200 dark:bg-neutral-800 flex justify-between items-center hover:bg-gray-300 dark:hover:bg-neutral-700 cursor-pointer"
              >
                <div
                  onClick={() => onSelectHistory(item)}
                  className="flex-1 cursor-pointer"
                >
                  <p className="font-medium">
                    {item.filename || "[Unnamed File]"}
                  </p>

                  <p className="text-xs text-gray-600">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="text-gray-500 hover:text-red-600 ml-2"
                  title="Delete"
                >
                  <IconTrash size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Dialog.Panel>
    </Dialog>
  );
};

export default HistoryModal;
