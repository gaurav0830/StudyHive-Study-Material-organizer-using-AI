import React, { useEffect, useState } from "react";
import {
  IconAdjustments,
  IconInfoCircle,
  IconFolderPlus,
  IconFile,
  IconFolder,
  IconDownload,
  IconCopy,
  IconChevronDown,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import ChooseFileModal from "./ChooseFileModal";
import axios from "axios";
import Loader from "../../Components/AiLoader";
import TypingAnimation from "../../Components/TypingAnimation";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import toast from "react-hot-toast";
import HistoryModal from "../../Components/HistoryModal";

const AnswerGeneratorUI = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [generatedText, setGeneratedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [selectedFolderFiles, setSelectedFolderFiles] = useState([]);
  const [marksOptions, setMarksOptions] = useState([]);
  const [showMarksDropdown, setShowMarksDropdown] = useState(false);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [description, setDescription] = useState("");
  const [folderGeneratedAnswers, setFolderGeneratedAnswers] = useState({});
  const [isModelQuestionPaper, setIsModelQuestionPaper] = useState(false);
  const [isSummaryFile, setIsSummaryFile] = useState(false);
  const [selectedMarks, setSelectedMarks] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const [themeColor, setThemeColor] = useState(() => {
    const savedTheme = sessionStorage.getItem("selectedThemeColor");
    return savedTheme || "purple";
  });

  const themeColors = {
    purple: "#8b5cf6",
    blue: "#3b82f6",
    green: "#347433",
    red: "#ef4444",
    yellow: "#eab308",
  };

  useEffect(() => {
    const savedTheme = sessionStorage.getItem("selectedThemeColor");
    if (savedTheme && themeColors[savedTheme]) {
      setThemeColor(savedTheme);
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem("selectedThemeColor", themeColor);
  }, [themeColor]);

  useEffect(() => {
    let interval;

    if (loading) {
      setProgress(0);
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) return prev; // don't hit 100% prematurely
          return prev + Math.floor(Math.random() * 5) + 1;
        });
      }, 300);
    } else if (generatedText) {
      setProgress(100); // ✅ only show 100% when text is ready
    } else {
      setProgress(0); // reset otherwise
    }

    return () => clearInterval(interval);
  }, [loading, generatedText]);

  const handleGenerate = async () => {
    if (!selectedFile) return setError("Please select a file.");
    const fileId =
      (selectedFile.fileId && selectedFile.fileId.$oid) ||
      (typeof selectedFile.fileId === "string" ? selectedFile.fileId : null);

    if (!fileId || fileId.length !== 24) {
      return setError("Invalid GridFS fileId");
    }

    if (isModelQuestionPaper && !selectedMarks) {
      return setError("Please select a mark type for the question paper.");
    }

    toast("Generating... Please don't switch to another page.");
    setLoading(true);
    setError("");
    setGeneratedText("");

    try {
      const res = await axios.post(
        "http://localhost:6005/api/folder/contents/generate-answers-or-summary",
        {
          fileId,
          description,
          marks: selectedMarks,
          isSummary: isSummaryFile,
          isQuestionPaper: isModelQuestionPaper,
        },
        { withCredentials: true }
      );
      setGeneratedText(res.data.result);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Unexpected error."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!generatedText) return;
    const doc = new jsPDF();
    const lines = doc.splitTextToSize(generatedText, 180);
    doc.text(lines, 10, 10);
    doc.save("Generated_Answer.pdf");
  };

  const handleDownloadWord = () => {
    if (!generatedText) return;

    const doc = new Document({
      sections: [
        {
          children: [new Paragraph({ children: [new TextRun(generatedText)] })],
        },
      ],
    });

    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, "Generated_Answer.docx");
    });
  };

  const handleFileAnswerClick = (file) => {
    const answer =
      folderGeneratedAnswers[file.fileId] || "Answer not generated.";
    setSelectedFile(file);
    setGeneratedText(answer);
  };

  const handleFileSelect = async (file) => {
    setSelectedFile(file);
    setSelectedFolderFiles([]);
    setGeneratedText("");
    setMarksOptions([]);
    setShowMarksDropdown(false);
    setDescription("");
    setIsModelQuestionPaper(false);
    setIsSummaryFile(false);

    const fileId =
      (file.fileId && file.fileId.$oid) ||
      (typeof file.fileId === "string" ? file.fileId : null);

    if (!fileId || fileId.length !== 24) {
      return toast.error("Invalid GridFS fileId");
    }

    try {
      const res = await axios.post(
        "http://localhost:6005/api/folder/contents/extract-text-and-marks",
        { fileId },
        { withCredentials: true }
      );

      const { isQuestionPaper, isSummary } = res.data;

      if (isQuestionPaper) {
        setMarksOptions(["2", "5", "8", "10", "All"]); // Correct order for marks
        setIsModelQuestionPaper(true);
        setIsSummaryFile(false);
      } else if (isSummary) {
        setMarksOptions(["All"]);
        setIsModelQuestionPaper(false);
        setIsSummaryFile(true);
      } else {
        setMarksOptions(["All"]);
        setIsModelQuestionPaper(false);
        setIsSummaryFile(false);
      }

      setShowMarksDropdown(true);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to analyze the file.");
    }
  };

  return (
    <div
      className="flex flex-col lg:flex-row m-4 p-4 rounded-lg bg-gray-100 dark:bg-[#1e1e1e] text-black dark:text-[#d4d4d4]"
      style={{ border: `2px solid ${themeColors[themeColor]}` }}
    >
      {/* Left Panel */}
      <div className="w-full lg:w-2/3 flex flex-col flex-grow p-4 dark:bg-[#1e1e1e] bg-gray-100 relative min-h-[400px]">
        <div className="flex justify-between items-center mb-2 border-b-2 border-gray-600">
          <h2
            className="text-2xl font-bold p-2 rounded-lg "
            style={{ color: themeColors[themeColor] }}
          >
            StudyHive AI
          </h2>

          <div
            onClick={() => setShowHistory(true)} // Your history logic here
            className="flex items-center gap-1 text-sm cursor-pointer hover:underline text-gray-700 dark:text-gray-300"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            History
          </div>
        </div>

        {!loading && !generatedText && (
          <div
            className={`w-full lg:w-1/2  mt-4 mb-2 px-4 py-2 rounded-xl shadow-md text-gray-800  bg-${themeColor}-100 dark:bg-neutral-800 inline-block`}
            style={{ color: themeColors[themeColor] }}
          >
            No response yet. Select a file and generate answers or summary.
          </div>
        )}

        {(loading || generatedText) && (
          <div className="mt-6 flex flex-col flex-grow">
            {generatedText && selectedFile && (
              <div className="flex justify-end items-center gap-2 text-sm mb-4 px-3">
                <div
                  className={`flex gap-2 py-2 px-6 text-gray-800 dark:bg-neutral-700 rounded-xl bg-${themeColor}-100`}
                  style={{ color: themeColors[themeColor] }}
                >
                  <IconFile size={16} />
                  <span className="truncate max-w-xs font-scustoms">
                    {selectedFile.originalname || selectedFile.name}
                  </span>
                </div>
              </div>
            )}

            <div className="w-full p-4 rounded-lg shadow-lg dark:bg-[#1e1e1e] bg-gray-100 border border-gray-400 dark:border-neutral-700 flex flex-col flex-grow">
              {/* Copy & Download Options */}
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2 text-sm text-green-500">
                  <IconFile size={16} />
                  <span className="italic truncate max-w-xs">
                    {selectedFile?.originalname ||
                      selectedFile?.name ||
                      "Selected File"}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(generatedText || "")
                    }
                    className="px-3 py-1 text-sm rounded text-neutral-900 dark:text-white  hover:opacity-80 transition"
                  >
                    <IconCopy size={18} />
                  </button>
                  <div className="relative">
                    <button
                      onClick={() =>
                        setShowDownloadOptions(!showDownloadOptions)
                      }
                      className="px-3 py-1 text-sm rounded text-neutral-900 dark:text-white  hover:opacity-80 transition flex items-center gap-1"
                    >
                      <IconDownload size={18} />
                    </button>

                    {showDownloadOptions && (
                      <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-neutral-800 shadow-lg border border-gray-300 dark:border-neutral-700 rounded z-20">
                        <button
                          onClick={() => {
                            handleDownloadPDF();
                            setShowDownloadOptions(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-700"
                        >
                          PDF
                        </button>
                        <button
                          onClick={() => {
                            handleDownloadWord();
                            setShowDownloadOptions(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-700"
                        >
                          Word
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Scrollable Generated Answer */}
              <div className="flex-grow h-[550px] overflow-y-auto p-4 rounded bg-gray-200 dark:bg-[#252526] text-neutral-900 dark:text-gray-300 whitespace-pre-wrap shadow-inner relative scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-blue-200 dark:scrollbar-thumb-blue-700 dark:scrollbar-track-blue-800">
                {loading && (
                  <div className="absolute inset-0 bg-black/60 dark:bg-black/70 flex items-center justify-center z-20 rounded">
                    <Loader text="Generating response..." />
                  </div>
                )}
                {generatedText && !loading && (
                  <TypingAnimation text={generatedText} speed={25} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/3 flex flex-col gap-4 p-6 lg:ml-6 ml-0 dark:bg-[#252526] bg-gray-100 border-2 dark:border-neutral-700 border-gray-400 shadow-[-5px_5px_20px_grey] dark:shadow-[-5px_5px_20px_black] rounded-lg">
        <h2
          className="flex gap-2 text-2xl font-bold mb-2"
          style={{ color: themeColors[themeColor] }}
        >
          <IconAdjustments size={30} /> Controls
        </h2>

        {/* File/Folder Selection */}
        <label className="block mb-1 font-medium text-sm">
          Choose File or Folder:
        </label>
        <div
          onClick={() => setOpenModal(true)}
          className="cursor-pointer border-2 border-dashed border-gray-400 rounded-lg p-6 text-center hover:bg-blue-50 dark:hover:bg-[#2a2a2a] transition"
        >
          <div
            className="flex flex-col items-center justify-center space-y-2 font-semibold"
            style={{ color: themeColors[themeColor] }}
          >
            <IconFolderPlus size={40} />
            <p>Click to Choose File or Folder</p>
          </div>
        </div>

        <div className="flex gap-2 text-xs">
          <IconInfoCircle
            size={18}
            style={{ color: themeColors[themeColor] }}
          />
          <span style={{ color: themeColors[themeColor] }}>
            Double click folders to open them. Select a file or folder to
            generate AI response.
          </span>
        </div>

        {/* Selected File or Folder Display */}
        {selectedFile && (
          <div>
            <p>Selected File:</p>
            <p className="flex gap-1 text-sm text-green-700 mt-2 truncate border-2 border-green-700 p-2 rounded">
              <IconFile size={20} />
              <span className="font-semibold">
                {selectedFile.originalname || selectedFile.name}
              </span>
            </p>
          </div>
        )}

        {selectedFolderFiles?.folder && (
          <div>
            <p>Selected Folder:</p>
            <div className="mt-4 p-4 bg-gray-200 dark:bg-neutral-800 border-2 border-green-700 rounded text-sm">
              <div className="flex gap-2 text-green-700 font-bold">
                <IconFolder size={20} />
                {selectedFolderFiles.folder.name || (
                  <span className="text-red-600">[No name]</span>
                )}
              </div>

              {selectedFolderFiles.files?.length > 0 ? (
                <ul className="list-none mt-2 space-y-1">
                  {selectedFolderFiles.files.map((file, idx) => {
                    const answerExists = !!folderGeneratedAnswers[file.fileId];
                    return (
                      <li
                        key={idx}
                        className={`flex gap-1 items-center truncate cursor-pointer ${
                          answerExists
                            ? "text-green-300 hover:underline"
                            : "text-gray-700"
                        }`}
                        onClick={() =>
                          answerExists && handleFileAnswerClick(file)
                        }
                      >
                        <IconFile size={20} />
                        {file.originalname || file.name}
                        {answerExists && (
                          <span className="ml-2 text-green-500 text-xs">
                            ✔ Answer Generated
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 italic text-gray-500">
                  No files in this folder.
                </p>
              )}
            </div>
          </div>
        )}

        {(selectedFile || selectedFolderFiles?.folder) && (
          <>
            {/* Marks Dropdown */}
            {(selectedFolderFiles?.folder ||
              isModelQuestionPaper ||
              (!isModelQuestionPaper && !isSummaryFile)) && (
              <>
                <p className="mt-4 mb-1 font-medium text-sm">Marks:</p>
                {showMarksDropdown && (
                  <div className="relative w-full mb-2">
                    <select
                      className="appearance-none border-2 px-3 py-2 w-full rounded dark:bg-neutral-700 bg-white text-gray-900 dark:text-gray-100 dark:border-neutral-600 transition outline-none shadow-sm"
                      value={selectedMarks}
                      onChange={(e) => setSelectedMarks(e.target.value)}
                    >
                      <option value="">Select Mark Type...</option>
                      {marksOptions.map((mark, idx) => (
                        <option key={idx} value={mark}>
                          {mark}
                        </option>
                      ))}
                    </select>

                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none dark:text-neutral-400">
                      <IconChevronDown size={18} />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Description Box */}
            {(selectedFolderFiles?.folder ||
              (!isModelQuestionPaper && isSummaryFile) ||
              (!isModelQuestionPaper && !isSummaryFile)) && (
              <div className="mt-2">
                <label className="block text-sm font-medium mb-4">
                  Description (Keywords)
                </label>
                <textarea
                  className="w-full p-2 rounded border-2 dark:bg-neutral-700 dark:border-neutral-600"
                  rows={3}
                  placeholder="[Optional] Enter description or keywords..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            )}
          </>
        )}

        {/* Theme Picker */}
        <label className="block text-sm font-medium mb-1 mt-4 dark:text-white text-neutral-900">
          Accent Theme:
        </label>
        <div className="grid grid-cols-5 gap-1">
          {Object.entries(themeColors).map(([key, hex]) => (
            <div
              key={key}
              onClick={() => setThemeColor(key)}
              className="w-10 h-10 rounded cursor-pointer relative"
              style={{
                backgroundColor: hex,
                border:
                  themeColor === key
                    ? "2px solid white"
                    : "2px solid transparent",
              }}
            >
              {themeColor === key && (
                <div className="absolute inset-0 flex items-center justify-center text-white text-sm font-bold">
                  ✓
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Generate Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleGenerate}
          disabled={loading}
          style={{ backgroundColor: themeColors[themeColor], color: "white" }}
          className="w-full py-2 rounded font-semibold hover:opacity-90 transition"
        >
          {loading ? `Generating... ${progress}%` : "Generate Answer/Summary"}
        </motion.button>

        {error && <p className="text-red-400">{error}</p>}
      </div>

      {openModal && (
        <ChooseFileModal
          onClose={() => setOpenModal(false)}
          onSelectFile={(file) => {
            setSelectedFile(file);
            setSelectedFolderFiles([]);
            setGeneratedText("");
            handleFileSelect(file);
          }}
          onSelectFolderFiles={({ folder, files }) => {
            setSelectedFolderFiles({ folder, files });
            setSelectedFile(null);
            setGeneratedText("");
            setMarksOptions(["All"]);
            setShowMarksDropdown(true); // Always show dropdown for folder mode
            setDescription("");
          }}
        />
      )}

      <HistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        onSelectHistory={(historyItem) => {
          setSelectedFile({
            originalname: historyItem.filename || "Unnamed File",
          });
          setGeneratedText(historyItem.content);
          setShowHistory(false);
        }}
      />
    </div>
  );
};

export default AnswerGeneratorUI;
