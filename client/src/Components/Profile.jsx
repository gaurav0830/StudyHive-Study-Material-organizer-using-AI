import { FiLogOut, FiEdit, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import React, { useState, useEffect } from "react";
import axios from "axios";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    displayName: "",
    email: "",
    role: "",
  });

  useEffect(() => {
    const getUser = async () => {
      try {
        const response = await axios.get("http://localhost:6005/login/success", {
          withCredentials: true,
        });
        setUserData(response.data.user);
        setEditData({
          displayName: response.data.user.displayName || "",
          email: response.data.user.email || "",
          role: response.data.user.role || "User",
        });
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, []);

  // Handle logout
  const logout = () => {
    window.open("http://localhost:6005/logout", "_self");
  };

  // Handle input change in modal
  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  // Handle profile update
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put("http://localhost:6005/update-profile", editData, {
        withCredentials: true,
      });
      setUserData(editData); // Update UI with new values
      setIsModalOpen(false); // Close modal
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex justify-center items-center min-h-screen bg-gray-100 dark:bg-zinc-950 p-4">
        <div className="w-full max-w-md p-6 shadow-lg rounded-lg bg-white dark:bg-gray-800">
          {/* Loading State */}
          {loading ? (
            <div className="text-center text-gray-700 dark:text-gray-300">Loading...</div>
          ) : (
            <>
              {/* Profile Picture & Name */}
              <div className="flex flex-col items-center">
                <img
                  src={userData?.image || "https://via.placeholder.com/100"}
                  alt="User Avatar"
                  className="w-24 h-24 rounded-full border-4 border-black dark:border-white"
                />
                <h2 className="mt-3 text-xl font-semibold text-gray-900 dark:text-white">
                  {userData?.displayName || "Guest User"}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  {userData?.email || "example@example.com"}
                </p>
              </div>

              <hr className="my-4 border-gray-300 dark:border-gray-700" />

              {/* Profile Info */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-700 font-bold dark:text-gray-300">Username:</span>
                  <span className="font-medium text-orange-500 capitalize">
                    {userData?.displayName || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Role:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {userData?.role || "User"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Joined:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : "Unknown"}
                  </span>
                </div>
              </div>

              <hr className="my-4 border-gray-300 dark:border-gray-700" />

              {/* Actions */}
              <div className="flex justify-between mt-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center space-x-2 px-4 py-2 text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <FiEdit className="w-5 h-5" />
                  <span>Edit Profile</span>
                </button>

                <button
                  onClick={logout}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 dark:text-red-400 hover:underline"
                >
                  <FiLogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Profile</h2>
              <button onClick={() => setIsModalOpen(false)}>
                <FiX className="text-gray-600 dark:text-gray-300 w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="mt-4">
              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300">Name</label>
                <input
                  type="text"
                  name="displayName"
                  value={editData.displayName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                  disabled
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300">Role</label>
                <input
                  type="text"
                  name="role"
                  value={editData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                  disabled
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-300 rounded-md">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Profile;
