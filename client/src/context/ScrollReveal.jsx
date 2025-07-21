import { motion, useAnimation } from "framer-motion";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";

const ScrollReveal = ({
  children,
  delay = 0.1,
  duration = 0.8,
}) => {
  const controls = useAnimation();
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: false });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    } else {
      controls.start("hidden");
    }
  }, [inView, controls]);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={{
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            delay,
            duration,
            ease: "easeInOut",
          },
        },
        hidden: {
          opacity: 0,
          y: 60,
          scale: 0.98,
          transition: {
            duration: 0.5,
            ease: "easeOut",
          },
        },
      }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
