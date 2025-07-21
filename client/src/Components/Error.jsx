import { motion } from "framer-motion";
import { IconArrowLeft } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { Player } from "@lottiefiles/react-lottie-player";
import animationData from "../assets/error-animation/Animation - 1745558443944.json";

const Error = () => {
  return (
    <div className="h-screen w-full bg-gradient-to-br from-[#f7f0ff] via-white to-[#f5f3ff]  flex items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative text-center w-full p-8 sm:p-12"
      >
        <div className="flex justify-center mb-6">
          <Player
            autoplay
            loop
            src={animationData}
            style={{ height: '350px', width: '100%' }}
          />
        </div>
        <motion.p
          className="text-xl text-gray-600  mb-6 leading-relaxed"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Oops! You’ve wandered off the StudyHive trail.
          <br /> Let’s get you back to learning.
        </motion.p>

        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#6F1AB6] text-white px-6 py-3 rounded-xl hover:bg-purple-700 transition-all shadow-lg"
          >
            <IconArrowLeft size={20} />
            Return to StudyHive
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Error;
