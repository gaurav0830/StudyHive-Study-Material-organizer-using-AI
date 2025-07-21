import { useEffect, useState } from "react";
import {
  IconSearch,
  IconArrowLeft,
  IconX,
  IconFile,
  IconFolder,
  IconBell,
} from "@tabler/icons-react";
import axios from "axios";
import NotificationsList from "../Notification/NotificationsList";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [folders, setFolders] = useState([]);
  const [recentKeywords, setRecentKeywords] = useState([]);
  const [recentItems, setRecentItems] = useState([]); // Includes both files and folders
  const [focused, setFocused] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const keywords = JSON.parse(localStorage.getItem("recentKeywords")) || [];
    const items = JSON.parse(localStorage.getItem("recentItems")) || [];
    setRecentKeywords(keywords);
    setRecentItems(items);
  }, []);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!query) return;

      try {
        const res = await axios.get(
          `http://localhost:6005/api/search?q=${query}`,
          { withCredentials: true }
        );

        setSuggestions(res.data.files.concat(res.data.fileFolders));
        setFolders(res.data.folders);
      } catch (err) {
        console.error("Error fetching search results:", err);
      }
    };

    if (query) {
      fetchSearchResults();
    } else {
      setSuggestions([]);
      setFolders([]);
    }
  }, [query]);

  const handleFileClick = (file) => {
    const updated = [
      { ...file, type: "file" },
      ...recentItems.filter((f) => f._id !== file._id),
    ].slice(0, 5);
    localStorage.setItem("recentItems", JSON.stringify(updated));
    setRecentItems(updated);

    const updatedKeywords = [
      file.originalname,
      ...recentKeywords.filter((k) => k !== file.originalname),
    ].slice(0, 5);
    localStorage.setItem("recentKeywords", JSON.stringify(updatedKeywords));
    setRecentKeywords(updatedKeywords);

    window.open(`http://localhost:6005/api/file/uploads/${file.filename}`, "_blank");
  };

  const handleFolderClick = (folder) => {
    const updated = [
      { ...folder, type: "folder" },
      ...recentItems.filter((f) => f._id !== folder._id),
    ].slice(0, 5);
    localStorage.setItem("recentItems", JSON.stringify(updated));
    setRecentItems(updated);

    const updatedKeywords = [
      folder.name,
      ...recentKeywords.filter((k) => k !== folder.name),
    ].slice(0, 5);
    localStorage.setItem("recentKeywords", JSON.stringify(updatedKeywords));
    setRecentKeywords(updatedKeywords);

    window.location.href = `/folder/${folder._id}`;
  };

  const handleSearch = (searchInput) => {
    if (searchInput.trim() === "") return;

    const updated = [
      searchInput,
      ...recentKeywords.filter((item) => item !== searchInput),
    ].slice(0, 5);
    localStorage.setItem("recentKeywords", JSON.stringify(updated));
    setRecentKeywords(updated);
  };

  const handleKeywordClick = (keyword) => {
    setQuery(keyword);
    setFocused(true);
  };

  const handleClear = () => {
    setQuery("");
  };

  const handleBlur = () => {
    setTimeout(() => setFocused(false), 150);
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
  };

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get("/api/sharelink/access-request", {
          withCredentials: true,
        });
        setRequests(res.data || []);
      } catch (err) {
        console.error("Failed to fetch requests", err);
      }
    };

    fetchRequests();
  }, [isNotifOpen]);

  const hasPending = requests.some(
    (r) => r.status?.toLowerCase().trim() === "pending"
  );

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-full flex items-center gap-3 bg-gray-100 dark:bg-gradient-to-r dark:from-neutral-950 dark:to-neutral-950  py-2">
        <div className="relative w-full">
          <form className="relative w-full max-w-2xl bg-transparent border-2 border-gray-400 dark:border-0 dark:bg-neutral-800 rounded h-10 pr-4 py-6">
            <label className="flex items-center w-full h-full">
              <input
                type="text"
                placeholder="Search your files and folders ..."
                className="w-full pl-8 pr-10 bg-transparent outline-none text-white"
                value={query}
                onChange={handleInputChange}
                onFocus={() => setFocused(true)}
                onBlur={handleBlur}
                required
                autoComplete="off"
              />
              <div
                className={`absolute right-4 transition-transform duration-300 ease-in-out flex items-center justify-center ${
                  query || focused
                    ? "rotate-[80deg] scale-110 text-emerald-600"
                    : "rotate-0 text-black"
                }`}
              >
                {query || focused ? (
                  <IconArrowLeft
                    className="w-4 h-4 text-[#6F1AB6]"
                    stroke={2}
                  />
                ) : (
                  <IconSearch className="w-4 h-4 text-[#6F1AB6]" stroke={2} />
                )}
              </div>
            </label>
          </form>

          {focused &&
            (query || recentKeywords.length > 0 || recentItems.length > 0) && (
              <div className="absolute left-0 w-full sm:w-[300px] md:w-[670px] bg-gray-300  shadow-2xl dark:bg-neutral-800 border-2 border-gray-500 dark:border-none rounded mt-2 p-2 max-h-60 overflow-y-auto z-10">
                {query && suggestions.length === 0 && folders.length === 0 && (
                  <p className="text-[#6F1AB6] dark:text-gray-500">
                    No matches found.
                  </p>
                )}

                {query &&
                  suggestions.map((file) => (
                    <div
                      key={file._id}
                      onClick={() => handleFileClick(file)}
                      className="p-2 hover:bg-gray-400 dark:hover:bg-neutral-800 cursor-pointer rounded flex items-center gap-2"
                    >
                      <IconFile size={16} className="text-[#6F1AB6]" />
                      {file.originalname}
                    </div>
                  ))}

                {query &&
                  folders.map((folder) => (
                    <div
                      key={folder._id}
                      onClick={() => handleFolderClick(folder)}
                      className="p-2 hover:bg-gray-400 dark:hover:bg-neutral-800 cursor-pointer rounded flex items-center gap-2"
                    >
                      <IconFolder size={16} className="text-[#6F1AB6]" />
                      {folder.name}
                    </div>
                  ))}

                {!query && recentKeywords.length > 0 && (
                  <div className="mb-3">
                    <p className="flex gap-2 items-center text-xs text-neutral-800 dark:text-slate-200 font-scustoms mb-1 w-full bg-gray-100 dark:bg-neutral-700 p-2 rounded-md">
                      <IconSearch size={15} /> Recent Search:
                    </p>
                    {recentKeywords.map((keyword, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2 text-sm cursor-pointer hover:bg-gray-400 dark:hover:bg-neutral-800 rounded group"
                      >
                        <span
                          onClick={() => handleKeywordClick(keyword)}
                          className="flex-1"
                        >
                          {keyword}
                        </span>
                        <button
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            const updated = recentKeywords.filter(
                              (k) => k !== keyword
                            );
                            localStorage.setItem(
                              "recentKeywords",
                              JSON.stringify(updated)
                            );
                            setRecentKeywords(updated);
                          }}
                          className="text-[#6F1AB6] dark:text-gray-400  opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {!query && recentItems.length > 0 && (
                  <div>
                    <p className="flex gap-2 text-xs text-neutral-800 dark:text-slate-200 mb-1 font-scustoms w-full bg-gray-100 dark:bg-neutral-700 p-2 rounded-md">
                      <IconFile size={15} /> Recently Opened:
                    </p>
                    {recentItems.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2 text-sm cursor-pointer hover:bg-gray-400 dark:hover:bg-neutral-800 rounded group"
                      >
                        <span
                          onClick={() =>
                            item.type === "file"
                              ? handleFileClick(item)
                              : handleFolderClick(item)
                          }
                          className="flex items-center gap-2 flex-1"
                        >
                          {item.type === "file" ? (
                            <IconFile size={16} className="text-[#6F1AB6]" />
                          ) : (
                            <IconFolder size={16} className="text-[#6F1AB6]" />
                          )}
                          {item.originalname || item.name}
                        </span>
                        <button
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            const updated = recentItems.filter(
                              (f) => f._id !== item._id
                            );
                            localStorage.setItem(
                              "recentItems",
                              JSON.stringify(updated)
                            );
                            setRecentItems(updated);
                          }}
                          className="text-[#6F1AB6] dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
        </div>

        <button
          onClick={() => setIsNotifOpen(true)}
          className="relative text-[#6F1AB6] hover:text-purple-500 transition-colors duration-150 px-6"
        >
          <IconBell size={22} />
          {hasPending && (
            <span className="absolute -top-1 -right-0 block h-3 w-3 rounded-full bg-yellow-400 ring-1 ring-white dark:ring-neutral-900" />
          )}
        </button>

        <NotificationsList
          isNotifOpen={isNotifOpen}
          setIsNotifOpen={setIsNotifOpen}
          requests={requests}
          setRequests={setRequests}
        />
      </div>
    </div>
  );
};

export default SearchBar;
