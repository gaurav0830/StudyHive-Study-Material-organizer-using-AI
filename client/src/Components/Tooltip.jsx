import { useState, useRef } from 'react';

const Tooltip = ({ text, children, delay = 1500 }) => {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setVisible(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    clearTimeout(timeoutRef.current);
    setVisible(false);
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      <div
        className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1 flex flex-col items-center z-50 transition-all duration-300 ease-in-out ${
          visible
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-1 scale-95 pointer-events-none'
        }`}
      >
        <div className="bg-gray-800 text-white text-sm px-3 py-2 rounded-lg shadow-lg  text-center mb-1">
          {text}
        </div>
        <div className="w-4 h-4 bg-gray-800 rotate-45 mt-[-12px]"></div>
      </div>
    </div>
  );
};

export default Tooltip;
