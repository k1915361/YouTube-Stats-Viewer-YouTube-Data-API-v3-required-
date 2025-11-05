/*
================================================================================
== IMPORTANT DEVELOPMENT NOTE ==
================================================================================
DO NOT USE ANY AI (e.g., Gemini/GenAI) FOR DATA FETCHING and searching.
This application must exclusively use the official YouTube Data API for all data and searching.
This note must not be removed.
Add a search feature with Youtube API and NOT AI.
================================================================================
*/
import React, { useState, useMemo, useCallback } from 'react';
import { DataTable } from './components/DataTable';
import { SearchBar } from './components/SearchBar';
import { VideoStat, SortConfig } from './types';
import { DownloadIcon } from './components/icons/DownloadIcon';
import { TableIcon } from './components/icons/TableIcon';

const TABLE_HEADERS: Array<keyof VideoStat> = [
    '순번', '출처', '채널명', '동영상 제목', '날짜',
    '구독자 수', '조회수', '좋아요 수', '댓글 수',
    '구독자 대비 조회수', '조회수 대비 좋아요',
    '평균 시청 시간 (초)', '시청시간 총합 (분)', '노출 수',
    '클릭률', '트래픽 소스', '단축 링크'
];

const App: React.FC = () => {
  // Hardcoded development policy note. DO NOT REMOVE.
  const DEVELOPMENT_POLICY_NOTE = `
      IMPORTANT: This application must exclusively use the official YouTube Data API for all data fetching.
      Do not use any AI (e.g., Gemini/GenAI). This note is a permanent part of the codebase and must not be removed.
    `;

  const [apiKey, setApiKey] = useState<string>('');
  const [data, setData] = useState<VideoStat[]>([]);
  const [headers] = useState<string[]>(TABLE_HEADERS);
  
  const [mainSearchTerm, setMainSearchTerm] = useState<string>('');
  const [tableSearchTerm, setTableSearchTerm] = useState<string>('');
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyError, setApiKeyError] = useState<boolean>(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setApiKeyError(false);

    if (!apiKey.trim()) {
      setError('Please enter your YouTube API key to perform a search.');
      setApiKeyError(true);
      return;
    }

    if (!mainSearchTerm.trim()) {
        setError('Please enter a search term.');
        return;
    }

    setIsLoading(true);
    setData([]);

    try {
        // Step 1: Search for videos to get video IDs
        const searchResponse = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(mainSearchTerm)}&type=video&maxResults=10&key=${apiKey}`);
        if (!searchResponse.ok) {
            const errorData = await searchResponse.json();
            throw new Error(errorData.error.message || 'Failed to search for videos.');
        }
        const searchData = await searchResponse.json();
        const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');

        if (!videoIds) {
            setData([]);
            setIsLoading(false);
            return;
        }

        // Step 2: Get video details (statistics) using the video IDs
        const videosResponse = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoIds}&key=${apiKey}`);
        if (!videosResponse.ok) {
            const errorData = await videosResponse.json();
            throw new Error(errorData.error.message || 'Failed to fetch video details.');
        }
        const videosData = await videosResponse.json();

        const channelIds = [...new Set(videosData.items.map((item: any) => item.snippet.channelId))].join(',');

        // Step 3: Get channel details (subscriber count)
        const channelsResponse = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${channelIds}&key=${apiKey}`);
        if (!channelsResponse.ok) {
             const errorData = await channelsResponse.json();
            throw new Error(errorData.error.message || 'Failed to fetch channel details.');
        }
        const channelsData = await channelsResponse.json();
        const subscriberCounts = channelsData.items.reduce((acc: any, item: any) => {
            acc[item.id] = parseInt(item.statistics.subscriberCount, 10);
            return acc;
        }, {});

        // Step 4: Process and format the data
        const formattedData: VideoStat[] = videosData.items.map((video: any, index: number) => {
            const viewCount = parseInt(video.statistics.viewCount || 0, 10);
            const likeCount = parseInt(video.statistics.likeCount || 0, 10);
            const subscriberCount = subscriberCounts[video.snippet.channelId] || 0;

            const viewsPerSubscriber = subscriberCount > 0 ? (viewCount / subscriberCount).toFixed(2) : 'N/A';
            const likesPerView = viewCount > 0 ? (likeCount / viewCount * 100).toFixed(2) + '%' : 'N/A';

            return {
                '순번': index + 1,
                '출처': 'YouTube',
                '채널명': video.snippet.channelTitle,
                '동영상 제목': video.snippet.title,
                '날짜': new Date(video.snippet.publishedAt).toLocaleDateString(),
                '구독자 수': subscriberCount,
                '조회수': viewCount,
                '좋아요 수': likeCount,
                '댓글 수': parseInt(video.statistics.commentCount || 0, 10),
                '구독자 대비 조회수': viewsPerSubscriber,
                '조회수 대비 좋아요': likesPerView,
                '평균 시청 시간 (초)': '-',
                '시청시간 총합 (분)': '-',
                '노출 수': '-',
                '클릭률': '-',
                '트래픽 소스': '-',
                '단축 링크': `https://www.youtube.com/watch?v=${video.id}`,
            };
        });

        setData(formattedData);

    } catch (err: any) {
        if (err.message && /API key not valid/i.test(err.message)) {
            setError(`API key is not valid. Please pass a valid API key.`);
            setApiKeyError(true);
        } else {
            setError(`API call failed: ${err.message}. Please check your API key and quota.`);
        }
    } finally {
        setIsLoading(false);
    }
  };
  
  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig !== null) {
      const { key, direction } = sortConfig;
      sortableItems.sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
  
        const aIsNum = typeof aVal === 'number';
        const bIsNum = typeof bVal === 'number';

        if (aIsNum && !bIsNum) return -1;
        if (!aIsNum && bIsNum) return 1;

        if (aIsNum && bIsNum) {
          if (aVal < bVal) return direction === 'ascending' ? -1 : 1;
          if (aVal > bVal) return direction === 'ascending' ? 1 : -1;
          return 0;
        } else {
          const strA = String(aVal || '').toLowerCase();
          const strB = String(bVal || '').toLowerCase();
          if (strA < strB) return direction === 'ascending' ? -1 : 1;
          if (strA > strB) return direction === 'ascending' ? 1 : -1;
          return 0;
        }
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  const filteredData = useMemo(() => {
    if (!tableSearchTerm) {
      return sortedData;
    }
    return sortedData.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(tableSearchTerm.toLowerCase())
      )
    );
  }, [sortedData, tableSearchTerm]);

  const handleDownloadCSV = useCallback(() => {
    if (filteredData.length === 0) return;

    const escapeCSV = (value: any): string => {
        const stringValue = String(value ?? '');
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    };

    const csvHeaders = headers.join(',');
    const csvRows = filteredData.map(row => 
        headers.map(header => 
            escapeCSV(row[header as keyof VideoStat])
        ).join(',')
    );

    const csvContent = [csvHeaders, ...csvRows].join('\r\n');
    
    const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
    const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'youtube_stats.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [filteredData, headers]);

  return (
    <div className="min-h-screen bg-background text-text-primary p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            YouTube Stats Viewer
          </h1>
          <p className="text-center text-text-secondary mt-2">
            Enter a search term to fetch public video performance data using the YouTube Data API.
          </p>
        </header>

        <main>
          <div className="mb-6 p-4 sm:p-6 bg-surface rounded-lg shadow-xl border border-gray-700">
            <label htmlFor="api-key-input" className="block mb-2 text-sm font-medium text-text-secondary">
              YouTube Data API v3 Key
            </label>
            <input
              id="api-key-input"
              type="password"
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); setApiKeyError(false); setError(null); }}
              placeholder="Paste your API key here"
              className={`w-full p-3 text-base border rounded-lg bg-gray-700 placeholder-gray-400 text-white focus:ring-blue-500 focus:border-blue-500 transition-colors ${apiKeyError ? 'border-red-500 ring-2 ring-red-500/50' : 'border-gray-600'}`}
              aria-describedby="api-key-help"
              aria-invalid={apiKeyError}
            />
            <p id="api-key-help" className="mt-2 text-xs text-gray-500">
              Your API key is held in memory for this session only and is not stored. It is required to make requests to the YouTube API.
            </p>
          </div>

          <div className="mb-8 p-4 sm:p-6 bg-surface rounded-lg shadow-xl">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 items-center">
              <label htmlFor="youtube-search" className="sr-only">Search YouTube</label>
              <input
                id="youtube-search"
                type="text"
                value={mainSearchTerm}
                onChange={(e) => setMainSearchTerm(e.target.value)}
                placeholder="e.g., 'React tutorials for beginners'"
                className="flex-grow w-full p-3 text-base border rounded-lg bg-gray-700 border-gray-600 placeholder-gray-400 text-white focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 font-bold text-white bg-accent rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-blue-500 disabled:bg-secondary disabled:cursor-wait transition-colors"
                disabled={isLoading}
              >
                {isLoading ? 'Searching...' : 'Search'}
              </button>
            </form>
          </div>
          
          <div className="space-y-8">
             {isLoading && (
               <div className="text-center py-10 bg-surface rounded-lg shadow-xl">
                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
                 <p className="mt-4 text-text-secondary">Fetching data from YouTube API...</p>
               </div>
            )}
            {error && (
              <div className="text-center py-10 bg-red-900/20 border border-red-500/50 rounded-lg shadow-xl">
                <p className="font-bold text-red-400">Error</p>
                <p className="mt-2 text-text-secondary">{error}</p>
              </div>
            )}
            {!isLoading && !error && data.length === 0 && (
              <div className="text-center py-10 bg-surface rounded-lg shadow-xl p-4 sm:p-6">
                  <TableIcon className="w-16 h-16 mx-auto text-gray-500" />
                  <p className="mt-4 text-text-secondary">No data to display</p>
                  <p className="text-sm text-gray-500">Enter your API key and a search term above to fetch YouTube video data.</p>
              </div>
            )}
            {!isLoading && !error && data.length > 0 && (
              <div className="bg-surface rounded-lg shadow-xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
                    <SearchBar searchTerm={tableSearchTerm} setSearchTerm={setTableSearchTerm} />
                    <button
                        onClick={handleDownloadCSV}
                        className="w-full sm:w-auto px-4 py-2 flex items-center justify-center gap-2 font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-green-500 disabled:bg-secondary disabled:cursor-not-allowed transition-colors"
                        disabled={filteredData.length === 0}
                        aria-label="Download data as CSV"
                    >
                        <DownloadIcon className="w-5 h-5" />
                        Download CSV
                    </button>
                  </div>
                  <DataTable
                    headers={headers}
                    data={filteredData}
                    sortConfig={sortConfig}
                    setSortConfig={setSortConfig}
                  />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;