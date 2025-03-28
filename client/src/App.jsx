import {BrowserRouter as Router,Routes,Route} from "react-router-dom"
import Home from "./Components/Home";
import Login from "./Components/Login";
import Dashboard from "./Dashboard/Dashboard";
import Error from "./Components/Error";
import Profile from "./Components/Profile";
import './index.css'
function App() {
  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Error />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
    </>
  )
}

export default App
