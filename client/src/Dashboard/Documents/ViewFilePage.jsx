import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import logo from "../../assets/images/logo-studyhive.png";
import request_img from "../../assets/images/request.png";

const ViewFilePage = () => {
  const { fileId } = useParams();
  const [user, setUser] = useState(null); // full user info
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // Fetch logged-in user's info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:6005/user-info", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data); // { email, picture }
        } else {
          // Not signed in, redirect to login
          window.location.href = "/auth/google";
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
        window.location.href = "/auth/google";
      }
    };
    fetchUser();
  }, []);

  // Function to check access
  const checkAccess = async () => {
    if (!user?.email) return;
    try {
      const res = await fetch(`/api/sharelink/${fileId}/check-access`, {
        credentials: "include",
      });

      if (res.ok) {
        setHasAccess(true);
        setSubmitted(false);
      } else {
        setHasAccess(false);
      }

      setLoading(false);
    } catch (err) {
      console.error("Error checking access:", err);
      setHasAccess(false);
      setLoading(false);
    }
  };

  // Check access when user or fileId changes
  useEffect(() => {
    checkAccess();
  }, [user, fileId]);

  // Poll every 5s after requesting access
  useEffect(() => {
    if (submitted && !hasAccess) {
      const interval = setInterval(() => {
        checkAccess();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [submitted, hasAccess]);

  // Request access handler
  const requestAccess = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/sharelink/${fileId}/request-access`, {
        method: "POST",
        credentials: "include",
      });
      setLoading(false);

      if (!res.ok) {
        const msg = await res.text();
        toast.error(`Request failed: ${msg}`);
      } else {
        toast.success("Access request sent");
        setSubmitted(true);
      }
    } catch (err) {
      toast.error("Error requesting access");
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center mt-10">Checking access...</div>;
  }

  // No access view
  if (!hasAccess) {
    return (
      <>
        <div className="p-4 sm:p-8 flex flex-col sm:flex-row items-center justify-center gap-6 min-h-[80vh]">
          {/* Left Section */}
          <div className="max-w-md text-center sm:text-left">
            <div className="h-24 w-full flex items-center justify-center sm:justify-start gap-3 mb-2">
              <img src={logo} alt="logo" className="h-11 w-11 object-contain" />
              <span className="text-4xl font-customs text-[#6F1AB6]">
                StudyHive
              </span>
            </div>

            <h2 className="text-2xl font-semibold mb-2">Access Required</h2>
            <p className="mb-4 text-gray-600">
              You need permission to view this file.
            </p>

            {submitted ? (
              <p className="text-green-600">
                Access request sent. Please wait for approval.
              </p>
            ) : (
              <button
                onClick={requestAccess}
                className="mt-4 px-4 py-2 border-2 bg-[#6F1AB6] hover:bg-transparent hover:border-[#6F1AB6] text-white hover:text-white font-customs rounded transition"
              >
                Request Access
              </button>
            )}
          </div>

          {/* Right Section (Illustration) */}
          <div className="w-full sm:w-1/2 flex justify-center">
            <img
              src={request_img}
              alt="Access Illustration"
              className="max-w-xs sm:max-w-sm w-full object-contain"
            />
          </div>
        </div>
        <div>
          {user && (
            <div className="flex flex-col items-center justify-center text-center mb-4">
              <span className="text-base text-gray-600 dark:text-gray-300 mb-2">
                You're signed in as
              </span>
              <div className="flex items-center gap-2 border-2 border-neutral-700 px-6 py-2 rounded-full">
                <img
                  src={user?.image ?? "/images/gamer.png"}
                  alt="User"
                  className="w-7 h-7 border-[#6F1AB6] rounded-full object-cover border-2"
                />
                <span className="text-sm text-gray-800 dark:text-gray-200 font-medium break-words max-w-[200px]">
                  {user.email}
                </span>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  // Access granted view
  return (
    <div className="p-4">
      {!iframeLoaded && <div className="text-center mb-4">Loading file...</div>}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "90vh",
          margin: "0 auto",
          overflow: "hidden",
        }}
      >
        <iframe
          src={`/api/sharelink/protected/${fileId}/view`}
          title="File Viewer"
          onLoad={() => setIframeLoaded(true)}
          className="border rounded"
          style={{
            display: iframeLoaded ? "block" : "none",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            border: "none",
            borderRadius: "8px",
          }}
        />
      </div>
    </div>
  );
};

export default ViewFilePage;
