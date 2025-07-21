import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function SiteBrand({ className = "" }) {
  const [logoPath, setLogoPath] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        setLogoPath(res.data?.logo);
      })
      .catch((err) => {
        console.error("Failed to load settings:", err);
      });
  }, []);

  return (
    <Link
      to="/"
       className={`text-2xl font-bold flex items-center ${className}`}
    >
      <img
        src={
          logoPath
            ? `http://localhost:6005${logoPath}`
            : "/default-logo.svg" // fallback logo
        }
        alt="logo"
        className="w-full h-full object-contain"
      />
    </Link>
  );
}
