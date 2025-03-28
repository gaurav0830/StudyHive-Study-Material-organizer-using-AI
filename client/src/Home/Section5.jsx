import React, { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import ScrollReveal from "../context/ScrollReveal";

const Section5 = () => {
  const form = useRef();
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false); // Loading state

  const sendEmail = async (e) => {
    e.preventDefault();
  
    const formData = new FormData(e.target);
  
    const payload = {
      service_id: "service_2l5c4g7", 
      template_id: "template_zt1owii",
      user_id: "a7WqPjb1t4ahGufn-", 
      template_params: {
        user_name: formData.get("user_name"),
        user_email: formData.get("user_email"),
        message: formData.get("message"),
      },
    };
  
    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
  
      if (response.ok) {
        alert("Email sent successfully! ✅");
        e.target.reset(); // Reset the form
      } else {
        alert("Failed to send email ❌");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error sending email ❌");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4">
      <div className="max-w-2xl w-full p-6">
        <ScrollReveal>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-8 dark:text-white font-customs">
            Contact <span className="text-yellow-500">Us</span>
          </h2>
        </ScrollReveal>

        <ScrollReveal>
          <form ref={form} onSubmit={sendEmail} className="space-y-6">
            {/* Name & Mobile Number */}
            <div className="w-full flex flex-col md:flex-row gap-6">
              <input
                type="text"
                name="user_name"
                placeholder="Enter Your Name..."
                required
                className="w-full p-4 border-[3px] border-gray-800 dark:border-gray-700 bg-gray-200 shadow-[-6px_8px_0px_#000000] dark:shadow-[-6px_8px_0px_#fca311] focus:ring-2 focus:ring-yellow-400 outline-none text-lg"
              />
              <input
                type="email"
                name="user_email"
                placeholder="Enter Your Email..."
                required
                className="w-full p-4 border-[3px] border-gray-800 dark:border-gray-700 bg-gray-200 shadow-[-6px_8px_0px_#000000] dark:shadow-[-6px_8px_0px_#fca311] focus:ring-2 focus:ring-yellow-400 outline-none text-lg"
              />
            </div>

            {/* Message Box */}
            <textarea
              name="message"
              placeholder="Enter Your Message..."
              rows="6"
              required
              className="w-full p-4 border-[3px] border-gray-800 dark:border-gray-700 bg-gray-200 shadow-[-6px_10px_0px_#000000] dark:shadow-[-6px_8px_0px_#fca311] focus:ring-2 focus:ring-yellow-400 outline-none text-lg"
            ></textarea>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-yellow-500 text-black font-customs py-4 border-[3px] border-gray-800 dark:border-white rounded-md font-semibold text-xl transition-all ${
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:shadow-[-6px_8px_0px_#000000]"
              }`}
            >
              {loading ? "Sending..." : "Submit"}
            </button>
          </form>
        </ScrollReveal>

        {/* Status Message */}
        {status && (
          <p className="mt-4 text-center font-semibold text-gray-700 dark:text-gray-300">
            {status}
          </p>
        )}
      </div>
    </div>
  );
};

export default Section5;
