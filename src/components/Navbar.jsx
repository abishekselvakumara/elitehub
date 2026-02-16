import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Wallet, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/valkaisikkallogos.png';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const navItems = [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/task', name: 'Tasks', icon: CheckSquare },
    { path: '/finance', name: 'Finance', icon: Wallet },
    { path: '/study', name: 'Study', icon: BookOpen },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-[#0A0A0A] border-b border-[#2A2A2A] fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img src={logo} alt="Valkaisikkal" className="h-14 w-auto" />
            <span className="font-medium text-[#EDEDED]">Life Hub</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-[#2A2A2A] text-[#EDEDED]'
                      : 'text-[#9A9A9A] hover:text-[#EDEDED] hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Username Dropdown */}
          {user && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setOpen(!open)}
                className="text-[#EDEDED] bg-[#1A1A1A] px-4 py-2 rounded-md text-sm hover:bg-[#2A2A2A] transition"
              >
                {user.username}
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-32 bg-[#1A1A1A] border border-[#2A2A2A] rounded-md shadow-lg">
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-[#2A2A2A]"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
