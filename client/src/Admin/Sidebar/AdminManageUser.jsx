import React, { useEffect, useCallback, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { Sidebar, SidebarBody, SidebarLink } from "../Sidebar/sidebar";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react";
import { cn } from "../../utils/cn";
import Logo, { LogoIcon } from "./Logo";
import MainContent1 from "../Sidebar/MainContent/Adminmaincontent2";

const AdminManageUser = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    window.open("http://localhost:6005/logout", "_self");
  };

  const links = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: <IconBrandTabler className="h-5 w-5 text-[#6F1AB6]" />,
    },
    {
      label: "Manage User",
      href: "/admin/manageuser",
      icon: <IconUsers className="h-5 w-5 text-[#6F1AB6]" />,
    },
    {
      label: "System Settings",
      href: "/admin/settings",
      icon: <IconSettings className="h-5 w-5 text-[#6F1AB6]" />,
    },
    {
      label: "Logout",
      action: "logout",
      icon: <IconArrowLeft className="h-5 w-5 text-[#6F1AB6]" />,
    },
  ];

  const getUser = useCallback(async () => {
    try {
      const response = await axios.get("http://localhost:6005/login/success", {
        withCredentials: true,
      });
      console.log("User response:", response);
    } catch (error) {
      navigate("*");
    }
  }, [navigate]);

  useEffect(() => {
    getUser();
  }, [getUser]);

  return (
    <div className="flex flex-col md:flex-row w-full h-screen overflow-hidden bg-gray-100">
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink
                  key={idx}
                  link={link}
                  onClick={link.action === "logout" ? handleLogout : undefined}
                />
              ))}
            </div>
          </div>
        </SidebarBody>
      </Sidebar>

      {/* Main content always visible */}
      <MainContent1 />
    </div>
  );
};

export default AdminManageUser;
