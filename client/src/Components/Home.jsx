import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";
import { Link } from "react-router-dom";
import axios from "axios";
import InfiniteMovingCardsDemo from "../Components/InfiniteMovingCardsDemo";
import FeatureSection from "../Home/Section4";
import Section2 from "../Home/section2";
import Footer from "../Home/Footer";
import { TextGenerateEffect } from "../Home/text-generate-effect";
import { cn } from "../utils/cn";

const Home = () => {
  const [userData, setUserData] = useState(null);

  const getUser = async () => {
    try {
      const response = await axios.get("http://localhost:6005/login/success", {
        withCredentials: true,
      });

      setUserData(response.data.user);

      if (response.data?.user?._id) {
        localStorage.setItem("userId", response.data.user._id);
      }
    } catch (error) {
      console.log(
        "User not logged in or session expired:",
        error?.response?.data?.message || error.message
      );
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  const isLoggedIn = !!userData;

  return (
    <div className="font-scustoms">
      <Navbar />

      {/* Hero Section with background and heading */}
      <div className="relative h-screen w-full overflow-hidden bg-white dark:bg-black">
        {/* Grid Background */}
        <div
          className={cn(
            "absolute inset-0 z-0",
            "[background-size:40px_40px]",
            "[background-image:linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)]",
            "dark:[background-image:linear-gradient(to_right,#262626_1px,transparent_1px),linear-gradient(to_bottom,#262626_1px,transparent_1px)]"
          )}
        />

        {/* Radial Mask */}
        <div className="pointer-events-none absolute inset-0 z-0 bg-white dark:bg-black [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />

        {/* Title Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-6">
          <h1 className="text-4xl md:text-5xl font-bold font-customs text-[#6F1AB6] dark:text-white">
            <span className="dark:text-[#6F1AB6] text-neutral-900">
              StudyHive
            </span>
            : Your Ultimate <br />
            <span>Study Material Organizer Using AI</span>
          </h1>
        </div>

        {/* Bottom Banner Overlay */}
        <div className="absolute bottom-8 w-full z-20 px-4">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Left Arrow */}
            <div
              className="text-3xl md:text-4xl text-neutral-900 dark:text-white cursor-pointer hover:scale-110 transition-transform"
              onClick={() => {
                const section = document.getElementById("features");
                if (section) {
                  section.scrollIntoView({ behavior: "smooth" });
                }
              }}
            >
              ↓
            </div>

            {/* Subheading Text */}
            <div className="text-center md:text-left text-sm sm:text-base text-neutral-900 dark:text-gray-300 max-w-3xl flex-1">
              <p className="font-scustoms">
                Stay organized, study smarter, and excel in your academics with
                StudyHive. Manage your notes, PDFs, and presentations
                effortlessly — with powerful search, AI-powered summaries, and
                seamless collaboration tools.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-start">
              <Link
                to="/dashboard"
                className="bg-neutral-900 dark:bg-white text-white dark:text-black font-mono px-6 py-2 rounded-full border border-white flex items-center justify-center gap-2"
              >
                Get Started Now <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Remaining Sections */}
      <Section2 />
      <InfiniteMovingCardsDemo />
      <FeatureSection />
      <Footer />
    </div>
  );
};

export default Home;
