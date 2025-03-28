import React, { useEffect, useState, useRef } from "react";
import { cn } from "../utils/cn"; // Ensure cn.js exists and is correctly imported

export const InfiniteMovingCards = ({
  items,
  direction = "left",
  speed = "fast",
  pauseOnHover = true,
  className,
}) => {
  const containerRef = useRef(null);
  const scrollerRef = useRef(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    if (containerRef.current && scrollerRef.current) {
      const scrollerContent = Array.from(scrollerRef.current.children);
      scrollerContent.forEach((item) => {
        const duplicatedItem = item.cloneNode(true);
        scrollerRef.current.appendChild(duplicatedItem);
      });
      updateDirection();
      updateSpeed();
      setStart(true);
    }
  }, []);

  const updateDirection = () => {
    if (containerRef.current) {
      containerRef.current.style.setProperty(
        "--animation-direction",
        direction === "left" ? "forwards" : "reverse"
      );
    }
  };

  const updateSpeed = () => {
    if (containerRef.current) {
      const durations = { fast: "20s", normal: "40s", slow: "80s" };
      containerRef.current.style.setProperty(
        "--animation-duration",
        durations[speed] || "40s"
      );
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "scroller relative z-20 max-w-7xl pt-[-200px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)] mt-0",
        className
      )}
    >
      <ul
        ref={scrollerRef}
        className={cn(
          "flex w-max min-w-full shrink-0 flex-nowrap gap-6 py-4",
          start && "animate-scroll",
          pauseOnHover && "hover:[animation-play-state:paused]"
        )}
      >
        {items.map((item, idx) => (
          <li
            className="relative w-[350px] md:w-[400px] h-[450px] max-w-full shrink-0 rounded-2xl border-[3px] border-gray-800 shadow-lg  px-6 py-6 dark:border-white dark:bg-black "
            key={idx}
          >
            <blockquote className="flex flex-col items-center text-center">
              <span className="text-2xl font-semibold text-neutral-800 dark:text-gray-100">
                {item.title}
              </span>
              {item.image && (
                <img
                  src={item.image}
                  alt={item.title}
                  className="mt-4 w-full h-[350px] object-cover rounded-lg"
                />
              )}
            </blockquote>
          </li>
        ))}
      </ul>
    </div>
  );
};
