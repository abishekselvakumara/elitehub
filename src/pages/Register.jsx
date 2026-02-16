import { useState } from "react";
import api from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import React from "react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password
      });

      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    if (!password) return { text: '', color: '' };
    if (password.length < 6) return { text: 'Too short', color: 'text-red-500' };
    if (password.length < 8) return { text: 'Weak', color: 'text-red-500' };
    if (/[!@#$%^&*]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { text: 'Strong', color: 'text-green-500' };
    }
    return { text: 'Medium', color: 'text-yellow-500' };
  };

  const getStrengthBarColor = (index) => {
    if (!password) return 'bg-[#2A2A2A]';
    if (password.length < 6) return 'bg-red-500';
    
    if (index === 0) {
      return password.length >= 6 ? 'bg-green-500' : 'bg-red-500';
    }
    if (index === 1) {
      if (password.length >= 8) return 'bg-green-500';
      if (password.length >= 6) return 'bg-yellow-500';
      return 'bg-red-500';
    }
    if (index === 2) {
      if (/[!@#$%^&*]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
        return 'bg-green-500';
      }
      if (password.length >= 8) return 'bg-yellow-500';
      return 'bg-red-500';
    }
    return 'bg-[#2A2A2A]';
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-3">
      {/* Animated background elements - smaller and more subtle */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-green-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Register Card - reduced size */}
      <div className="relative bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl shadow-2xl p-5 w-full max-w-sm">
        {/* Header - smaller */}
        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold text-[#EDEDED] mb-1">
            Create Account
          </h1>
          <p className="text-xs text-[#6A6A6A]">
            Join us to start managing your tasks and finances
          </p>
        </div>

        {/* Error Message - smaller */}
        {error && (
          <div className="mb-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-red-500 text-xs text-center">{error}</p>
          </div>
        )}

        {/* Register Form - reduced spacing */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Name Field */}
          <div>
            <label className="block text-xs font-medium text-[#9A9A9A] mb-1">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#4A4A4A] text-sm focus:outline-none focus:border-green-500 transition-colors"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-xs font-medium text-[#9A9A9A] mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#4A4A4A] text-sm focus:outline-none focus:border-green-500 transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-medium text-[#9A9A9A] mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="Create a password (min. 6 characters)"
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#4A4A4A] text-sm focus:outline-none focus:border-green-500 transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {/* Confirm Password Field */}
          <div>
            <label className="block text-xs font-medium text-[#9A9A9A] mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Confirm your password"
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#4A4A4A] text-sm focus:outline-none focus:border-green-500 transition-colors"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {/* Password Strength Indicator - compact */}
          {password && (
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <div className={`h-1 w-1/3 rounded-full transition-colors duration-300 ${getStrengthBarColor(0)}`} />
                <div className={`h-1 w-1/3 rounded-full transition-colors duration-300 ${getStrengthBarColor(1)}`} />
                <div className={`h-1 w-1/3 rounded-full transition-colors duration-300 ${getStrengthBarColor(2)}`} />
              </div>
              <div className="flex items-center justify-between">
                <p className={`text-[10px] ${strength.color} font-medium`}>
                  Strength: {strength.text}
                </p>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    <span className="text-[8px] text-[#6A6A6A]">Weak</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
                    <span className="text-[8px] text-[#6A6A6A]">Med</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    <span className="text-[8px] text-[#6A6A6A]">Strong</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Terms - compact */}
          <div className="flex items-start">
            {/* <input
              type="checkbox"
              className="mt-0.5 w-3 h-3 bg-[#0A0A0A] border border-[#2A2A2A] rounded text-green-500 focus:ring-green-500 focus:ring-offset-0"
              required
            /> */}
            {/* <span className="ml-1.5 text-[10px] text-[#6A6A6A] leading-tight">
              I agree to the{' '}
              <a href="#" className="text-green-500 hover:text-green-400 transition-colors">
                Terms
              </a>{' '}
              &{' '}
              <a href="#" className="text-green-500 hover:text-green-400 transition-colors">
                Privacy
              </a>
            </span> */}
          </div>

          {/* Register Button - smaller */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white font-medium py-2 px-3 rounded-lg hover:bg-green-700 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-[#0F0F0F] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </span>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Login Link - compact */}
        <div className="mt-4 text-center">
          <p className="text-xs text-[#6A6A6A]">
            Already have an account?{' '}
            <Link 
              to="/login" 
              className="text-green-500 hover:text-green-400 font-medium transition-colors text-xs"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}