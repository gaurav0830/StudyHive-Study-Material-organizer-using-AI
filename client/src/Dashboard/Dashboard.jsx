import React, { useEffect, useCallback, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Sidebar, SidebarBody, SidebarLink } from "../context/sidebar";
import { IconArrowLeft, IconBrandTabler, IconSettings, IconUserBolt } from "@tabler/icons-react";
import { cn } from "../utils/cn";
import Profile from "./Profile";
import Logo, { LogoIcon } from "./Logo";
import MainContent from "./MainContent";

const Dashboard = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { label: "Dashboard", href: "#", icon: <IconBrandTabler className="h-5 w-5 text-neutral-700 dark:text-neutral-200" /> },
    { label: "Profile", href: "#", icon: <IconUserBolt className="h-5 w-5 text-neutral-700 dark:text-neutral-200" /> },
    { label: "Settings", href: "#", icon: <IconSettings className="h-5 w-5 text-neutral-700 dark:text-neutral-200" /> },
    { label: "Logout", href: "#", icon: <IconArrowLeft className="h-5 w-5 text-neutral-700 dark:text-neutral-200" /> },
  ];

  const getUser = useCallback(async () => {
    try {
      const response = await axios.get("http://localhost:6005/login/success", { withCredentials: true });
      console.log("User response:", response);
    } catch (error) {
      navigate("*");
    }
  }, [navigate]);

  useEffect(() => {
    getUser();
  }, [getUser]);

  return (
    <div className={cn("mx-auto flex w-full h-screen flex-1 flex-col overflow-hidden rounded-md bg-gray-100 dark:bg-neutral-900")}>
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <Profile />
        </SidebarBody>
      </Sidebar>
      <MainContent />
    </div>
  );
};

export default Dashboard;
