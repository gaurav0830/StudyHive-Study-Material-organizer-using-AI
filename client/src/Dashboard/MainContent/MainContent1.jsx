import SearchBar from "../SearchBar";
import DocumentList from "../Documents/Documentlist"
const MainContent1 = () => {
  return (
    <div className="flex-1 overflow-y-auto  ">
      <SearchBar />
      <div className="flex-1 h-screen overflow-y-auto p-6 bg-white dark:bg-neutral-800 rounded-lg">
        <DocumentList />
      </div>
    </div>
  );
};
export default MainContent1

//#6F1AB6-text