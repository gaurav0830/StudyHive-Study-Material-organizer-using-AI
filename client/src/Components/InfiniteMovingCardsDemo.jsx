import React, { useState } from "react";
import doc from "../assets/images/carousel-img/pic2.jpg";
import file from "../assets/images/carousel-img/pic1.jpg";
import ai from "../assets/images/carousel-img/pic3.jpg";
import sync from "../assets/images/carousel-img/pic4.jpg";
import collab from "../assets/images/carousel-img/pic5.jpg";
import ScrollReveal from "../context/ScrollReveal";

const cards = [
  { title: "File Upload & Management", image: file },
  { title: "Advanced Search & Filtering", image: doc },
  { title: "AI-Powered Summarization", image: ai },
  { title: "Starred File", image: sync },
  { title: "Collaboration & Sharing", image: collab },
];

const FeatureCarousel = () => {
  const cardWidth = 384; // 360px + 24px gap
  const visibleCards = 1; // show 1 card at a time in view (you can set 2 for wider)
  const totalPages = cards.length - visibleCards + 1;

  const [pageIndex, setPageIndex] = useState(0);

  const scroll = (direction) => {
    if (direction === "left" && pageIndex > 0) {
      setPageIndex((prev) => prev - 1);
    } else if (direction === "right" && pageIndex < totalPages - 1) {
      setPageIndex((prev) => prev + 1);
    }
  };

  return (
    <section className="bg-white dark:bg-black text-neutral-900 dark:text-white py-20 px-6 border-t border-neutral-800 overflow-hidden">
       <ScrollReveal delay={0.2}>
      <div className="max-w-7xl mx-auto">
        {/* Top Heading Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 items-start mb-10">
          <div>
            <p className="uppercase text-xs tracking-widest text-neutral-800 dark:text-gray-400 font-mono mb-10">
              [ FEATURE HIGHLIGHTS ]
            </p>
            <h2 className="text-4xl md:text-5xl font-bold font-customs leading-snug mb-6">
              Explore smarter <br /> ways to learn
            </h2>
          </div>

          {/* Arrows */}
          <div className="flex justify-end items-start mt-4 md:mt-20">
            <button
              onClick={() => scroll("left")}
              className="border dark:border-gray-600 border-neutral-700 hover:dark:border-white hover:border-black text-lg px-3 py-2 rounded-full mx-1"
              disabled={pageIndex === 0}
            >
              ←
            </button>
            <button
              onClick={() => scroll("right")}
              className="border dark:border-gray-600 border-neutral-700 hover:dark:border-white hover:border-black text-lg px-3 py-2 rounded-full mx-1"
              disabled={pageIndex === totalPages - 1}
            >
              →
            </button>
          </div>
        </div>

        {/* Carousel container (right aligned) */}
        <div className="flex justify-end">
          <div className="w-full md:w-1/2 ">
            <div
              className="flex gap-6 transition-transform duration-700 ease-in-out"
              style={{
                transform: `translateX(-${pageIndex * cardWidth}px)`,
              }}
            >
              {cards.map((card, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="min-w-[360px] bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden transition">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-[360px] object-cover"
                    />
                  </div>
                  <p className="text-black dark:text-white font-semibold text-base md:text-lg font-scustoms mt-3 text-center w-[360px]">
                    {card.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
};

export default FeatureCarousel;
