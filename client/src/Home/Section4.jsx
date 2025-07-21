import React from "react";
import { Link } from "react-router-dom";
import Illustrate from "../assets/images/access.jpg";
import ScrollReveal from "../context/ScrollReveal";

const Section4 = () => {
  return (
    <section className="py-24 px-6 md:px-12 bg-white dark:bg-black text-black dark:text-white font-scustoms border-t border-neutral-800">
      <ScrollReveal delay={0.2}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative">
          {/* Illustration with Hexagon Badge */}
          <div className="flex justify-center md:justify-start relative">
            <img
              src={Illustrate}
              alt="24/7 Access"
              className="w-full max-w-md h-[500px] object-cover  drop-shadow-xl border-2 dark:border-0 border-neutral-900"
            />
          </div>

          {/* Text Content */}
          <div className="space-y-6 text-center md:text-left">
            <p className="uppercase text-sm tracking-wider dark:text-gray-400 text-neutral-700 font-mono md:mb-10">
              [ Accessible Anytime ]
            </p>
            <h2 className="text-4xl md:text-5xl font-bold font-customs leading-tight text-[#6F1AB6] md:mb-10">
              24/7 Access to StudyHive
            </h2>
            <p className="dark:text-gray-300 text-neutral-600 text-base md:text-lg leading-relaxed md:mb-12">
              Your notes, files, and materials are always within reach—whether
              you're online or offline. StudyHive keeps everything synced,
              secure, and ready when you need it.
            </p>
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-start">
              <Link
                to="/dashboard"
                className="bg-black dark:bg-white text-white dark:text-black font-mono px-6 py-2 rounded-full border border-white flex items-center justify-center gap-2"
              >
                Get Started Now <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default Section4;
