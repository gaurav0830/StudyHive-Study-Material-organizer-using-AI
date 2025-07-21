import { IconBell, IconHelpCircle } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get('http://localhost:6005/login/success', { withCredentials: true })
      .then(res => setUser(res.data.user))
      .catch(() => navigate('/'));
  }, []);

  const avatarUrl =
    user?.image && user.image.trim() !== ""
      ? user.image
      : `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=6F1AB6&color=fff`;

  return (
    <div className="fixed top-0 left-0 w-full -z-1 bg-white border-b border-gray-300 shadow">
      <div className="pl-[60px] pr-4 sm:pr-6 lg:pr-8 transition-all duration-300"> {/* Adjust left padding */}
        <div className="flex items-center justify-between h-16">

          <div className="ml-auto flex items-center gap-4">
            <button className="text-gray-600 hover:text-purple-600" aria-label="Help">
              <IconHelpCircle size={22} />
            </button>
            <button className="text-gray-600 hover:text-purple-600 relative" aria-label="Notifications">
              <IconBell size={22} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full ring-1 ring-white" />
            </button>
            <img
              src={avatarUrl}
              alt="User Avatar"
              className="w-10 h-10 rounded-full object-cover border"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
