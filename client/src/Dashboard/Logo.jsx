import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import Logoicon from "../assets/images/logo-studyhive.png"

export const Logo = () => {
  return (
    <Link to="/" className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
      <div className="h-5 w-6 ">
        <img src={Logoicon} alt="logo"/>
      </div>
      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-yellow-500">
        StudyHive
      </motion.span>
    </Link>
  );
};

export const LogoIcon = () => {
  return (
    <Link to="/" className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
      <div className="h-10 w-11 ">
        <img src={Logoicon} alt="logo"/>
      </div>
    </Link>
  );
};

export default Logo;