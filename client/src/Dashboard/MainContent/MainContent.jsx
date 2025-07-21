import FileUpload from "../FileUpload";
import SearchBar from "../SearchBar";
const MainContent = () => {
  return (
    <div className="flex-1 overflow-y-auto">
      <SearchBar />
      <div className="flex-1 h-screen overflow-y-auto p-6 bg-white dark:bg-neutral-800 rounded-lg">
        <FileUpload/>
      </div>
    </div>
  );
};
export default MainContent

//#6F1AB6-text