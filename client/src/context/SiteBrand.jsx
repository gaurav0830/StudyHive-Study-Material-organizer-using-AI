import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function SiteBrand({ className = "" }) {
  const [siteTitle, setSiteTitle] = useState("StudyHive");
  const [logoPath, setLogoPath] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        setSiteTitle(res.data?.siteTitle || "StudyHive");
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
        width="45"
        height="45"
        className="mr-1 object-cover"
      />
      {siteTitle}
    </Link>
  );
}
