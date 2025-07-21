// src/pages/Maintenance.jsx
import React from "react";
import { FaTools } from "react-icons/fa";

const Maintenance = () => {
  return (
    <div className="h-screen w-screen bg-gray-100 dark:bg-black flex items-center justify-center flex-col text-center p-4">
      <FaTools className="text-6xl text-[#6F1AB6] mb-4" />
      <h1 className="text-3xl font-bold text-[#6F1AB6] dark:text-white">We're Under Maintenance</h1>
      <p className="text-gray-600 dark:text-gray-300 mt-2 max-w-lg">
        The system is currently undergoing maintenance. Please check back later.
      </p>
    </div>
  );
};

export default Maintenance;
