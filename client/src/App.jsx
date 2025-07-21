import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./Components/Login";
import Register from "./Components/Register";
import Error from "./Components/Error";
import { Suspense, lazy, useEffect, useState } from "react";
import LoaderOverlay from "./Components/FileLoader";
import "./index.css";
import { Toaster } from "react-hot-toast";
import axios from "axios";
import Maintenance from "./Components/Maintenance";

const FileManager = lazy(() => import("./Dashboard/Documents/FileManager"));
const FolderDetails = lazy(() => import("./Dashboard/Documents/FolderDetails"));
const ViewFilePage = lazy(() => import("./Dashboard/Documents/ViewFilePage"));
const PendingAccessRequests = lazy(() =>
  import("./Notification/PendingAccessRequests")
);
const NotificationsList = lazy(() =>
  import("./Notification/NotificationsList")
);
const Home = lazy(() => import("./Components/Home"));
const Dashboard = lazy(() => import("./Dashboard/Dashboard"));
const Documents = lazy(() => import("./Dashboard/Documents"));
const Starred = lazy(() => import("./Dashboard/Starred"));
const Sharedwithme = lazy(() => import("./Dashboard/Sharedwithme"));
const Aisummarize = lazy(() => import("./Dashboard/Aisummarize"));
const Profile = lazy(() => import("./Components/Profile"));
const Settings = lazy(() => import("./settings/settings"));
const Contactus = lazy(() => import("./Home/Section5"));
const Aboutus = lazy(() => import("./Home/Aboutus"));
const AdminDashboard = lazy(() => import("./Admin/Sidebar/AdminDashboard"));
const ManageUser = lazy(() => import("./Admin/Sidebar/AdminManageUser"));
const Adminsettings = lazy(() => import("./Admin/Sidebar/AdminSettings"));

function App() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const [settingsRes, userRes] = await Promise.all([
          axios.get("http://localhost:6005/api/settings", {
            withCredentials: true,
          }),
          axios.get("http://localhost:6005/login/success", {
            withCredentials: true,
          }),
        ]);

        setMaintenanceMode(settingsRes.data?.maintenanceMode || false);
        setUserRole(userRes.data?.user?.role || null);
      } catch (err) {
        setUserRole(null);
        setMaintenanceMode(false);
      } finally {
        setCheckingStatus(false);
      }
    };

    fetchStatus();

    const interval = setInterval(async () => {
      try {
        const res = await axios.get("http://localhost:6005/api/settings", {
          withCredentials: true,
        });
        const mode = res.data?.maintenanceMode || false;
        setMaintenanceMode(mode);

        if (mode && userRole === "User") {
          navigate("/maintenance");
        }
      } catch (err) {
        console.error("Error fetching maintenance status:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [userRole, navigate]);

  // Handle redirect after disabling maintenance
  useEffect(() => {
    if (
      !maintenanceMode &&
      window.location.pathname === "/maintenance" &&
      userRole === "User"
    ) {
      window.location.href = "/";
    }
  }, [maintenanceMode, userRole]);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        if (res.data?.logo) {
          const favicon = document.getElementById("dynamic-favicon");
          if (favicon) {
            favicon.href = `http://localhost:6005${res.data.logo}`;
          }
        }
      })
      .catch((err) => {
        console.error("Failed to set favicon:", err);
      });
  }, []);

  if (checkingStatus) {
    return <LoaderOverlay />;
  }

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <Suspense fallback={<LoaderOverlay />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/starred" element={<Starred />} />
          <Route path="/sharewithme" element={<Sharedwithme />} />
          <Route path="/aisummarize" element={<Aisummarize />} />
          <Route path="*" element={<Error />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/contact" element={<Contactus />} />
          <Route path="/about" element={<Aboutus />} />
          <Route path="/filemanager" element={<FileManager />} />
          <Route path="/folder/:folderId" element={<FolderDetails />} />
          <Route path="/view/:fileId" element={<ViewFilePage />} />
          <Route
            path="/access-request/:fileId"
            element={<PendingAccessRequests />}
          />
          <Route path="/notifications" element={<NotificationsList />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/manageuser" element={<ManageUser />} />
          <Route path="/admin/settings" element={<Adminsettings />} />
          <Route path="/maintenance" element={<Maintenance />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
