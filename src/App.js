import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Quotes from './pages/Quotes';
import Users from './pages/Users';
import AIGenerator from './pages/AIGenerator';
import BulkImport from './pages/BulkImport';
import ConnectionTest from './pages/ConnectionTest';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/test-connection" element={<ConnectionTest />} />

            <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-gray-100">
                      <Navbar toggleSidebar={toggleSidebar} />
                      <div className="flex">
                        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
                        <main className="flex-1 p-6 lg:ml-0">
                          <Routes>
                            <Route path="/" element={<Navigate to="/dashboard" replace />} />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/quotes" element={<Quotes />} />
                            <Route path="/users" element={<Users />} />
                            <Route path="/ai-generator" element={<AIGenerator />} />
                            <Route path="/bulk-import" element={<BulkImport />} />
                            <Route path="*" element={<Navigate to="/dashboard" replace />} />
                          </Routes>
                        </main>
                      </div>
                    </div>
                  </ProtectedRoute>
                }
            />
          </Routes>

          <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
          />
        </BrowserRouter>
      </AuthProvider>
  );
}

export default App;
