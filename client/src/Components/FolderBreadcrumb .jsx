import React from 'react';
import { Link } from 'react-router-dom';

const FolderBreadcrumb = ({ folder, allFolders }) => {
  // Helper function to get the full path array
  const getFolderPathArray = (folder, allFolders) => {
    const path = [];
    let current = folder;

    while (current) {
      path.unshift(current); // Push the folder object into the path array
      current = allFolders.find(f => f._id === current.parent); // Move to the parent folder
    }

    return path; // Return the full path array from root to current folder
  };

  // Get the full folder path array
  const path = getFolderPathArray(folder, allFolders);

  return (
    <div className="text-sm text-gray-700 dark:text-gray-300 flex flex-wrap items-center gap-1 font-scustoms">
      <Link to="/" className="hover:underline text-[#6F1AB6] dark:text-[#6F1AB6]">Home</Link>
      <span className='text-[#6F1AB6]'>/</span>
      <Link to="/documents" className="hover:underline text-[#6F1AB6] dark:text-[#6F1AB6]">My Docs</Link>
      <span className='text-[#6F1AB6]'>/</span>
      {path.map((folderItem, idx) => (
        <span key={folderItem._id} className="flex items-center gap-1">
          <Link to={`/folder/${folderItem._id}`} className="hover:underline text-[#6F1AB6] dark:text-[#6F1AB6]">
            {folderItem.name}
          </Link>
          {idx < path.length - 1 && <span className='text-[#6F1AB6]'>/</span>}
        </span>
      ))}
    </div>
  );
};

export default FolderBreadcrumb;
