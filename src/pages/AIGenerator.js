import React, { useState } from 'react';
import { aiAPI, quotesAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiZap, FiSave } from 'react-icons/fi';

const AIGenerator = () => {
  const [topic, setTopic] = useState('');
  const [mood, setMood] = useState('inspirational');
  const [category, setCategory] = useState('Motivation');
  const [generatedQuote, setGeneratedQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const moods = [
    'inspirational',
    'motivational',
    'philosophical',
    'uplifting',
    'thoughtful',
    'powerful',
    'encouraging',
  ];

  const categories = [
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

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setGeneratedQuote(null);

    try {
      const response = await aiAPI.generateQuote({ topic, mood });
      setGeneratedQuote(response.data);
      toast.success('Quote generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to generate quote');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedQuote) return;

    setSaving(true);
    try {
      await quotesAPI.create({
        text: generatedQuote.text,
        author: generatedQuote.author,
        category: category,
        isAIGenerated: true,
      });
      toast.success('Quote saved successfully!');
      setGeneratedQuote(null);
      setTopic('');
    } catch (error) {
      toast.error('Failed to save quote');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Quote Generator</h1>
        <p className="text-gray-600 mt-2">
          Generate inspiring quotes using AI powered by Claude
        </p>
      </div>

      {/* Generator Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleGenerate} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              placeholder="e.g., success, perseverance, innovation..."
            />
            <p className="mt-2 text-sm text-gray-500">
              What should the quote be about?
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mood
            </label>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            >
              {moods.map((m) => (
                <option key={m} value={m}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </option>
              ))}
            </select>
            <p className="mt-2 text-sm text-gray-500">
              Set the tone of the quote
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category (for saving)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiZap />
            {loading ? 'Generating...' : 'Generate Quote'}
          </button>
        </form>
      </div>

      {/* Generated Quote Display */}
      {generatedQuote && (
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg shadow-md p-8 border-2 border-primary-200">
          <div className="text-center mb-6">
            <span className="inline-block px-3 py-1 bg-primary-600 text-white text-xs rounded-full mb-4">
              AI Generated
            </span>
          </div>

          <blockquote className="text-center">
            <p className="text-2xl text-gray-800 italic mb-4">
              "{generatedQuote.text}"
            </p>
            <footer className="text-lg text-gray-600">
              — {generatedQuote.author}
            </footer>
          </blockquote>

          <div className="mt-8 flex gap-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSave />
              {saving ? 'Saving...' : 'Save to Collection'}
            </button>
            <button
              onClick={() => setGeneratedQuote(null)}
              className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3">Tips for Best Results:</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>• Be specific with your topic for more relevant quotes</li>
          <li>• Try different moods to get varied perspectives</li>
          <li>• Experiment with abstract concepts like "transformation" or "courage"</li>
          <li>• Generated quotes are cached to improve performance</li>
        </ul>
      </div>

      {/* Recent Generations */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          How It Works
        </h3>
        <div className="space-y-3 text-gray-700">
          <p>
            This AI generator uses Claude (Anthropic's AI) to create unique,
            thoughtful quotes based on your input.
          </p>
          <p>
            The system considers your chosen topic and mood to generate quotes
            that are both meaningful and contextually appropriate.
          </p>
          <p className="text-sm text-gray-600">
            <strong>Note:</strong> Rate limited to 10 requests per minute to
            ensure fair usage.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIGenerator;
