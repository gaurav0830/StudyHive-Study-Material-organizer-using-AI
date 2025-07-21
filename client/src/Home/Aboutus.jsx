import React from "react";
import image1 from "../assets/images/Aboutus-img/about-1.jpg";
import image2 from "../assets/images/Aboutus-img/about-2.jpg"
import image3 from "../assets/images/Aboutus-img/about-3.jpg"
import Navbar from "../Components/Navbar";
import Footer from "./Footer";
import ScrollReveal from "../context/ScrollReveal";
import { TextGenerateEffect } from "../Home/text-generate-effect";

const AboutUs = () => {
  const aboutWords = ` StudyHive is your modern study companion that helps students and teachers upload, organize, summarize, and access materials from anywhere.With intuitive search and a clean interface, it transforms chaotic folders into a focused hub for academic success. `;
  return (
    <>
    <Navbar />
    <section className="relative overflow-hidden bg-[#f3f4f6] mt-16 dark:bg-neutral-950 px-6 py-16">
      {/* Blob background shape */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-[#6F1AB6] to-[#8c21e4] opacity-20 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="relative z-10 max-w-7xl mx-auto grid md:grid-cols-2 items-center gap-10">
        {/* Left Text Section */}
        <div>
          <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
            Why StudyHive
          </h2>
          <h3 className="text-2xl font-semibold text-[#6F1AB6] dark:text-[#6F1AB6] mb-6">
            Empowering Learners Through Smart Study Management
          </h3>
          <div className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <TextGenerateEffect words={aboutWords} />
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Built with performance and simplicity in mind, StudyHive ensures your
            study flow stays distraction-free and productive.
          </p>
        </div>

        {/* Right Image Section */}
        <ScrollReveal>
        <div className="flex gap-4 justify-center items-end">
          <img
            src={image1} // Replace with actual image path
            alt="AboutUs Image 1"
            className="rounded-[2rem] w-24 sm:w-28 md:w-32 h-[20rem] object-cover shadow-lg"
          />
          <img
            src={image2}
            alt="AboutUs Image 2"
            className="rounded-[2rem] w-24 sm:w-28 md:w-32 h-[24rem] object-cover shadow-lg"
          />
          <img
            src={image3}
            alt="AboutUs Image 3"
            className="rounded-[2rem] w-24 sm:w-28 md:w-32 h-[20rem] object-cover shadow-lg"
          />
        </div>
        </ScrollReveal>
      </div>
    </section>
    <Footer />
    </>
  );
};

export default AboutUs;
