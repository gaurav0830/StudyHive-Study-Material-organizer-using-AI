import React from "react";
import ScrollReveal from "../context/ScrollReveal";
import Img1 from "../assets/images/cards/card-img1.jpg";
import Img2 from "../assets/images/cards/card-img2.jpg";
import Img3 from "../assets/images/cards/card-img3.jpg";

const images = [Img1, Img2, Img3];

const Section3 = () => {
  return (
    <section id="features" className="bg-white dark:bg-black  text-neutral-900 dark:text-white py-20 px-6 border-t border-neutral-800">
      <ScrollReveal delay={0.2}>
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
            <div className="mb-6 md:mb-0">
              <p className="uppercase tracking-widest text-xs dark:text-gray-400 mb-6 font-mono">
                [ Smart Study Assistant ]
              </p>
              <h2 className="text-3xl md:text-5xl font-bold leading-tight font-customs">
                Get AI-generated answers <br /> from StudyHive
              </h2>
            </div>

            <div className="md:max-w-md text-sm text-neutral-700 dark:text-gray-300 mt-4 md:mt-0 font-scustoms text-right">
              <p>
                <span className="text-neutral-900 dark:text-white font-semibold">Summarize PDFs</span>{" "}
                and generate model answers based on mark type — all within
                seconds using our intelligent system.
              </p>
            </div>
          </div>

          {/* Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="relative group w-full aspect-[3/4] bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-lg"
              >
                {/* + icons in corners (half out) */}
                <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 text-neutral-900 dark:text-white text-lg font-bold">
                  +
                </span>
                <span className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 text-neutral-900 dark:text-white text-lg font-bold">
                  +
                </span>
                <span className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 text-neutral-900 dark:text-white text-lg font-bold">
                  +
                </span>
                <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 text-neutral-900 dark:text-white text-lg font-bold">
                  +
                </span>

                {/* Image wrapper */}
                <div className="w-full h-full overflow-hidden rounded-lg relative">
                  <img
                    src={img}
                    alt={`Card ${idx + 1}`}
                    className="w-full h-full object-cover transition duration-300 ease-in-out group-hover:scale-105"
                  />

                  {/* Tinted Overlay on Hover */}
                  <div className="absolute inset-0 bg-purple-600/30 opacity-0 group-hover:opacity-100 transition duration-300 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default Section3;
