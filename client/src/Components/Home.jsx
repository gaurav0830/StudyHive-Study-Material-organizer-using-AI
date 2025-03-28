import React from 'react'
import Navbar from './Navbar'
import { Link } from 'react-router-dom'
import File from "../assets/images/file.png"
import Loc from "../assets/images/location.png"
import Notes from "../assets/images/notes.png"
import Pin from "../assets/images/pin (1).png"
import ScrollReveal from "../context/ScrollReveal";
import {InfiniteMovingCardsDemo} from '../Components/InfiniteMovingCardsDemo'
import FeatureSection from "../Home/Section4"
import ContactForm from "../Home/Section5"
import Footer from "../Home/Footer"
import { TextGenerateEffect } from "../Home/text-generate-effect";

const Home = () => {
  const words = ` Stay organized, study smarter, and excel in your academics with StudyHive.Manage your notes, PDFs, and presentations effortlessly — with powerful search, AI-powered summaries, and seamless collaboration tools.`;
  return (
    <div className='font-scustoms '>
      <Navbar />
      <>
      <ScrollReveal>
      <div className="flex flex-col items-center justify-center h-screen  text-center px-6">
        <h1 className="text-4xl md:text-5xl font-bold  font-customs ">
          <span className="text-yellow-500 ">StudyHive</span>: Your Ultimate <br />
          <span >Study Material Organizer</span>
        </h1>
      
      <div className="text-gray-500 mt-2 max-w-2xl text-lg font-scustoms">
      <TextGenerateEffect words={words} />
      </div>
     
      <Link
        to="/get-started"
        className="mt-6 px-6 py-3 bg-yellow-500 text-black font-semibold text-lg border-[3px] border-black dark:border-white rounded-md hover:shadow-[4px_4px_0px_#000000] transition-shadow duration-300"
      >
        Get Started Now
      </Link>

      <p className="mt-4 text-gray-500">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-blue-800 hover:underline">
          Log in
        </Link>
      </p>
    </div>
    </ScrollReveal>
    </>
    <InfiniteMovingCardsDemo />

    {/*section 2*/}
    <section className="py-16 px-6 ">
      <ScrollReveal>
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 text-left">
        
        <div className="flex flex-col items-start">
          <img src={Loc} alt='location' width="70px" height="70px"/>
          <h3 className="text-xl font-bold mt-4 font-customs">Access Anywhere, Anytime</h3>
          <p className="text-gray-500 mt-2 font-scustoms">
            Sync your study materials across all your devices—whether it’s notes, PDFs, or presentations.
          </p>
        </div>

        <div className="flex flex-col items-start">
          <img src={Pin} alt='Pin' width="70px" height="70px"/>
          <h3 className="text-xl font-bold mt-4 font-customs">All-in-One Study Hub</h3>
          <p className="text-gray-500 mt-2 font-scustoms">
          Store and manage notes, lecture recordings, PDFs, and reference documents effortlessly.
          </p>
        </div>

        <div className="flex flex-col items-start">
          <img src={Notes} alt='Notes' width="70px" height="70px"/>
          <h3 className="text-xl font-bold mt-4 font-customs">Find Notes Instantly</h3>
          <p className="text-gray-500 mt-2 font-scustoms">
            Powerful search and filtering help you retrieve study materials quickly.
          </p>
        </div>

        <div className="flex flex-col items-start py-6">
          <img src={File} alt='File' width="70px" height="70px"/>
          <h3 className="text-xl font-bold mt-4 font-customs">AI-Powered Summaries</h3>
          <p className="text-gray-500 mt-2 font-scustoms">
            Let StudyHive summarize your notes and PDFs for quick revision. Get key insights without reading lengthy documents.
          </p>
        </div>
      </div>
      </ScrollReveal>
    </section>
    
          <FeatureSection />
          <ContactForm />
          <Footer />

    </div>

  


  )
}

export default Home

// #ffffff [white]
//#e5e5e5 → Light Gray
// #fca311 → Bright Orange
// #14213d → Dark Blue (Navy)
// #000000 → Black
// #7B7777 → Medium Gray
// #1b263b → Deep Blue (Almost Midnight Blue)
