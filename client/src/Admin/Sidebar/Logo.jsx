import React,{useState,useEffect} from "react";
import axios from "axios";
import { motion } from "framer-motion";
import SiteBrand from "../../context/SiteBrand"
import { Link } from "react-router-dom";
import Logoicon from "../../assets/images/logo-studyhive.png";

// This will show the logo + title
export const Logo = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="z-20 ">
      <SiteBrand className="text-purple-700"/>
    </motion.div>
  );
};

// This shows only the icon (no title)
export const LogoIcon = () => {
  const [logoPath, setLogoPath] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        setLogoPath(res.data?.logo || null);
      })
      .catch((err) => {
        console.error("Failed to fetch logo:", err);
      });
  }, []);
  return (
     <Link to="/" className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
      <div className="h-10 w-11">
        <img
          src={
            logoPath
              ? `http://localhost:6005${logoPath}`
              : {Logoicon} // fallback if logo is not set
          }
          alt="logo"
          className="object-cover w-full h-full"
        />
      </div>
    </Link>
  );
};

export default Logo;
