import SearchBar from "../SearchBar";
import Starred from "../Starred/StarredList"
const MainContent2 = () => {
  return (
    <div className="flex-1 overflow-y-auto">
      <SearchBar />
      <div className="flex-1 h-screen overflow-y-auto p-6 bg-white dark:bg-neutral-800 rounded-lg">
        <Starred />
      </div>
    </div>
  );
};
export default MainContent2

//#6F1AB6-text