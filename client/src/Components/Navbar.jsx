import React, { useState, useContext,useEffect } from "react";
import axios from "axios"
import { Link } from "react-router-dom";
import { FiMenu, FiX,FiLogOut,FiUser,FiUpload, FiFileText, FiCpu } from "react-icons/fi";
import { AiOutlineDown } from "react-icons/ai";
import Logo from "../assets/images/logo-studyhive.png";
import { ThemeContext } from "../context/ThemeProvider"; // Import Theme Context

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { theme, toggleTheme } = useContext(ThemeContext); // Access theme context
  const [userData,setUserData]=useState({});
  console.log("response",userData)
  let closeTimeout;

  const getUser=async()=>{
    try {
      const response=await axios.get("http://localhost:6005/login/success",{withCredentials:true});
      setUserData(response.data.user)
    } catch (error) {
      console.log("error",error)
    }
  }

  //logout
  const logout=()=>{
    window.open("http://localhost:6005/logout","_self")
  }
  useEffect(()=>{
    getUser();
  },[])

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
    <nav className="w-full border-b-[3px]  border-gray-800 bg-white dark:bg-black dark:border-white transition-colors duration-300">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        {/* Logo */}
        <div className="text-2xl font-bold flex items-center text-gray-800 dark:text-white">
          <img src={Logo} alt="studyHive-logo" width="45px" height="45px" className="mr-2"/>
          StudyHive
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex space-x-6 text-gray-700 dark:text-gray-300">
          <Link to="#" className="hover:text-black dark:hover:text-white transition-colors">Why StudyHive</Link>

          {/* Hover Dropdown */}
          <div 
            className="relative group"
          >
            <button className="hover:text-black dark:hover:text-white flex items-center transition-colors"
            onMouseEnter={openDropdown}
            onMouseLeave={closeDropdown}
            >
              Explore <AiOutlineDown className="ml-1 mt-1" />
            </button>

            {isDropdownOpen && (
              <div className="flex absolute left-0 mt-7 w-40 md:w-[400px] bg-white  dark:bg-gray-900 border-[3px] border-black dark:border-gray-500 shadow-lg rounded-md transition-opacity duration-300"
              onMouseEnter={openDropdown}
              onMouseLeave={closeDropdown}
              >
              <div className="w-1/2">
                <Link to="/dashboard" className="flex items-center space-x-2 px-4 py-2 hover:text-yellow-500 transition-colors">
                  <FiUpload className="w-5 h-5" />
                  <span>Upload File</span>
                </Link>
                <Link to="#" className="flex items-center space-x-2 px-4 py-2 hover:text-yellow-500 transition-colors">
                  <FiFileText className="w-5 h-5" />
                  <span>Documents</span>
                </Link>
              </div>            
              <div className="w-1/2">
                <Link to="#" className="flex items-center space-x-2 px-4 py-2 hover:text-yellow-500 transition-colors">
                  <FiCpu className="w-5 h-5" />
                  <span>AI Summarization</span>
                </Link>
              </div>
            </div>
            
            )}
          </div>

          <Link to="#" className="hover:text-black dark:hover:text-white transition-colors">Contact Us</Link>
        </div>

        

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center space-x-6">
          {userData && Object.keys(userData).length > 0 ? (
            <div className="relative group">
              {/* User Info */}
              <div className="flex items-center space-x-3 cursor-pointer">
              <button
                onClick={toggleTheme}
                className="hidden md:block px-2 py-2 border-[3px] border-gray-800 rounded-lg text-black dark:text-white  dark:border-white  transition-colors"
              >
                {theme === "light" ? "🌙" : "☀️"}
              </button>
              <img
                  src={userData?.image}
                  alt="User Profile"
                  className="w-10 h-10 rounded-full border-2 border-black dark:border-white bg-gray-200"
                />
                <span className="text-black dark:text-white font-semibold uppercase">
                  <span className="text-orange-500">Hi, </span>{userData?.displayName}
                </span>
              </div>

              {/* Dropdown Menu (Shown on Hover) */}
                      <div className="absolute right-0 mt-5 w-40 bg-white dark:bg-gray-900 border-[3px] border-gray-800 dark:border-gray-700 shadow-lg rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        
                        <div className="flex px-4 py-2 font-semibold">
                          <FiUser className="w-5 h-5 mr-2" /><Link to="/profile">Profile</Link>
                        </div>
                        <button
                          onClick={logout}
                          className="flex w-full text-left  px-4 py-2 text-red-600 font-semibold hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <FiLogOut className="w-5 h-5 mr-2" /><span>LOGOUT</span>
                          
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={toggleTheme}
                        className="hidden md:block px-2 py-2  rounded-lg text-black dark:text-white border-black dark:border-white  transition-colors"
                      >
                        {theme === "light" ? "🌙" : "☀️"}
                      </button>
                      <Link
                        to="/login"
                        className="border border-black dark:border-white px-4 py-2 rounded-md text-black dark:text-white text-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        Log in
                      </Link>
                      <Link
                        to="/register"
                        className="bg-yellow-500 px-4 py-2 rounded-md text-black text-center font-semibold border border-black dark:border-white hover:shadow-[5px_5px_0px_#000000] dark:hover:shadow-[5px_5px_0px_#ffffff] transition-shadow duration-300"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>


        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <FiX size={24} className="text-black dark:text-white"/> : <FiMenu size={24} className="text-black dark:text-white"/>}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-300 dark:border-gray-700 p-4">
          <Link to="#" className="block py-2 hover:text-black dark:hover:text-white transition-colors">Why StudyHive</Link>

          {/* Mobile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="hover:text-black dark:hover:text-white flex items-center py-2 w-full transition-colors"
            >
              Explore <AiOutlineDown className="ml-1" />
            </button>

            {isDropdownOpen && (
              <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 shadow-lg rounded-md transition-opacity">
                <Link to="#" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">Courses</Link>
                <Link to="#" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">Tutorials</Link>
                <Link to="#" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">Community</Link>
              </div>
            )}
          </div>

          <Link to="#" className="block py-2 hover:text-black dark:hover:text-white transition-colors">Contact Us</Link>

          {/* Mobile Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="mt-4 px-4 py-2 border rounded-md text-black dark:text-white border-black dark:border-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors w-full"
          >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
          </button>

          {/* Mobile Auth Buttons */}
          <div className="flex flex-col space-y-2 mt-4">
      <div>
        <h3>Hi,</h3>
        
        {userData && Object.keys(userData).length > 0 ? (
          <div className="relative">
            {/* Toggle Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-gray-800 rounded-md w-full text-left"
            >
              <img
                src={userData?.image}
                alt="User"
                className="w-10 h-10 rounded-full border-2 border-red-500"
              />
              <span className="text-black dark:text-white font-semibold">
                {userData?.displayName}
              </span>
              <span className="ml-auto">{isOpen ? "▲" : "▼"}</span>
            </button>

            {/* Dropdown Menu */}
            <div
              className={`overflow-hidden transition-all duration-300 ${
                isOpen ? "max-h-[200px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <ul className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 shadow-md rounded-md mt-2">
                <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                  <Link to="/dashboard">Dashboard</Link>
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
              className="border border-black dark:border-white px-4 py-2 rounded-md text-black dark:text-white text-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="bg-yellow-500 px-4 py-2 rounded-md text-black text-center font-semibold border border-black dark:border-white hover:shadow-[5px_5px_0px_#000000] dark:hover:shadow-[5px_5px_0px_#ffffff] transition-shadow duration-300"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </div>

        </div>
      )}
    </nav>
  );
};

export default Navbar;
