import React, { useEffect, useCallback, useState } from "react";
import axios from "axios";
import { useNavigate,useLocation } from "react-router-dom";
import { Sidebar, SidebarBody, SidebarLink } from "../context/sidebar";
import { IconArrowLeft, IconBrandTabler, IconStar, IconFile,IconBrain,IconStarFilled,IconUsers  } from "@tabler/icons-react";
import { cn } from "../utils/cn";
import Profile from "./Profile";
import Logo, { LogoIcon } from "./Logo";
import MainContent2 from "./MainContent/MainContent4";

const Aisummarize = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { label: "Dashboard", href: "/dashboard", icon: <IconBrandTabler className="h-5 w-5 text-[#6F1AB6]" /> },
    { label: "My Docs", href: "/documents", icon: <IconFile className="h-5 w-5 text-[#6F1AB6]" /> },
    { label: "Starred", href: "/starred", icon:location.pathname === "/starred" ? (<IconStarFilled className="h-5 w-5 text-[#6F1AB6]" />) : (<IconStar className="h-5 w-5 text-[#6F1AB6]" />)},
    { label: "Shared with me", href: "/sharewithme", icon: <IconUsers   className="h-5 w-5 text-[#6F1AB6]" /> },
    { label: "AI Summarization", href: "/aisummarize", icon: <IconBrain  className="h-5 w-5 text-[#6F1AB6]" /> },
    { label: "Back", href: "/", icon: <IconArrowLeft className="h-5 w-5 text-[#6F1AB6]" /> },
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
    <div className="flex flex-col md:flex-row w-full h-screen overflow-hidden bg-gray-100 dark:bg-neutral-900">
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
      
      {/* Main content always visible */}
      <MainContent2 />
    </div>
  );
};

export default Aisummarize;
