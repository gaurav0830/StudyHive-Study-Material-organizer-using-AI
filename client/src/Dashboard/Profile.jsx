import React, { useState, useEffect } from "react";
import { SidebarLink } from "../context/sidebar";
import axios from "axios";

const Profile = () => {
  const [userData, setUserData] = useState(null);

  const getUser = async () => {
    try {
      const response = await axios.get("http://localhost:6005/login/success", {
        withCredentials: true,
      });

      setUserData(response.data.user);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  return (
    <div className="uppercase font-bold">
      {userData ? (
        <SidebarLink
          link={{
            label: userData.displayName,
            href: "#",
            icon: (
              <img
                src={userData.image || "https://via.placeholder.com/50"}
                className="h-7 w-7 rounded-full"
                width={50}
                height={50}
                alt="User Avatar"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/images/gamer.png";
                }}
              />
            ),
          }}
        />
      ) : (
        <p className="text-neutral-500">Loading...</p>
      )}
    </div>
  );
};

export default Profile;
