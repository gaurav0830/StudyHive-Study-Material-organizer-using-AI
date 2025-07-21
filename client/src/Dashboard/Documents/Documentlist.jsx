import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import DropdownButtons from "../Documents/DropdownButtons"
import {
  IconFile,
  IconDotsVertical,
  IconX,
  IconChevronRight,
  IconCopy,
  IconShare,
} from "@tabler/icons-react";
import FileManager from "./FileManager"
import toast from 'react-hot-toast';

const Documentlist = () => {
  const [files, setFiles] = useState([]);
 
  return (
    <div className="p-2 space-y-4">
      <h2 className="text-2xl md:text-3xl font-customs text-[#6F1AB6]">My Docs</h2>
      <FileManager/>
    </div>
  );
};

export default Documentlist;
