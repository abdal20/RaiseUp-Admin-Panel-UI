import React, { useState, useEffect } from 'react';
import { statsAPI } from '../services/api';
import { FiFileText, FiStar, FiUsers, FiTrendingUp, FiShield, FiClock } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await statsAPI.getPlatformStats();
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (!stats) {
    return (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Failed to load statistics</p>
          <button
              onClick={fetchStats}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: FiUsers,
      color: 'bg-blue-500',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Total Quotes',
      value: stats.totalQuotes,
      icon: FiFileText,
      color: 'bg-green-500',
      bgLight: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      title: 'AI Generated',
      value: stats.aiGeneratedQuotes,
      icon: FiTrendingUp,
      color: 'bg-purple-500',
      bgLight: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      title: 'Manual Quotes',
      value: stats.manualQuotes,
      icon: FiStar,
      color: 'bg-yellow-500',
      bgLight: 'bg-yellow-50',
      textColor: 'text-yellow-600',
    },
    {
      title: 'Total Admins',
      value: stats.totalAdmins,
      icon: FiShield,
      color: 'bg-red-500',
      bgLight: 'bg-red-50',
      textColor: 'text-red-600',
    },
    {
      title: 'Recent Users (30d)',
      value: stats.recentUsers,
      icon: FiClock,
      color: 'bg-indigo-500',
      bgLight: 'bg-indigo-50',
      textColor: 'text-indigo-600',
    },
  ];

  return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-2">Platform overview and statistics</p>
          </div>
          <button
              onClick={fetchStats}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((card, index) => (
              <div
                  key={index}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-gray-600 text-sm font-medium">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {card.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`${card.color} p-4 rounded-lg text-white`}>
                    <card.icon size={24} />
                  </div>
                </div>
              </div>
          ))}
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Quotes by Category
          </h2>
          <div className="space-y-4">
            {stats.quotesByCategory && stats.quotesByCategory.length > 0 ? (
                stats.quotesByCategory
                    .sort((a, b) => b.count - a.count)
                    .map((category) => (
                        <div key={category._id} className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium">
                    {category._id}
                  </span>
                          <div className="flex items-center gap-3 flex-1 ml-4">
                            <div className="flex-1 bg-gray-200 rounded-full h-3 max-w-md">
                              <div
                                  className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
                                  style={{
                                    width: `${(category.count / stats.totalQuotes) * 100}%`,
                                  }}
                              />
                            </div>
                            <span className="text-gray-900 font-bold w-16 text-right">
                      {category.count}
                    </span>
                            <span className="text-gray-500 text-sm w-12 text-right">
                      {((category.count / stats.totalQuotes) * 100).toFixed(1)}%
                    </span>
                          </div>
                        </div>
                    ))
            ) : (
                <p className="text-gray-500 text-center py-4">No data available</p>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Engagement Stats */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Content Breakdown
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b">
                <span className="text-gray-600">AI Generated Content</span>
                <span className="font-bold text-purple-600">
                {((stats.aiGeneratedQuotes / stats.totalQuotes) * 100).toFixed(1)}%
              </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b">
                <span className="text-gray-600">Manual Content</span>
                <span className="font-bold text-green-600">
                {((stats.manualQuotes / stats.totalQuotes) * 100).toFixed(1)}%
              </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Avg Quotes per User</span>
                <span className="font-bold text-blue-600">
                {stats.totalUsers > 0
                    ? (stats.totalQuotes / stats.totalUsers).toFixed(1)
                    : '0'}
              </span>
              </div>
            </div>
          </div>

          {/* Admin Info */}
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg shadow-md p-6 border-2 border-primary-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Platform Health
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-gray-700">System Operational</span>
              </div>
              <div className="flex items-center gap-3">
                <FiShield className="text-primary-600" />
                <span className="text-gray-700">
                {stats.totalAdmins} Active Admin{stats.totalAdmins !== 1 ? 's' : ''}
              </span>
              </div>
              <div className="flex items-center gap-3">
                <FiClock className="text-primary-600" />
                <span className="text-gray-700">
                {stats.recentUsers} New Users (Last 30 Days)
              </span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Overview */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Category Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {stats.quotesByCategory &&
                stats.quotesByCategory.map((category) => (
                    <div
                        key={category._id}
                        className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200 hover:shadow-md transition"
                    >
                      <p className="text-2xl font-bold text-primary-600">
                        {category.count}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{category._id}</p>
                    </div>
                ))}
          </div>
        </div>
      </div>
  );
};

export default Dashboard;
