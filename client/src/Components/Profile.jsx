import { FiLogOut, FiEdit, FiX } from "react-icons/fi";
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
        const res = await axios.get("http://localhost:6005/login/success", {
          withCredentials: true,
        });
        setUserData(res.data.user);
        setEditData({
          displayName: res.data.user.displayName || "",
          email: res.data.user.email || "",
          role: res.data.user.role || "User",
        });
      } catch (err) {
        console.error("Error fetching user data:", err);
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, []);

  const logout = () => {
    window.open("http://localhost:6005/logout", "_self");
  };

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put("http://localhost:6005/update-profile", editData, {
        withCredentials: true,
      });
      setUserData(editData);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error updating profile:", err.response?.data || err.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="grid grid-cols-12 min-h-screen bg-gray-100 dark:bg-zinc-950">
        {/* Sidebar Label */}
        <div className="col-span-1 flex items-center justify-center bg-white dark:bg-neutral-900 border-r border-gray-200 dark:border-gray-700">
          <h2 className="rotate-[-90deg] text-lg font-bold text-[#6F1AB6] tracking-widest whitespace-nowrap">
            Profile
          </h2>
        </div>

        {/* Main Profile Content */}
        <div className="col-span-11 px-8 py-24 space-y-10">
          {loading ? (
            <div className="flex justify-center items-center space-x-2">
              <div className="w-6 h-6 border-4 border-t-4 border-gray-600 rounded-full animate-spin"></div>
              <span className="text-gray-700 dark:text-gray-300">Loading...</span>
            </div>
          ) : (
            <>
              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <img
                  src={userData?.image || "/images/gamer.png"}
                  alt="User Avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/images/gamer.png";
                  }}
                  className="w-28 h-28 rounded-full border-4 border-black dark:border-white object-cover"
                />
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {userData?.displayName || "Guest User"}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300">{userData?.email}</p>
                </div>
              </div>

              <hr className="border-gray-300 dark:border-gray-700" />

              {/* Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="border-l-8 border-purple-700 pl-3 p-3 bg-gray-200 dark:bg-neutral-900">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Username</p>
                  <p className="text-xl font-semibold text-orange-500 capitalize">
                    {userData?.displayName}
                  </p>
                </div>
                <div className="border-l-8 border-purple-700 pl-3 p-3 bg-gray-200 dark:bg-neutral-900">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Role</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">
                    {userData?.role}
                  </p>
                </div>
                <div className="border-l-8 border-purple-700 pl-3 p-3 bg-gray-200 dark:bg-neutral-900">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Joined</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">
                    {userData?.createdAt
                      ? new Date(userData.createdAt).toLocaleDateString()
                      : "Unknown"}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 text-purple-700 dark:text-purple-700 hover:underline bg-gray-200 dark:bg-neutral-900 border border-purple-700"
                >
                  <FiEdit className="w-5 h-5" /> Edit Profile
                </button>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 dark:text-red-400 hover:underline"
                >
                  <FiLogOut className="w-5 h-5" /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-lg shadow-lg w-96">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-[#6F1AB6]">Edit Profile</h2>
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
                  className="w-full px-3 py-2 border rounded-md dark:bg-neutral-900 dark:text-white"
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
                  className="w-full px-3 py-2 border rounded-md dark:bg-neutral-900 dark:text-white"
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
                  className="w-full px-3 py-2 border rounded-md dark:bg-neutral-900 dark:text-white"
                  disabled
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#6F1AB6] text-[#6F1AB6] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#6F1AB6] text-white rounded-md"
                >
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
