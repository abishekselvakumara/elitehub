import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Wallet, BookOpen, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/valkaisikkallogos.png';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const navItems = [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/task', name: 'Tasks', icon: CheckSquare },
    { path: '/finance', name: 'Finance', icon: Wallet },
    { path: '/study', name: 'Study', icon: BookOpen },
  ];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setOpen(false);
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-[#0A0A0A] border-b border-[#2A2A2A] fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img src={logo} alt="Valkaisikkal" className="h-10 w-auto md:h-14" />
            <span className="font-medium text-[#EDEDED] text-sm md:text-base">Life Hub</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm transition-all duration-200 ${
                    active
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

          {/* Right side - User & Mobile Menu Button */}
          <div className="flex items-center space-x-3">
            {/* Username Dropdown - Desktop */}
            {user && (
              <div className="hidden md:block relative" ref={dropdownRef}>
                <button
                  onClick={() => setOpen(!open)}
                  className="text-[#EDEDED] bg-[#1A1A1A] px-4 py-2 rounded-md text-sm hover:bg-[#2A2A2A] transition flex items-center space-x-1"
                >
                  <span className="truncate max-w-[100px]">{user.username}</span>
                  <span className={`text-[#6A6A6A] text-xs transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
                </button>

                {open && (
                  <div className="absolute right-0 mt-2 w-40 bg-[#1A1A1A] border border-[#2A2A2A] rounded-md shadow-lg overflow-hidden">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-[#2A2A2A] transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#9A9A9A] hover:text-[#EDEDED] hover:bg-[#1A1A1A] rounded-lg transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div 
          ref={mobileMenuRef}
          className="md:hidden bg-[#0F0F0F] border-t border-[#2A2A2A] py-2 px-4 absolute w-full shadow-xl"
        >
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                    active
                      ? 'bg-[#2A2A2A] text-[#EDEDED]'
                      : 'text-[#9A9A9A] hover:text-[#EDEDED] hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{item.name}</span>
                  
                  {/* Active indicator dot */}
                  {active && (
                    <span className="ml-auto w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Mobile User Section */}
          {user && (
            <div className="mt-4 pt-4 border-t border-[#2A2A2A]">
              <div className="px-4 py-2">
                <p className="text-xs text-[#6A6A6A] mb-1">Logged in as</p>
                <p className="text-sm text-[#EDEDED] font-medium truncate">{user.username}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full mt-2 px-4 py-3 text-left text-sm text-red-400 hover:bg-[#1A1A1A] rounded-lg transition-colors flex items-center space-x-2"
              >
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Quick tip for mobile */}
          <div className="mt-4 px-4 py-2 bg-[#0A0A0A] rounded-lg">
            <p className="text-[10px] text-[#6A6A6A]">
              Swipe right to navigate • Tap menu to close
            </p>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;