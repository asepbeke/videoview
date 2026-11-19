import React from 'react';
import { Search, Filter, ArrowUpDown, X, Layers } from 'lucide-react';

export default function FilterBar({
  search,
  setSearch,
  selectedProvider,
  setSelectedProvider,
  sort,
  setSort,
  providers = [],
  totalResults = 0,
  onReset
}) {
  return (
    <div className="flex flex-col gap-4 mb-6">
      
      {/* Top Controls Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, keyword, or uploader..."
            className="w-full bg-surface border border-white/10 rounded-xl pl-9 pr-9 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 p-0.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & Quick Stats */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-surface border border-white/10 rounded-xl px-3 py-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-slate-900 text-white">Newest First</option>
              <option value="oldest" className="bg-slate-900 text-white">Oldest First</option>
              <option value="title_asc" className="bg-slate-900 text-white">Title (A - Z)</option>
              <option value="title_desc" className="bg-slate-900 text-white">Title (Z - A)</option>
            </select>
          </div>

          <div className="px-3 py-2 rounded-xl bg-surface border border-white/10 text-xs font-mono text-slate-400">
            <span className="text-indigo-400 font-bold">{totalResults.toLocaleString()}</span> videos
          </div>
        </div>

      </div>

      {/* Provider Pill Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedProvider('')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
            selectedProvider === ''
              ? 'bg-indigo-600 text-white shadow-glow'
              : 'bg-surface text-slate-400 border border-white/5 hover:text-white hover:bg-white/5'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Sources</span>
        </button>

        {providers.map((p) => {
          const isSelected = selectedProvider === p.provider;
          return (
            <button
              key={p.provider}
              onClick={() => setSelectedProvider(isSelected ? '' : p.provider)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-glow'
                  : 'bg-surface text-slate-400 border border-white/5 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{p.provider}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300 font-mono">
                {p.count.toLocaleString()}
              </span>
            </button>
          );
        })}

        {(selectedProvider || search) && onReset && (
          <button
            onClick={onReset}
            className="px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-1 ml-auto shrink-0 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

    </div>
  );
}
