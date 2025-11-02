import React, { useState } from 'react';
import { quotesAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiUpload, FiDownload, FiDatabase, FiAlertCircle, FiCheck } from 'react-icons/fi';

const BulkImport = () => {
    const [importing, setImporting] = useState(false);
    const [previewData, setPreviewData] = useState([]);
    const [importStats, setImportStats] = useState(null);
    const [apiImporting, setApiImporting] = useState(false);
    const [duplicateStats, setDuplicateStats] = useState(null);

    // ===== NEW: Fetch existing quotes to check for duplicates =====
    const fetchExistingQuotes = async () => {
        try {
            const response = await quotesAPI.getAll();
            return response.quotes || [];
        } catch (error) {
            console.error('Error fetching existing quotes:', error);
            return [];
        }
    };

    // ===== NEW: Check if quote is duplicate =====
    const isDuplicate = (newQuote, existingQuotes) => {
        return existingQuotes.some(existing => {
            // Normalize text for comparison (trim, lowercase, remove extra spaces)
            const normalizeText = (text) => text.trim().toLowerCase().replace(/\s+/g, ' ');

            const existingText = normalizeText(existing.text);
            const newText = normalizeText(newQuote.text);
            const existingAuthor = normalizeText(existing.author);
            const newAuthor = normalizeText(newQuote.author);

            // Check exact match of text and author
            if (existingText === newText && existingAuthor === newAuthor) {
                return true;
            }

            // Check if texts are very similar (>90% match)
            const similarity = calculateSimilarity(existingText, newText);
            if (similarity > 0.9 && existingAuthor === newAuthor) {
                return true;
            }

            return false;
        });
    };

    // ===== NEW: Calculate text similarity (Levenshtein distance) =====
    const calculateSimilarity = (str1, str2) => {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;

        if (longer.length === 0) return 1.0;

        const editDistance = levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    };

    // ===== NEW: Levenshtein distance algorithm =====
    const levenshteinDistance = (str1, str2) => {
        const matrix = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    };

    // Handle CSV/JSON file upload with duplicate checking
    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const fileType = file.name.split('.').pop().toLowerCase();

        try {
            const text = await file.text();
            let quotes = [];

            if (fileType === 'json') {
                quotes = JSON.parse(text);
            } else if (fileType === 'csv') {
                quotes = parseCSV(text);
            } else {
                toast.error('Unsupported file type. Please use CSV or JSON.');
                return;
            }

            // Validate quotes
            const validQuotes = quotes.filter(q => q.text && q.author);

            // ===== NEW: Check for duplicates =====
            toast.info('Checking for duplicates...');
            const existingQuotes = await fetchExistingQuotes();

            const uniqueQuotes = [];
            const duplicates = [];

            validQuotes.forEach(quote => {
                if (isDuplicate(quote, existingQuotes) || isDuplicate(quote, uniqueQuotes)) {
                    duplicates.push(quote);
                } else {
                    uniqueQuotes.push(quote);
                }
            });

            setPreviewData(uniqueQuotes);
            setDuplicateStats({
                total: validQuotes.length,
                unique: uniqueQuotes.length,
                duplicates: duplicates.length,
                duplicateList: duplicates
            });

            if (duplicates.length > 0) {
                toast.warning(`Found ${duplicates.length} duplicate(s). Showing only unique quotes.`);
            } else {
                toast.success(`Loaded ${uniqueQuotes.length} unique quotes for preview`);
            }
        } catch (error) {
            toast.error('Failed to parse file. Check format.');
            console.error(error);
        }
    };

    // Parse CSV to array of quote objects with better error handling
    const parseCSV = (csv) => {
        const lines = csv.split('\n').filter(line => line.trim());
        if (lines.length === 0) return [];

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));

        return lines.slice(1).map((line, index) => {
            try {
                // Handle quoted values with commas inside
                const values = [];
                let currentValue = '';
                let insideQuotes = false;

                for (let i = 0; i < line.length; i++) {
                    const char = line[i];
                    if (char === '"' || char === "'") {
                        insideQuotes = !insideQuotes;
                    } else if (char === ',' && !insideQuotes) {
                        values.push(currentValue.trim().replace(/^["']|["']$/g, ''));
                        currentValue = '';
                    } else {
                        currentValue += char;
                    }
                }
                values.push(currentValue.trim().replace(/^["']|["']$/g, ''));

                const quote = {};

                headers.forEach((header, index) => {
                    const value = values[index] || '';
                    if (header === 'text' || header === 'quote') {
                        quote.text = value;
                    } else if (header === 'author') {
                        quote.author = value;
                    } else if (header === 'category') {
                        quote.category = value || 'Motivation';
                    }
                });

                // Validate required fields
                if (!quote.text || !quote.author) {
                    console.warn(`Skipping line ${index + 2}: missing text or author`);
                    return null;
                }

                return quote;
            } catch (error) {
                console.error(`Error parsing line ${index + 2}:`, error);
                return null;
            }
        }).filter(quote => quote !== null);
    };

    // Valid categories that match backend
    const validCategories = [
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

    // Map category to valid category (case-insensitive, with fallbacks)
    const mapCategory = (category) => {
        if (!category) return 'Motivation';

        const normalized = category.trim();

        // Check exact match (case-insensitive)
        const exactMatch = validCategories.find(
            cat => cat.toLowerCase() === normalized.toLowerCase()
        );
        if (exactMatch) return exactMatch;

        // Try to find partial match
        const partialMatch = validCategories.find(
            cat => cat.toLowerCase().includes(normalized.toLowerCase()) ||
                normalized.toLowerCase().includes(cat.toLowerCase())
        );
        if (partialMatch) return partialMatch;

        // Default fallback
        return 'Motivation';
    };

    // Validate quote before sending to backend
    const validateQuote = (quote) => {
        if (!quote.text || quote.text.trim().length === 0) {
            return { valid: false, error: 'Missing quote text' };
        }
        if (!quote.author || quote.author.trim().length === 0) {
            return { valid: false, error: 'Missing author' };
        }
        if (quote.text.length > 500) {
            return { valid: false, error: 'Quote text too long (max 500 characters)' };
        }
        return { valid: true };
    };

    // Import previewed quotes with better error handling
    const handleImport = async () => {
        if (previewData.length === 0) {
            toast.error('No quotes to import');
            return;
        }

        setImporting(true);
        let successful = 0;
        let failed = 0;
        const failedQuotes = [];

        try {
            // Process in batches of 5 to avoid overwhelming backend
            const batchSize = 5;
            for (let i = 0; i < previewData.length; i += batchSize) {
                const batch = previewData.slice(i, i + batchSize);

                await Promise.all(batch.map(async (quote) => {
                    try {
                        // Validate quote
                        const validation = validateQuote(quote);
                        if (!validation.valid) {
                            failed++;
                            failedQuotes.push({ quote, error: validation.error });
                            return;
                        }

                        // Map category to valid category
                        const mappedCategory = mapCategory(quote.category);

                        // Create quote
                        await quotesAPI.create({
                            text: quote.text.trim(),
                            author: quote.author.trim(),
                            category: mappedCategory,
                            isAIGenerated: false,
                            isPublic: true,
                        });
                        successful++;
                    } catch (error) {
                        failed++;
                        failedQuotes.push({
                            quote,
                            error: error.response?.data?.error || error.message
                        });
                    }
                }));
            }

            setImportStats({
                successful,
                failed,
                total: previewData.length,
                failedQuotes
            });

            if (successful > 0) {
                toast.success(`Successfully imported ${successful} quote(s)!`);
            }
            if (failed > 0) {
                toast.error(`Failed to import ${failed} quote(s). Check details below.`);
            }

            // Clear preview after import
            setPreviewData([]);
            setDuplicateStats(null);
        } catch (error) {
            toast.error('Import failed. Please try again.');
            console.error(error);
        } finally {
            setImporting(false);
        }
    };

    // Import from Quotable API with duplicate checking
    const handleAPIImport = async (count) => {
        setApiImporting(true);
        let successful = 0;
        let failed = 0;
        let duplicates = 0;

        try {
            toast.info(`Fetching ${count} quotes from Quotable API...`);

            // ===== NEW: Fetch existing quotes first =====
            const existingQuotes = await fetchExistingQuotes();

            const response = await fetch(`https://api.quotable.io/quotes/random?limit=${count}`);
            const quotes = await response.json();

            for (const quote of quotes) {
                try {
                    const quoteData = {
                        text: quote.content,
                        author: quote.author,
                        category: mapApiTagToCategory(quote.tags[0] || '')
                    };

                    // ===== NEW: Check for duplicates before importing =====
                    if (isDuplicate(quoteData, existingQuotes)) {
                        duplicates++;
                        continue; // Skip duplicate
                    }

                    await quotesAPI.create({
                        ...quoteData,
                        isAIGenerated: false,
                        isPublic: true,
                    });

                    // Add to existing quotes to prevent duplicates within the same batch
                    existingQuotes.push(quoteData);
                    successful++;
                } catch (error) {
                    failed++;
                    console.error('Failed to import quote:', error);
                }
            }

            setImportStats({
                successful,
                failed,
                duplicates, // NEW: Track duplicates
                total: quotes.length
            });

            if (successful > 0) {
                toast.success(`Imported ${successful} unique quote(s)!`);
            }
            if (duplicates > 0) {
                toast.warning(`Skipped ${duplicates} duplicate(s)`);
            }
            if (failed > 0) {
                toast.error(`Failed to import ${failed} quote(s)`);
            }
        } catch (error) {
            toast.error('Failed to fetch quotes from API');
            console.error(error);
        } finally {
            setApiImporting(false);
        }
    };

    // Map Quotable API tags to our categories
    const mapApiTagToCategory = (tag) => {
        const tagMap = {
            'inspirational': 'Motivation',
            'motivational': 'Motivation',
            'success': 'Success',
            'life': 'Life',
            'dream': 'Dreams',
            'technology': 'Innovation',
            'wisdom': 'Wisdom',
            'famous-quotes': 'Wisdom',
            'philosophy': 'Wisdom',
            'leadership': 'Leadership',
        };

        return tagMap[tag.toLowerCase()] || 'Motivation';
    };

    // Download CSV template
    const downloadTemplate = () => {
        const csvContent = 'text,author,category\n"The only way to do great work is to love what you do","Steve Jobs","Success"\n"Life is what happens to you while you\'re busy making other plans","John Lennon","Life"';
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'quotes_template.csv';
        a.click();
    };

    // Download JSON template
    const downloadJSONTemplate = () => {
        const jsonContent = JSON.stringify([
            {
                text: "The only way to do great work is to love what you do",
                author: "Steve Jobs",
                category: "Success"
            },
            {
                text: "Life is what happens to you while you're busy making other plans",
                author: "John Lennon",
                category: "Life"
            }
        ], null, 2);

        const blob = new Blob([jsonContent], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'quotes_template.json';
        a.click();
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Import Stats */}
            {importStats && (
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <FiCheck className="text-green-600" />
                        Import Results
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-sm text-blue-600 font-medium">Total</p>
                            <p className="text-2xl font-bold text-blue-900">{importStats.total}</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                            <p className="text-sm text-green-600 font-medium">Successful</p>
                            <p className="text-2xl font-bold text-green-900">{importStats.successful}</p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg">
                            <p className="text-sm text-orange-600 font-medium">Duplicates</p>
                            <p className="text-2xl font-bold text-orange-900">{importStats.duplicates || 0}</p>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg">
                            <p className="text-sm text-red-600 font-medium">Failed</p>
                            <p className="text-2xl font-bold text-red-900">{importStats.failed}</p>
                        </div>
                    </div>

                    {importStats.failedQuotes && importStats.failedQuotes.length > 0 && (
                        <div className="mt-4">
                            <h4 className="font-medium text-gray-900 mb-2">Failed Quotes:</h4>
                            <div className="max-h-60 overflow-y-auto space-y-2">
                                {importStats.failedQuotes.map((item, index) => (
                                    <div key={index} className="bg-red-50 p-3 rounded border border-red-200">
                                        <p className="text-sm text-gray-700">"{item.quote.text}"</p>
                                        <p className="text-xs text-red-600 mt-1">Error: {item.error}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        onClick={() => setImportStats(null)}
                        className="mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    >
                        Close
                    </button>
                </div>
            )}

            {/* Duplicate Stats */}
            {duplicateStats && duplicateStats.duplicates > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                    <h3 className="font-semibold text-orange-900 mb-3 flex items-center gap-2">
                        <FiAlertCircle />
                        Duplicate Detection Results
                    </h3>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                            <p className="text-sm text-orange-600">Total Loaded</p>
                            <p className="text-xl font-bold text-orange-900">{duplicateStats.total}</p>
                        </div>
                        <div>
                            <p className="text-sm text-green-600">Unique</p>
                            <p className="text-xl font-bold text-green-900">{duplicateStats.unique}</p>
                        </div>
                        <div>
                            <p className="text-sm text-red-600">Duplicates Found</p>
                            <p className="text-xl font-bold text-red-900">{duplicateStats.duplicates}</p>
                        </div>
                    </div>
                    {duplicateStats.duplicateList.length > 0 && (
                        <details className="mt-3">
                            <summary className="cursor-pointer text-sm font-medium text-orange-800 hover:text-orange-900">
                                View Duplicate Quotes ({duplicateStats.duplicateList.length})
                            </summary>
                            <div className="mt-2 max-h-40 overflow-y-auto space-y-2">
                                {duplicateStats.duplicateList.slice(0, 10).map((quote, index) => (
                                    <div key={index} className="bg-white p-2 rounded text-xs">
                                        <p className="text-gray-700 italic">"{quote.text}"</p>
                                        <p className="text-gray-500">— {quote.author}</p>
                                    </div>
                                ))}
                                {duplicateStats.duplicateList.length > 10 && (
                                    <p className="text-xs text-gray-500 text-center py-1">
                                        ... and {duplicateStats.duplicateList.length - 10} more
                                    </p>
                                )}
                            </div>
                        </details>
                    )}
                </div>
            )}

            {/* Method 1: File Upload */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FiUpload />
                    Method 1: Upload CSV/JSON File
                </h2>

                <div className="space-y-4">
                    <div className="flex gap-3">
                        <button
                            onClick={downloadTemplate}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                        >
                            <FiDownload />
                            Download CSV Template
                        </button>
                        <button
                            onClick={downloadJSONTemplate}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                        >
                            <FiDownload />
                            Download JSON Template
                        </button>
                    </div>

                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <input
                            type="file"
                            accept=".csv,.json"
                            onChange={handleFileUpload}
                            className="hidden"
                            id="file-upload"
                        />
                        <label
                            htmlFor="file-upload"
                            className="cursor-pointer flex flex-col items-center"
                        >
                            <FiUpload size={48} className="text-gray-400 mb-3" />
                            <p className="text-gray-600 mb-2">Click to upload CSV or JSON file</p>
                            <p className="text-sm text-gray-500">Automatic duplicate detection included</p>
                        </label>
                    </div>

                    {/* Preview */}
                    {previewData.length > 0 && (
                        <div className="mt-4">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-semibold text-gray-900">
                                    Preview ({previewData.length} unique quotes ready to import)
                                </h3>
                                <button
                                    onClick={handleImport}
                                    disabled={importing}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
                                >
                                    {importing ? 'Importing...' : `Import ${previewData.length} Quotes`}
                                </button>
                            </div>

                            <div className="max-h-96 overflow-y-auto space-y-2">
                                {previewData.slice(0, 10).map((quote, index) => (
                                    <div key={index} className="bg-gray-50 p-3 rounded border border-gray-200">
                                        <p className="text-sm italic text-gray-700">"{quote.text}"</p>
                                        <p className="text-xs text-gray-600 mt-1">
                                            — {quote.author} ({quote.category || 'Motivation'})
                                        </p>
                                    </div>
                                ))}
                                {previewData.length > 10 && (
                                    <p className="text-sm text-gray-500 text-center py-2">
                                        ... and {previewData.length - 10} more
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Method 2: Import from API */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FiDatabase />
                    Method 2: Import from Quote API
                </h2>

                <p className="text-gray-600 mb-4">
                    Automatically fetch random quotes from Quotable API with duplicate prevention
                </p>

                <div className="flex gap-3">
                    <button
                        onClick={() => handleAPIImport(10)}
                        disabled={apiImporting}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                    >
                        {apiImporting ? 'Importing...' : 'Import 10 Quotes'}
                    </button>
                    <button
                        onClick={() => handleAPIImport(20)}
                        disabled={apiImporting}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                    >
                        {apiImporting ? 'Importing...' : 'Import 20 Quotes'}
                    </button>
                    <button
                        onClick={() => handleAPIImport(50)}
                        disabled={apiImporting}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                    >
                        {apiImporting ? 'Importing...' : 'Import 50 Quotes'}
                    </button>
                </div>
            </div>

            {/* Tips & Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                    <FiAlertCircle />
                    Tips & Features
                </h3>
                <div className="space-y-3 text-sm text-blue-800">
                    <div>
                        <p className="font-medium">✨ NEW: Automatic Duplicate Detection</p>
                        <ul className="ml-4 mt-1 space-y-1">
                            <li>• Checks exact text and author matches</li>
                            <li>• Detects similar quotes (>90% match)</li>
                            <li>• Case-insensitive comparison</li>
                            <li>• Prevents duplicates across multiple imports</li>
                        </ul>
                    </div>
                    <div>
                        <p className="font-medium">CSV Format:</p>
                        <pre className="bg-white p-2 rounded mt-1 text-xs overflow-x-auto">
text,author,category{'\n'}"Quote text here","Author Name","Category"
            </pre>
                    </div>
                    <div>
                        <p className="font-medium">JSON Format:</p>
                        <pre className="bg-white p-2 rounded mt-1 text-xs overflow-x-auto">
{`[
  {
    "text": "Quote text here",
    "author": "Author Name",
    "category": "Category"
  }
]`}
            </pre>
                    </div>
                    <ul className="space-y-1 ml-4">
                        <li>• Download templates to see the exact format</li>
                        <li>• Category is optional (defaults to "Motivation")</li>
                        <li>• Quotes with missing text or author will be skipped</li>
                        <li>• Duplicates are automatically filtered out</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default BulkImport;
