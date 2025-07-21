import React, { useRef, useState } from "react";
import toast from "react-hot-toast";
import ScrollReveal from "../context/ScrollReveal";
import Navbar from "../Components/Navbar";
import contactImage from "../assets/images/Mobile user-rafiki.png";

const Section5 = () => {
  const form = useRef();

  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validate = () => {
    if (!formData.user_name.trim()) {
      toast.error("Name is required");
      return false;
    } else if (formData.user_name.length < 3) {
      toast.error("Name must be at least 3 characters");
      return false;
    }

    if (!formData.user_email.trim()) {
      toast.error("Email is required");
      return false;
    } else if (!emailRegex.test(formData.user_email)) {
      toast.error("Invalid email address");
      return false;
    }

    if (!formData.message.trim()) {
      toast.error("Message cannot be empty");
      return false;
    } else if (formData.message.length < 10) {
      toast.error("Message must be at least 10 characters");
      return false;
    }

    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const sendEmail = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const payload = {
      service_id: "service_2l5c4g7",
      template_id: "template_zt1owii",
      user_id: "a7WqPjb1t4ahGufn-",
      template_params: {
        user_name: formData.user_name,
        user_email: formData.user_email,
        message: formData.message,
      },
    };

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Email sent successfully ✅");
        setFormData({ user_name: "", user_email: "", message: "" });
      } else {
        toast.error("Failed to send email ❌");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error sending email ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4">
      <Navbar />
      <div className="w-full px-4 py-12 flex justify-center items-center dark:bg-neutral-950 min-h-screen">
        <div className="relative max-w-4xl w-full">
          <div className="bg-white dark:bg-neutral-900 font-scustoms border-2 border-[#6F1AB6] shadow-2xl p-10 pt-16 md:pt-12 md:pl-72 relative z-10">
            <h2 className="text-3xl font-bold text-[#6F1AB6] mb-2 font-customs">Get in Touch</h2>
            <p className="text-sm text-neutral-500 mb-6">Feel free to drop us a line below!</p>

            <form ref={form} onSubmit={sendEmail} className="space-y-4">
              <input
                type="text"
                name="user_name"
                placeholder="Your Name"
                value={formData.user_name}
                onChange={handleChange}
                className="w-full p-4 border-2 border-[#6F1AB6] rounded-md bg-transparent focus:ring-2 focus:ring-[#6F1AB6] outline-none"
              />

              <input
                type="email"
                name="user_email"
                placeholder="Your Email"
                value={formData.user_email}
                onChange={handleChange}
                className="w-full p-4 border-2 border-[#6F1AB6] rounded-md bg-transparent focus:ring-2 focus:ring-[#6F1AB6] outline-none"
              />

              <textarea
                name="message"
                rows="5"
                placeholder="Your message here..."
                value={formData.message}
                onChange={handleChange}
                className="w-full p-4 border-2 border-[#6F1AB6] rounded-md bg-transparent focus:ring-2 focus:ring-[#6F1AB6] outline-none"
              ></textarea>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#bd81ee] to-[#6F1AB6] border-2 border-white text-white py-3 rounded-md font-semibold hover:opacity-90 transition"
              >
                {loading ? "Sending..." : "Send"}
              </button>
            </form>
          </div>

          <div className="absolute hidden -left-8 top-10 md:-left-36 md:top-10 w-96 h-[85%] bg-[#6F1AB6] border-2 border-slate-200 text-white p-6 shadow-2xl z-20 md:flex flex-col justify-between">
            <img src={contactImage} alt="contactus-image" className="h-screen w-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Section5;
