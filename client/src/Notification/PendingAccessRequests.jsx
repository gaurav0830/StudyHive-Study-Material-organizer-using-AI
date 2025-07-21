import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const PendingAccessRequests = () => {
  const { fileId } = useParams();
  const [requests, setRequests] = useState([]);
  const [ownerId, setOwnerId] = useState(null);

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!fileId || !userId) {
      console.warn("❗ useEffect early exit: missing fileId or userId");
      return;
    }

    const fetchFileOwner = async () => {
      try {
        const res = await axios.get(`/api/file/${fileId}`, {
          withCredentials: true,
        });

        const ownerIdFromBackend = res.data.owner ? res.data.owner.toString().trim() : null;
        const userIdFromStorage = userId ? userId.toString().trim() : null;

        setOwnerId(ownerIdFromBackend);

        console.log("Owner ID from backend:", ownerIdFromBackend);
        console.log("User ID from localStorage:", userIdFromStorage);
        console.log("IDs match:", ownerIdFromBackend === userIdFromStorage);

        if (ownerIdFromBackend === userIdFromStorage) {
          fetchPendingRequests();
        } else {
          toast.error("You are not authorized to view access requests for this file.");
        }
      } catch (error) {
        console.error("❌ Error fetching file:", error);
        toast.error("Could not fetch file info.");
      }
    };

    const fetchPendingRequests = async () => {
      try {
        const res = await axios.get(`/api/sharelink/access-request`, {
          withCredentials: true,
        });
        const filtered = res.data.filter((r) => r.file && r.file.toString() === fileId);
        setRequests(filtered);
      } catch (error) {
        console.error("❌ Error fetching access requests:", error);
        toast.error("Could not fetch access requests.");
      }
    };

    fetchFileOwner();
  }, [fileId, userId]);

  async function handleDecision(requestId, decision) {
    const confirm = window.confirm(`Are you sure you want to ${decision} this request?`);
    if (!confirm) return;

    try {
      await axios.patch(
        `/api/sharelink/access-request/${requestId}`,
        { status: decision },
        { withCredentials: true }
      );
      toast.success(`Request ${decision}`);
      setRequests((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      console.error(`❌ Failed to ${decision} request:`, err);
      toast.error(`Failed to ${decision} request`);
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Pending Access Requests</h2>

      {!ownerId && <p>Verifying ownership...</p>}

      {ownerId && ownerId !== userId && (
        <p className="text-red-500">You are not the owner of this file.</p>
      )}

      {ownerId && ownerId === userId && requests.length === 0 && (
        <p className="text-gray-500">No pending requests for this file.</p>
      )}

      {ownerId && ownerId === userId && requests.length > 0 && (
        <ul className="space-y-4">
          {requests.map((req) => (
            <li key={req._id} className="p-4 border rounded shadow-sm">
              <p><strong>Email:</strong> {req.requesterEmail}</p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`font-semibold ${
                    req.status === "approved"
                      ? "text-green-500"
                      : req.status === "denied"
                      ? "text-red-500"
                      : "text-yellow-500"
                  }`}
                >
                  {req.status}
                </span>
              </p>
              <div className="mt-2 space-x-2">
                <button
                  onClick={() => handleDecision(req._id, "approved")}
                  className="px-3 py-1 bg-green-500 text-white rounded"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleDecision(req._id, "denied")}
                  className="px-3 py-1 bg-red-500 text-white rounded"
                >
                  Deny
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PendingAccessRequests;
