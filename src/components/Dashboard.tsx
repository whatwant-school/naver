"use client";

import { useState } from "react";
import { Search, CalendarDays, Loader2, Tag, TrendingUp, BarChart, BookOpen, ExternalLink, AlertCircle } from "lucide-react";

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
}

interface AnalysisResult {
  summary: string;
  keywords: string[];
  sentiment: string;
  categories: string[];
  trendInsight: string;
}

interface ApiResponse {
  originalNews: NewsItem[];
  analysis: AnalysisResult;
}

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ApiResponse | null>(null);

  const handleSearch = async (searchQuery: string, period: string = "custom") => {
    if (!searchQuery.trim()) {
      setError("검색어를 입력해주세요.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(`/api/news?query=${encodeURIComponent(searchQuery)}&period=${period}`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "알 수 없는 오류가 발생했습니다.");
      }

      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const SentimentBadge = ({ sentiment }: { sentiment: string }) => {
    const colors: Record<string, string> = {
      "긍정": "bg-green-100 text-green-800 border-green-200",
      "부정": "bg-red-100 text-red-800 border-red-200",
      "중립": "bg-gray-100 text-gray-800 border-gray-200"
    };
    
    const appliedClass = colors[sentiment] || "bg-blue-100 text-blue-800 border-blue-200";

    return (
      <span className={`px-4 py-1.5 rounded-full text-sm font-semibold border ${appliedClass}`}>
        {sentiment}
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Search Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSearch(query); }} 
          className="flex flex-col md:flex-row gap-4"
        >
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="관심있는 키워드를 입력하세요 (예: 삼성전자, 인공지능, 금리 인하)"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-700 bg-slate-50"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px]"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "AI 검색"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <span className="text-sm text-slate-500 font-medium mr-2 flex items-center">
            <CalendarDays className="h-4 w-4 mr-1" /> 빠른 검색:
          </span>
          <button 
            type="button"
            onClick={() => { if(query) handleSearch(query, 'today'); else setError("먼저 검색어를 입력해주세요."); }}
            className="px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
          >
            오늘
          </button>
          <button 
            type="button"
            onClick={() => { if(query) handleSearch(query, 'week'); else setError("먼저 검색어를 입력해주세요."); }}
            className="px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
          >
            이번 주
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-start">
          <AlertCircle className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Loading Skeleton/Message */}
      {loading && (
        <div className="py-20 text-center flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
          <p className="text-slate-600 font-medium animate-pulse">
            인공지능이 뉴스를 읽고 분석하는 중입니다... 잠시만 기다려주세요.
          </p>
        </div>
      )}

      {/* Results Section */}
      {data && !loading && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Summary */}
            <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                <BookOpen className="h-5 w-5 mr-2 text-blue-600" /> 
                핵심 요약
              </h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                {data.analysis.summary}
              </p>
            </div>

            {/* Sidebar Data: Sentiment & Categories */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                  <BarChart className="h-5 w-5 mr-2 text-purple-600" /> 
                  맥락 감정 분석
                </h2>
                <div className="flex items-center py-2">
                  <SentimentBadge sentiment={data.analysis.sentiment} />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                  <Tag className="h-5 w-5 mr-2 text-amber-600" /> 
                  분류 카테고리
                </h2>
                <div className="flex flex-wrap gap-2">
                  {data.analysis.categories.map((cat, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-sm font-medium">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Keywords */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                <Tag className="h-5 w-5 mr-2 text-green-600" /> 
                주요 키워드
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.analysis.keywords.map((kw, idx) => (
                  <span 
                    key={idx} 
                    className="inline-block px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-semibold border border-blue-100 hover:bg-blue-100 transition-colors cursor-default"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Trend Insight */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-rose-600" /> 
                트렌드 인사이트
              </h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                {data.analysis.trendInsight}
              </p>
            </div>
          </div>

          {/* Source News */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
              <ExternalLink className="h-5 w-5 mr-2 text-slate-500" /> 
              분석 대상 뉴스 원문 ({data.originalNews.length}건)
            </h2>
            <ul className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
              {data.originalNews.map((news, idx) => (
                <li key={idx} className="group">
                  <a 
                    href={news.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all"
                  >
                    <h3 className="text-slate-800 font-medium group-hover:text-blue-700 transition-colors line-clamp-1">
                      {news.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2">
                      {new Date(news.pubDate).toLocaleString('ko-KR')}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
