import React, { useEffect, useState } from "react";
import axios from "axios";
import { IconTrash, IconEdit, IconPlus } from "@tabler/icons-react";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    role: "User",
    password: "",
  });
  const [isAddMode, setIsAddMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  const fetchUsers = () => {
    axios
      .get("http://localhost:6005/users", { withCredentials: true })
      .then((res) => setUsers(res.data.users))
      .catch(console.error);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      await axios.delete(`http://localhost:6005/api/users/${userId}`, {
        withCredentials: true,
      });
      fetchUsers();
    }
  };

  const handleEditClick = (user) => {
    setEditUser(user);
    setFormData({
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      password: "",
    });
    setIsAddMode(false);
    setShowModal(true);
  };

  const handleAddClick = () => {
    setEditUser(null);
    setFormData({
      displayName: "",
      email: "",
      role: "User",
      password: "",
    });
    setIsAddMode(true);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isAddMode) {
        await axios.post(
          "http://localhost:6005/api/register",
          {
            displayName: formData.displayName,
            email: formData.email,
            password: formData.password,
            role: formData.role,
          },
          { withCredentials: true }
        );
      } else {
        await axios.put(
          `http://localhost:6005/api/users/${editUser._id}`,
          {
            displayName: formData.displayName,
            email: formData.email,
            role: formData.role,
          },
          { withCredentials: true }
        );
      }

      setShowModal(false);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong");
      console.error("Error saving user:", err);
    }
  };

  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(users.length / usersPerPage);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 mt-24">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#6F1AB6]">Manage Users</h1>
          <p className="text-sm text-gray-500">
            View, edit, or remove registered users.
          </p>
        </div>

        <button
          onClick={handleAddClick}
          className="flex items-center gap-2 bg-[#6F1AB6] text-white px-3 py-3 rounded hover:bg-purple-800 transition"
        >
          <IconPlus size={18} />
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow border border-gray-200">
        <table className="min-w-full border-collapse text-sm text-left">
          <thead className="bg-[#6F1AB6] text-white text-[15px] text-center">
            <tr>
              <th className="px-5 py-4 border border-[#6F1AB6] font-medium">
                Name
              </th>
              <th className="px-5 py-4 border border-[#6F1AB6] font-medium hidden md:table-cell">
                Email
              </th>
              <th className="px-5 py-4 border border-[#6F1AB6] font-medium">
                Role
              </th>
              <th className="px-5 py-4 border border-[#6F1AB6] font-medium hidden sm:table-cell">
                Status
              </th>
              <th className="px-5 py-4 border border-[#6F1AB6] font-medium text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="bg-white">
            {currentUsers.map((user, idx) => (
              <tr
                key={user._id}
                className={`transition duration-150 ${
                  idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                } hover:bg-gray-100`}
              >
                <td className="px-5 py-4 border border-gray-200 flex items-center gap-3 font-medium text-gray-800">
                  <img
                    src={
                      user.image || "https://via.placeholder.com/50"
                    }
                    alt="User Avatar"
                    className="w-9 h-9 rounded-full object-cover border border-gray-300"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/images/gamer.png";
                    }}
                  />
                  <span className="truncate max-w-[150px]">
                    {user.displayName || "N/A"}
                  </span>
                </td>

                <td className="px-5 py-4 border border-gray-200 text-gray-700 hidden md:table-cell truncate max-w-[220px] text-center">
                  {user.email}
                </td>

                <td className="px-5 py-4 border border-gray-200 capitalize text-gray-700 text-center">
                  <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-600">
                    {user.role || "User"}
                  </span>
                </td>

                <td className="px-5 py-4 border border-gray-200 hidden sm:table-cell text-center">
                  <span
                    className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                      user.status === false
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-600"
                    }`}
                  >
                    {user.status === false ? "Inactive" : "Active"}
                  </span>
                </td>

                <td className="px-5 py-4 border border-gray-200 text-center">
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => handleEditClick(user)}
                      className="bg-blue-600 hover:bg-blue-800 text-white transition p-2 rounded-lg"
                      title="Edit"
                    >
                      <IconEdit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(user._id)}
                      className="bg-red-600 hover:bg-red-800 text-white transition p-2 rounded-lg"
                      title="Delete"
                    >
                      <IconTrash size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <div className="inline-flex rounded-md shadow-sm overflow-hidden border border-gray-300">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-4 py-2 text-sm font-medium ${
                  currentPage === i + 1
                    ? "bg-[#6F1AB6] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-[#6F1AB6]">
              {isAddMode ? "Add User" : "Edit User"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Name"
                value={formData.displayName}
                onChange={(e) =>
                  setFormData({ ...formData, displayName: e.target.value })
                }
                className="w-full border-2 p-2 rounded-lg placeholder:text-purple-700 text-purple-700 border-purple-700"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full border p-2 rounded-lg placeholder:text-purple-700 text-purple-700 border-purple-700"
                required
              />
              <select
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className="w-full border p-2 rounded-lg placeholder:text-purple-700 text-purple-700 border-purple-700"
              >
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </select>

              {isAddMode && (
                <input
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full border p-2 rounded-lg placeholder:text-purple-700 text-purple-700 border-purple-700"
                  required
                />
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-200 border-2 border-purple-700 text-purple-700 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#6F1AB6] text-white rounded"
                >
                  {isAddMode ? "Add" : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
