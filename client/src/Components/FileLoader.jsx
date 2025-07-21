import React from "react";

const FileLoader = () => {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 dark:bg-neutral-950">
      <div className="flex gap-[3px]">
        {[30, 40, 50, 40, 30].map((height, i) => (
          <div
            key={i}
            className="w-[10px] bg-[#6F1AB6] shadow-[0_0_20px_rgba(18,31,53,0.3)] animate-rectBounce"
            style={{
              animationDelay: `${i * 0.1}s`,
              animationDuration: "0.9s",
              animationIterationCount: "infinite",
              animationTimingFunction: "ease-in-out",
              height: "15px",
              "--bounce-height": `${height}px`,
            }}
          />
        ))}
      </div>
      <p className="mt-4 text-[#6F1AB6] text-lg font-medium">Loading files...</p>

      <style>{`
        @keyframes rectBounce {
          0%, 100% { height: 15px; }
          40% { height: var(--bounce-height); }
        }

        .animate-rectBounce {
          animation-name: rectBounce;
        }
      `}</style>
    </div>
  );
};

export default FileLoader;
