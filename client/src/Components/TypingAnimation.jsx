import { useEffect, useState } from "react";

const TypingAnimation = ({ text, speed = 25 }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    setDisplayedText("");
    if (!text) return;

    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index >= text.length) clearInterval(interval);
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <div className="whitespace-pre-wrap">{displayedText}</div>;
};

export default TypingAnimation;
