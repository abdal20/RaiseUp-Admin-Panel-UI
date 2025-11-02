import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('🔐 Attempting login with:', email);
    console.log('📡 API URL:', process.env.REACT_APP_API_URL || 'http://localhost:3000/api');

    try {
      const result = await login(email, password);

      console.log('✅ Login result:', result);

      if (result.success) {
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        const errorMsg = result.error || 'Login failed';
        setError(errorMsg);
        toast.error(errorMsg);
        console.error('❌ Login failed:', errorMsg);
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      const errorMsg = err.response?.data?.error || err.message || 'An unexpected error occurred';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              RiseUp+ Admin
            </h1>
            <p className="text-gray-600">Sign in to manage your quotes</p>
          </div>

          {/* Connection Status */}
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
            <p className="text-blue-800">
              <strong>Backend:</strong> {process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}
            </p>
          </div>

          {/* Error Display */}
          {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <FiAlertCircle className="text-red-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-800">
                  <strong>Error:</strong> {error}
                </div>
              </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    placeholder="••••••••"
                />
              </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                  <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Signing in...
              </span>
              ) : (
                  'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600 space-y-2">
            <p>Use your registered credentials from the backend</p>
            <details className="text-left">
              <summary className="cursor-pointer text-primary-600 hover:text-primary-700">
                Troubleshooting Tips
              </summary>
              <div className="mt-2 p-3 bg-gray-50 rounded text-xs space-y-1">
                <p>✓ Check backend is running</p>
                <p>✓ Verify API URL in .env file</p>
                <p>✓ Open browser console (F12)</p>
                <p>✓ Check for CORS errors</p>
                <p>✓ Test backend: curl {process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/health</p>
              </div>
            </details>
          </div>
        </div>
      </div>
  );
};

export default Login;
