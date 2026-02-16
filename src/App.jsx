import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home';
import Task from './pages/Task';
import Finance from './pages/Finance';
import Study from './pages/Study';
import Login from './pages/Login';
import Register from './pages/Register';
import PrivateRoute from './components/PrivateRoute';
import { AuthProvider } from './context/AuthContext';
import React from 'react';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-[#0A0A0A] overflow-x-hidden">
          <Routes>

            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <>
                    <Navbar />
                    <Home />
                  </>
                </PrivateRoute>
              }
            />

            <Route
              path="/task"
              element={
                <PrivateRoute>
                  <>
                    <Navbar />
                    <Task />
                  </>
                </PrivateRoute>
              }
            />

            <Route
              path="/finance"
              element={
                <PrivateRoute>
                  <>
                    <Navbar />
                    <Finance />
                  </>
                </PrivateRoute>
              }
            />

            <Route
              path="/study"
              element={
                <PrivateRoute>
                  <>
                    <Navbar />
                    <Study />
                  </>
                </PrivateRoute>
              }
            />

          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
