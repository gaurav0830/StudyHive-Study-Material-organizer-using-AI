import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../Components/Navbar";
import toast, { Toaster } from "react-hot-toast";

export default function Settings() {
  const [darkMode, setDarkMode] = useState(false);
  const [darkModeAllowed, setDarkModeAllowed] = useState(true);
  const [email, setEmail] = useState("");
  const [inputEmail, setInputEmail] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [userData, setUserData] = useState({});

  useEffect(() => {
    axios
      .get("http://localhost:6005/login/success", { withCredentials: true })
      .then((res) => setUserData(res.data.user))
      .catch((err) => console.error("Error fetching user:", err));
  }, []);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        const adminAllowsDark = res.data.darkMode !== false;
        setDarkModeAllowed(adminAllowsDark);

        const userPref = localStorage.getItem("theme");
        const applyDark = adminAllowsDark && (userPref === "dark" || userPref === null);
        setDarkMode(applyDark);

        if (applyDark) {
          document.documentElement.classList.add("dark");
          localStorage.setItem("theme", "dark");
        } else {
          document.documentElement.classList.remove("dark");
          localStorage.setItem("theme", "light");
        }
      })
      .catch((err) => console.error("Failed to fetch settings:", err));
  }, []);

  useEffect(() => {
    async function fetchUserEmail() {
      try {
        const res = await fetch("http://localhost:6005/user-info", {
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) {
          setEmail(data.email);
          const [name, domain] = data.email.split("@");
          setMaskedEmail(`${name.slice(0, 2)}***@${domain}`);
        }
      } catch (err) {
        console.error("Failed to get user email:", err);
      }
    }
    fetchUserEmail();
  }, []);

  const toggleDarkMode = () => {
    if (!darkModeAllowed) return;
    const updated = !darkMode;
    setDarkMode(updated);
    localStorage.setItem("theme", updated ? "dark" : "light");

    if (updated) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleDeleteAccount = async () => {
    if (inputEmail !== email) {
      toast.error("Email does not match.");
      return;
    }

    toast((t) => (
      <div className="bg-white dark:bg-neutral-900 border-2 border-red-600 p-4 rounded shadow text-center">
        <p className="text-lg font-medium mb-2 text-black dark:text-white">
          Are you sure you want to delete your account?
        </p>
        <div className="flex justify-center gap-4 mt-4">
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                const res = await fetch("http://localhost:6005/delete-account", {
                  method: "DELETE",
                  credentials: "include",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email }),
                });

                const data = await res.json();
                if (res.ok) {
                  toast.success(data.message);
                  setTimeout(() => (window.location.href = "/login"), 1500);
                } else {
                  toast.error("Failed to delete account.");
                }
              } catch (error) {
                toast.error("Error deleting account");
              }
            }}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-semibold"
          >
            Yes, Delete
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded font-semibold"
          >
            Cancel
          </button>
        </div>
      </div>
    ));
  };

  return (
    <>
      <Navbar />
      <Toaster position="top-center" />

      <div className="grid grid-cols-12 min-h-screen bg-gray-100 dark:bg-zinc-950">
        {/* Sidebar Heading */}
        <div className="col-span-1 flex items-center justify-center bg-white dark:bg-neutral-900 border-r border-gray-200 dark:border-gray-700">
          <h2 className="rotate-[-90deg] text-lg font-bold text-[#6F1AB6] tracking-widest whitespace-nowrap">
            Settings
          </h2>
        </div>

        {/* Main Content (stretched) */}
        <div className="col-span-11 px-10 py-24 space-y-10 text-gray-800 dark:text-white">
          {/* User Info */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <img
              src={userData?.image || "/images/gamer.png"}
              alt="User"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/images/gamer.png";
              }}
              className="w-24 h-24 rounded-full border-4 border-black dark:border-white object-cover"
            />
            <div>
              <h2 className="text-3xl font-bold">{userData?.displayName}</h2>
              <p className="text-gray-600 dark:text-gray-300">{userData?.email}</p>
            </div>
          </div>

          <hr className="border-gray-300 dark:border-gray-700" />

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">
              Dark Mode {darkModeAllowed ? "" : "(Disabled by Admin)"}
            </span>
            <button
              onClick={toggleDarkMode}
              disabled={!darkModeAllowed}
              className={`w-14 h-7 flex items-center rounded-full p-1 transition duration-300 ${
                darkModeAllowed
                  ? "bg-gray-300 dark:bg-gray-600"
                  : "bg-gray-200 cursor-not-allowed"
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow-md transform transition ${
                  darkMode ? "translate-x-7" : "translate-x-0"
                }`}
              ></div>
            </button>
          </div>

          <hr className="border-gray-300 dark:border-gray-700" />

          {/* Delete Account */}
          <div>
            <label className="block text-lg font-semibold mb-2">
              Enter your email to delete account:
            </label>
            <input
              type="email"
              value={inputEmail}
              onChange={(e) => setInputEmail(e.target.value)}
              placeholder={`Enter ${maskedEmail}`}
              className="w-full px-4 py-2 border rounded-md dark:bg-gray-800 dark:text-white"
            />
            <button
              onClick={handleDeleteAccount}
              className="mt-4 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-md"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
