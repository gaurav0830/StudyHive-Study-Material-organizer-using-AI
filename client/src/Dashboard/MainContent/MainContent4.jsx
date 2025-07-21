import SearchBar from "../SearchBar";
import Aisummarize from "../../Dashboard/AiSummarize/aisummarizeList";
const MainContent4 = () => {
  return (
    <div className="flex-1 overflow-y-auto ">
      <SearchBar />
      <div className="flex-1 h-screen overflow-y-auto p-6 bg-white dark:bg-neutral-800 rounded-lg">
        <Aisummarize />
      </div>
    </div>
  );
};
export default MainContent4