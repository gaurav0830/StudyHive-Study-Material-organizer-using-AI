import Dashboard from "../../dashboard"
import Navbar from "../../Navbar"
const MainContent = () => {
  return (
    <div className="flex-1 overflow-y-auto  bg-white ">
      <Navbar />
      <div className="flex-1 overflow-y-auto ">
        <Dashboard />
      </div>
    </div>
  );
};
export default MainContent

//#6F1AB6-text