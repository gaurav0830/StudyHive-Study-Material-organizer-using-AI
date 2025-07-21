import React, { useState } from "react";
import { cn } from "../utils/cn";

const ManualCarousel = ({ items, className }) => {
  const [pageIndex, setPageIndex] = useState(0);

  const cardsPerPage = 3;
  const totalPages = Math.ceil(items.length / cardsPerPage);

  const next = () => {
    if (pageIndex < totalPages - 1) setPageIndex(pageIndex + 1);
  };

  const prev = () => {
    if (pageIndex > 0) setPageIndex(pageIndex - 1);
  };

  return (
    <section
      className={cn(
        "bg-white dark:bg-black text-white py-16 px-6 border-t border-neutral-800 overflow-hidden",
        className
      )}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm uppercase tracking-wide text-neutral-400 font-mono">
            [ FEATURE HIGHLIGHTS ]
          </p>
          <h2 className="text-3xl md:text-5xl font-bold text-white font-customs mt-2">
            Smarter tools <br className="hidden md:block" />
            for smarter learning
          </h2>
        </div>

        {/* Carousel Controls */}
        <div className="flex justify-end gap-4 mb-6">
          <button
            onClick={prev}
            disabled={pageIndex === 0}
            className="border border-neutral-600 hover:border-white text-white rounded-full px-3 py-2 disabled:opacity-30"
          >
            ←
          </button>
          <button
            onClick={next}
            disabled={pageIndex >= totalPages - 1}
            className="border border-neutral-600 hover:border-white text-white rounded-full px-3 py-2 disabled:opacity-30"
          >
            →
          </button>
        </div>

        {/* Carousel (right aligned, half screen view) */}
        <div className="w-full flex justify-end">
          <div className="w-full md:w-1/2 overflow-hidden">
            <div
              className="flex gap-6 transition-transform duration-700 ease-in-out"
              style={{
                transform: `translateX(-${pageIndex * 100}vw)`,
              }}
            >
              {items.map((item, index) => (
                <div
                  key={index}
                  className="min-w-[360px] bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-[#6F1AB6] transition"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-[240px] object-cover"
                  />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-white font-scustoms">
                      {item.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ManualCarousel;
