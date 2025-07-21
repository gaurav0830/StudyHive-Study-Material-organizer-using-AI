import React from "react";

const AilLoader = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/40 dark:bg-black/70 z-20 rounded overflow-hidden">
      {/* Shimmer Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-300/40 to-transparent dark:via-neutral-600/40 animate-[shimmer_1.5s_linear_infinite]"></div>

      {/* Skeleton Content */}
      <div className="relative flex flex-col items-center justify-center space-y-4 px-4 w-full animate-pulse">
        <div className="h-3 w-3/4 bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-1/2 bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-full bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-full bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-full bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-full bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-[90%] bg-gray-300 dark:bg-neutral-600 rounded"></div>
        <div className="h-3 w-[60%] bg-gray-300 dark:bg-neutral-600 rounded"></div>
      </div>
    </div>
  );
};

export default AilLoader;
