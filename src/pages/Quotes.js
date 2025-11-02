import React, { useState, useEffect } from 'react';
import { quotesAPI, adminQuotesAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiStar,
  FiSearch,
  FiFilter,
  FiZap,
  FiUser,
} from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const Quotes = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('my'); // 'my' or 'all'
  const { isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    text: '',
    author: '',
    category: 'Motivation',
  });

  const categories = [
    'All',
    'Motivation',
    'Success',
    'Life',
    'Dreams',
    'Innovation',
    'Perseverance',
    'Resilience',
    'Leadership',
    'Wisdom',
  ];

  useEffect(() => {
    fetchQuotes();
  }, [selectedCategory, viewMode]);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const params = selectedCategory !== 'All' ? { category: selectedCategory } : {};

      let response;
      if (viewMode === 'all' && isAdmin) {
        response = await adminQuotesAPI.getAllQuotes(params);
      } else {
        response = await quotesAPI.getAll(params);
      }

      setQuotes(response.data.quotes || []);
    } catch (error) {
      toast.error('Failed to fetch quotes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingQuote) {
        await quotesAPI.update(editingQuote._id, formData);
        toast.success('Quote updated successfully');
      } else {
        await quotesAPI.create(formData);
        toast.success('Quote created successfully');
      }
      setShowModal(false);
      setEditingQuote(null);
      setFormData({ text: '', author: '', category: 'Motivation' });
      fetchQuotes();
    } catch (error) {
      toast.error('Operation failed');
      console.error(error);
    }
  };

  const handleEdit = (quote) => {
    setEditingQuote(quote);
    setFormData({
      text: quote.text,
      author: quote.author,
      category: quote.category,
    });
    setShowModal(true);
  };

  const handleDelete = async (quote) => {
    const confirmMsg = viewMode === 'all'
        ? `Delete this quote by ${quote.userId?.name || 'user'}?`
        : 'Are you sure you want to delete this quote?';

    if (window.confirm(confirmMsg)) {
      try {
        if (viewMode === 'all' && isAdmin) {
          await adminQuotesAPI.deleteQuote(quote._id);
        } else {
          await quotesAPI.delete(quote._id);
        }
        toast.success('Quote deleted successfully');
        fetchQuotes();
      } catch (error) {
        toast.error('Failed to delete quote');
        console.error(error);
      }
    }
  };

  const handleToggleFavorite = async (id) => {
    if (viewMode === 'all') {
      toast.info('Cannot favorite quotes in "All Quotes" view');
      return;
    }

    try {
      await quotesAPI.toggleFavorite(id);
      fetchQuotes();
    } catch (error) {
      toast.error('Failed to toggle favorite');
      console.error(error);
    }
  };

  const filteredQuotes = quotes.filter(
      (quote) =>
          quote.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
          quote.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner text="Loading quotes..." />;
  }

  return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quotes Management</h1>
            <p className="text-gray-600 mt-2">
              {viewMode === 'all' ? 'All platform quotes' : 'Manage your motivational quotes'}
            </p>
          </div>
          <button
              onClick={() => {
                setEditingQuote(null);
                setFormData({ text: '', author: '', category: 'Motivation' });
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <FiPlus />
            Add Quote
          </button>
        </div>

        {/* View Mode Toggle (Admin Only) */}
        {isAdmin && (
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">View:</span>
                <div className="flex gap-2">
                  <button
                      onClick={() => setViewMode('my')}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                          viewMode === 'my'
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                  >
                    My Quotes
                  </button>
                  <button
                      onClick={() => setViewMode('all')}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                          viewMode === 'all'
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                  >
                    All Quotes
                  </button>
                </div>
              </div>
            </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                  type="text"
                  placeholder="Search quotes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <FiFilter className="text-gray-400" />
              <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold text-gray-900">{quotes.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">AI Generated</p>
            <p className="text-2xl font-bold text-purple-600">
              {quotes.filter((q) => q.isAIGenerated).length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Manual</p>
            <p className="text-2xl font-bold text-green-600">
              {quotes.filter((q) => !q.isAIGenerated).length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Favorites</p>
            <p className="text-2xl font-bold text-yellow-600">
              {quotes.filter((q) => q.isFavorite).length}
            </p>
          </div>
        </div>

        {/* Quotes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuotes.map((quote) => (
              <div
                  key={quote._id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-2 flex-wrap">
                <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                  {quote.category}
                </span>
                    {quote.isAIGenerated && (
                        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded flex items-center gap-1">
                    <FiZap size={10} />
                    AI
                  </span>
                    )}
                    {viewMode === 'all' && quote.userId && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded flex items-center gap-1">
                    <FiUser size={10} />
                          {quote.userId.name || quote.userId.email}
                  </span>
                    )}
                  </div>
                  {viewMode === 'my' && (
                      <button
                          onClick={() => handleToggleFavorite(quote._id)}
                          className={`${
                              quote.isFavorite ? 'text-yellow-500' : 'text-gray-400'
                          } hover:text-yellow-500 transition`}
                      >
                        <FiStar fill={quote.isFavorite ? 'currentColor' : 'none'} />
                      </button>
                  )}
                </div>

                <p className="text-gray-800 italic mb-3">"{quote.text}"</p>
                <p className="text-sm text-gray-600 mb-4">— {quote.author}</p>

                <div className="flex gap-2">
                  {viewMode === 'my' && (
                      <button
                          onClick={() => handleEdit(quote)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                      >
                        <FiEdit2 size={16} />
                        Edit
                      </button>
                  )}
                  <button
                      onClick={() => handleDelete(quote)}
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition ${
                          viewMode === 'my' ? '' : 'w-full'
                      }`}
                  >
                    <FiTrash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
          ))}
        </div>

        {filteredQuotes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No quotes found</p>
            </div>
        )}

        {/* Modal */}
        {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4">
                  {editingQuote ? 'Edit Quote' : 'Add New Quote'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quote Text
                    </label>
                    <textarea
                        value={formData.text}
                        onChange={(e) =>
                            setFormData({ ...formData, text: e.target.value })
                        }
                        required
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                        placeholder="Enter quote text..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Author
                    </label>
                    <input
                        type="text"
                        value={formData.author}
                        onChange={(e) =>
                            setFormData({ ...formData, author: e.target.value })
                        }
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                        placeholder="Author name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                        value={formData.category}
                        onChange={(e) =>
                            setFormData({ ...formData, category: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    >
                      {categories.filter((cat) => cat !== 'All').map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                        type="button"
                        onClick={() => {
                          setShowModal(false);
                          setEditingQuote(null);
                        }}
                        className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                    >
                      {editingQuote ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  );
};

export default Quotes;
