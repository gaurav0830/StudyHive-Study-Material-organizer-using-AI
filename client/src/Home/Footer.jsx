import React from 'react'
import {Link} from "react-router-dom"

const Footer = () => {
  return (
    <footer className="bg-zinc-900 text-white dark:text-white py-8 px-4">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start gap-6">
        {/* Left Section */}
        <div className="flex flex-col items-start space-y-4">
          <h2 className="text-2xl font-bold text-yellow-500">StudyHive</h2>
          <div className="flex space-x-4">
            <Link to="" className="text-gray-600 hover:text-gray-900 dark:text-gray-300">
              <i className="fab fa-facebook text-2xl"></i>
            </Link>
            <Link to="" className="text-gray-600 hover:text-gray-900 px-6">
              <i className="fab fa-linkedin text-2xl"></i>
            </Link>
            <Link to="" className="text-gray-600 hover:text-gray-900">
              <i className="fab fa-youtube text-2xl"></i>
            </Link>
            <Link to="" className="text-gray-600 hover:text-gray-900 px-6">
              <i className="fab fa-instagram text-2xl"></i>
            </Link>
          </div>
        </div>

        {/* Right Section - Topics & Pages */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-semibold text-lg text-white py-4 font-scustoms dark:text-white">GET STARTED</h3>
            <ul className="text-gray-600 space-y-2 dark:text-gray-300">
              <li><Link to="" className="hover:text-gray-500">Sign Up For Free</Link></li>
              <li><Link to="" className="hover:text-gray-500">Log in</Link></li>
            </ul>
          </div>
          <div className='px-6'>
            <h3 className="font-semibold text-lg py-4 font-scustoms text-white dark:text-white">EXPLORE</h3>
            <ul className="text-gray-600 space-y-2 dark:text-gray-300">
              <li><Link to="" className="hover:text-gray-500">AI Powered Summarize</Link></li>
              <li><Link to="" className="hover:text-gray-500">Find Notes</Link></li>
              <li><Link to="" className="hover:text-gray-500">collaboration</Link></li>
            </ul>
          </div>
          
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="text-center text-gray-500 text-sm mt-8 border-t pt-4">
        © {new Date().getFullYear()} StudyHive. All Rights Reserved.
      </div>
    </footer>
  )
}

export default Footer
