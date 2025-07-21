import SearchBar from "../SearchBar";
import Sharedwithme from "../../Sharedwithme/SharedWithMeGrid";
const MainContent3 = () => {
  return (
    <div className="flex-1 overflow-y-auto ">
      <SearchBar />
      <div className="flex-1 h-screen overflow-y-auto p-6 bg-white dark:bg-neutral-800 rounded-lg">
        <Sharedwithme />
      </div>
    </div>
  );
};
export default MainContent3

//#6F1AB6-text