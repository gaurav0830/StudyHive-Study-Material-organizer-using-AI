import React from 'react'
import Illustrate from "../assets/images/Digital personal files-amico-Photoroom.png"
import ScrollReveal from "../context/ScrollReveal";

const Section4 = () => {
  return (
    <section className=" py-28 px-12 border-t-[3px] border-b-[3px] border-dashed bg-gray-200 dark:border-white dark:bg-zinc-900 border-gray-900 font-scustoms">
    <ScrollReveal>
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-8 ">
      
      <div className="w-full md:w-1/2 flex justify-center ">
        <img 
          src={Illustrate}
          alt="StudyHive Sync" 
          className="w-full max-w-md rounded-3xl "
        />
      </div>

      <div className="w-full md:w-1/2 text-center md:text-left">
        <h2 className="text-5xl font-extrabold text-gray-900 dark:text-orange-400 font-customs">24/7 access</h2>
        <p className="text-gray-700 dark:text-white mt-4 text-md font-scustoms">
          StudyHive automatically syncs across all your devices, ensuring access to your most important
          study materials anytime, anywhere. No WiFi? No problem—offline mode lets you continue learning
          even without an internet connection.
        </p>
        <button className="mt-6 bg-yellow-500 text-black font-semibold px-6 py-3  shadow-md rounded-md hover:shadow-[4px_4px_0px_#000000] transition-shadow duration-300">
          Get Started Now
        </button>
      </div>

    </div>
    </ScrollReveal>
  </section>
  )
}

export default Section4
