import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiLogOut,
  FiUser,
  FiUpload,
  FiFileText,
  FiCpu,
  FiSettings,
} from "react-icons/fi";
import { IconStar, IconUsers } from "@tabler/icons-react";
import { AiOutlineDown } from "react-icons/ai";
import Logo from "../assets/images/logo-studyhive.png";
import { ThemeContext } from "../context/ThemeProvider";
import { motion, AnimatePresence } from "framer-motion";
import SiteBrand from "../context/SiteBrand";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [userData, setUserData] = useState({});
  let closeTimeout;

  const getUser = async () => {
    try {
      const response = await axios.get("http://localhost:6005/login/success", {
        withCredentials: true,
      });
      setUserData(response.data.user);
    } catch (error) {
      console.log("error", error);
    }
  };

  const logout = () => {
    window.open("http://localhost:6005/logout", "_self");
  };

  useEffect(() => {
    getUser();
  }, []);

  const openDropdown = () => {
    clearTimeout(closeTimeout);
    setIsDropdownOpen(true);
  };

  const closeDropdown = () => {
    closeTimeout = setTimeout(() => {
      setIsDropdownOpen(false);
    }, 300);
  };

  return (
    <nav className="fixed top-0 left-0 w-full backdrop-blur-md bg-white/5 dark:bg-black/30 border-b-2 dark:border-b border-gray-900 dark:border-gray-700 z-50 transition-all duration-300">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        <SiteBrand />

        <div className="hidden md:flex space-x-6 font-bold text-black dark:text-gray-300">
          <Link to="/about" className="relative group transition-colors">
            <span className="group-hover:text-[#6F1AB6] transition-all duration-200">
              Why StudyHive
            </span>
          </Link>

          <div className="relative group">
            <button
              className="hover:text-black dark:hover:text-[#6F1AB6] flex items-center transition-colors"
              onMouseEnter={openDropdown}
              onMouseLeave={closeDropdown}
            >
              Explore <AiOutlineDown className="ml-1 mt-1" />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  key="explore-dropdown"
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="absolute z-50 -left-8 mt-8 w-48 md:w-[400px]  bg-white dark:bg-black border-2 border-neutral-500 dark:border-gray-700 shadow-lg rounded-md "
                  onMouseEnter={openDropdown}
                  onMouseLeave={closeDropdown}
                >
                  <div className="flex">
                    <div className="w-1/2">
                      <Link
                        to="/dashboard"
                        className="flex items-center space-x-2 px-4 py-2 hover:text-[#6F1AB6]"
                      >
                        <FiUpload className="w-5 h-5" />
                        <span>Upload File</span>
                      </Link>
                      <Link
                        to="/documents"
                        className="flex items-center space-x-2 px-4 py-2 hover:text-[#6F1AB6]"
                      >
                        <FiFileText className="w-5 h-5" />
                        <span>Documents</span>
                      </Link>
                    </div>
                    <div className="w-1/2">
                      <Link
                        to="/starred"
                        className="flex items-center space-x-2 px-4 py-2 hover:text-[#6F1AB6]"
                      >
                        <IconStar className="w-5 h-5" />
                        <span>Starred</span>
                      </Link>
                      <Link
                        to="/sharewithme"
                        className="flex items-center space-x-2 px-4 py-2 hover:text-[#6F1AB6]"
                      >
                        <IconUsers className="w-5 h-5" />
                        <span>Shared with me</span>
                      </Link>
                    </div>
                  </div>
                  <div className="w-1/2">
                    <Link
                      to="/aisummarize"
                      className="flex items-center space-x-2 px-4 py-2 hover:text-[#6F1AB6]"
                    >
                      <FiCpu className="w-5 h-5" />
                      <span>AI Summarization</span>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link to="/contact" className="relative group transition-colors">
            <span className="group-hover:text-[#6F1AB6] transition-all duration-300">
              Contact Us
            </span>
          </Link>
        </div>

        {/* User Profile Section (unchanged) */}
        <div className="hidden md:flex items-center space-x-6">
          {userData && Object.keys(userData).length > 0 ? (
            <div
              className="relative"
              onMouseEnter={() => setIsOpen(true)}
              onMouseLeave={() => setIsOpen(false)}
            >
              <div className="flex items-center space-x-3 cursor-pointer">
                <img
                  src={userData?.image ?? "/images/gamer.png"}
                  alt="User"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/images/gamer.png";
                  }}
                  className="w-10 h-10 rounded-full border-2 border-black dark:border-white"
                />
                <span className="text-black dark:text-white font-semibold uppercase">
                  Hi,{" "}
                  <span className="text-[#6F1AB6]">
                    {userData?.displayName}
                  </span>
                </span>
              </div>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    key="user-dropdown"
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="absolute z-50 right-0 mt-6 w-48 backdrop-blur-md bg-white dark:bg-black border-2 border-neutral-500 dark:border-gray-700 shadow-lg rounded-md"
                  >
                    <div className="flex gap-2 px-4 py-3 font-semibold hover:bg-slate-200 hover:dark:bg-neutral-900 border-b border-neutral-800 dark:border-gray-600">
                      <img
                        src={userData?.image ?? "/images/gamer.png"}
                        alt="User"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/images/gamer.png";
                        }}
                        className="w-8 h-8 rounded-full border-2 border-black dark:border-white"
                      />
                      <span className="text-black dark:text-white font-semibold uppercase">
                        <span className="text-[#6F1AB6] text-lg">
                          {userData?.displayName}
                        </span>
                      </span>
                    </div>
                    <div className="flex px-4 py-2 font-semibold hover:bg-slate-200 hover:dark:bg-neutral-900">
                      <Link to="/profile" className="flex">
                        <FiUser className="w-5 h-5 mr-2" />
                        Profile
                      </Link>
                    </div>
                    <div className="flex px-4 py-2 font-semibold hover:bg-slate-200 hover:dark:bg-neutral-900">
                      <Link to="/documents" className="flex">
                        <FiFileText className="w-5 h-5 mr-2" />
                        My Document
                      </Link>
                    </div>
                    <div className="px-4 py-2 font-semibold hover:bg-slate-200 hover:dark:bg-neutral-900">
                      <Link to="/settings" className="flex">
                        <FiSettings className="w-5 h-5 mr-2" />
                        Settings
                      </Link>
                    </div>
                    <button
                      onClick={logout}
                      className="flex  w-full text-left px-4 py-2 text-red-600 font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 border-t border-neutral-800 dark:border-gray-600"
                    >
                      <FiLogOut className="w-5 h-5 mr-2" /> LOGOUT
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="border border-black dark:border-white px-4 py-2 rounded-md text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="bg-[#6F1AB6] px-4 py-2 rounded-md text-white font-semibold border border-black dark:border-white hover:shadow-[-5px_5px_0px_#000000] transition-shadow duration-300"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? (
              <FiX size={24} className="text-black dark:text-white" />
            ) : (
              <FiMenu size={24} className="text-black dark:text-white" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sliding Menu */}
      <div
        className={`fixed top-0 left-0 w-64 h-screen border-r-2 border-gray-900 bg-white dark:bg-gray-900  dark:border-gray-700 p-4 z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          to="/"
          className="text-2xl font-bold flex items-center text-[#6F1AB6] dark:text-white"
        >
          <img src={Logo} alt="logo" width="45" height="45" className="mr-2" />
          StudyHive
        </Link>
        <div className="flex flex-col h-full p-4">
          <Link
            to="/about"
            className="block py-2 px-2  text-[#6F1AB6] hover:text-black dark:hover:text-white"
          >
            Why StudyHive
          </Link>

          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="hover:text-black text-[#6F1AB6] dark:hover:text-white flex items-center py-2 px-2 w-full"
            >
              Explore <AiOutlineDown className="ml-1" />
            </button>
            {isDropdownOpen && (
              <div className="bg-white z-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 shadow-lg rounded-md transition-opacity">
                <Link
                  to="/dashboard"
                  className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Upload File
                </Link>
                <Link
                  to="/documents"
                  className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Documents
                </Link>
                <Link
                  to="/starred"
                  className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Starredn
                </Link>
                <Link
                  to="/sharewithme"
                  className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Shared with me
                </Link>
                <Link
                  to="#"
                  className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  AI Summarization
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/contact"
            className="block py-2 px-2 text-[#6F1AB6] hover:text-black dark:hover:text-white"
          >
            Contact Us
          </Link>

          <div className="mt-auto flex flex-col space-y-2 mb-6 ">
            {userData && Object.keys(userData).length > 0 ? (
              <div className="relative">
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-gray-800 rounded-md w-full text-left"
                >
                  <img
                    src={userData?.image ?? "/images/gamer.png"}
                    alt="User"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/images/gamer.png";
                    }}
                    className="w-10 h-10 rounded-full border-2 border-neutral-900 dark:border-white"
                  />
                  <span className="text-black dark:text-white font-semibold">
                    {userData?.displayName}
                  </span>
                  <span className="ml-auto">{isOpen ? "▲" : "▼"}</span>
                </button>
                <div
                  className={`absolute bottom-full mb-2 left-0 w-full overflow-hidden transition-all duration-300 z-50 ${
                    isOpen ? "max-h-[200px] opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <ul className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 shadow-md rounded-md mt-2">
                    <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <Link to="/profile">Profile</Link>
                    </li>
                    <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <Link to="/documents">My Documents</Link>
                    </li>
                    <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <Link to="/settings">Settings</Link>
                    </li>
                    <li
                      onClick={logout}
                      className="px-4 py-2 text-red-600 font-semibold cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      LOGOUT
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex flex-col space-y-2">
                <Link
                  to="/login"
                  className="border border-black dark:border-white px-4 py-2 rounded-md text-black dark:text-white text-center hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#6F1AB6] px-4 py-2 rounded-md text-white text-center font-semibold border border-black dark:border-white hover:shadow-[-5px_5px_0px_#000000] dark:hover:shadow-[5px_5px_0px_#ffffff] transition-shadow duration-300"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
