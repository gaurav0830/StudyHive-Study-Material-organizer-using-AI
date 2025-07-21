import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

export default function AdminSettings() {
  const [formData, setFormData] = useState({
    siteTitle: "",
    logo: null,
    maintenanceMode: false,
    darkMode: true, // Default to true
  });
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch current settings
  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        if (res.data) {
          setFormData((prev) => ({
            ...prev,
            siteTitle: res.data.siteTitle || "",
            maintenanceMode: res.data.maintenanceMode ?? false,
            darkMode: res.data.darkMode ?? true,
          }));
          setPreview(res.data.logo);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch settings:", err);
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("siteTitle", formData.siteTitle);
    data.append("maintenanceMode", formData.maintenanceMode);
    data.append("darkMode", formData.darkMode);
    if (formData.logo) {
      data.append("logo", formData.logo);
    }

    try {
      setLoading(true);
      await axios.post("http://localhost:6005/api/settings", data, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Settings updated successfully!");
    } catch (err) {
      console.error("Error updating settings:", err);
      toast.error("Update failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 px-12 max-w-10xl mx-auto  mt-24 bg-white shadow rounded">
      <h2 className="text-2xl font-scustoms text-[#6F1AB6] mb-4">
        System Settings
      </h2>

      {/* Optional: Maintenance Mode Alert */}
      {formData.maintenanceMode && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3 rounded mb-4">
          Maintenance Mode is <strong>ON</strong>. Regular users will be
          blocked.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Site Title */}
        <div>
          <label className="block font-scustoms mb-1 text-sm text-gray-700">
            Site Title
          </label>
          <input
            type="text"
            value={formData.siteTitle}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, siteTitle: e.target.value }))
            }
            className="w-full p-2 border-2 border-purple-700 font-semibold rounded placeholder:text-purple-700 text-purple-700 "
            placeholder="Enter site title"
            required
          />
        </div>

        {/* Site Logo */}
        <div>
          <label className="block font-scustoms mb-2 text-sm text-gray-700">
            Site Logo
          </label>

          <div
            className="relative border-2 border-dashed border-purple-700 bg-gray-200 rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-purple-500 transition"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file && file.type.startsWith("image/")) {
                setFormData((prev) => ({ ...prev, logo: file }));
                setPreview(URL.createObjectURL(file));
              }
            }}
            onClick={() => document.getElementById("logoInput").click()}
          >
            {preview ? (
              <img
                src={
                  formData.logo ? preview : `http://localhost:6005${preview}`
                }
                alt="Site Logo"
                className="h-24 w-24 object-cover rounded-full shadow border border-gray-300"
              />
            ) : (
              <>
                <svg
                  className="w-10 h-10 text-gray-400 mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16V4a1 1 0 011-1h8a1 1 0 011 1v12m4 4H3"
                  />
                </svg>
                <p className="text-sm text-gray-500">
                  Drag & drop image here or{" "}
                  <span className="text-purple-600 font-semibold">
                    click to upload
                  </span>
                </p>
                <p className="text-xs text-gray-400">
                  Only image files allowed
                </p>
              </>
            )}
            <input
              id="logoInput"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file && file.type.startsWith("image/")) {
                  setFormData((prev) => ({ ...prev, logo: file }));
                  setPreview(URL.createObjectURL(file));
                }
              }}
            />
          </div>
        </div>

        {/* Maintenance Mode */}
        <div className="flex items-center justify-between py-6">
          <label
            htmlFor="maintenanceMode"
            className="text-md font-bold text-gray-700"
          >
            Enable Maintenance Mode (for users)
          </label>
          <button
            type="button"
            id="maintenanceMode"
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                maintenanceMode: !prev.maintenanceMode,
              }))
            }
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${
              formData.maintenanceMode ? "bg-[#6F1AB6]" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                formData.maintenanceMode ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between pb-6">
          <label
            htmlFor="darkMode"
            className="text-md font-bold text-gray-700"
          >
            Allow Dark Mode for Users
          </label>
          <button
            type="button"
            id="darkMode"
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                darkMode: !prev.darkMode,
              }))
            }
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${
              formData.darkMode ? "bg-[#6F1AB6]" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                formData.darkMode ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-[#6F1AB6] text-white px-6 py-2 rounded hover:bg-purple-800 transition"
          >
            {loading ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
