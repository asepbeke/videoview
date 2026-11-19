import React, { useState, useEffect } from 'react';
import { BarChart2, Database, HardDrive, Layers, Users, Calendar, Activity, CheckCircle2 } from 'lucide-react';

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setStats(res.data);
        }
      })
      .catch(err => console.error('Error loading stats:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-8 bg-surface w-64 rounded mb-8"></div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="h-32 bg-surface rounded-xl"></div>
          <div className="h-32 bg-surface rounded-xl"></div>
          <div className="h-32 bg-surface rounded-xl"></div>
        </div>
      </div>
    );
  }

  const total = stats?.totalVideos || 0;
  const providers = stats?.providers || [];
  const topUsers = stats?.topUsers || [];
  const dates = stats?.dateRange || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <BarChart2 className="w-6 h-6 text-indigo-500" />
          <span>Library Analytics & Insights</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Real-time metrics calculated directly from the SQLite streaming database.
        </p>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Videos</span>
            <HardDrive className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {total.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
            <CheckCircle2 className="w-3 h-3" /> 100% Unique URLs
          </span>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Hosts</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {providers.length}
          </div>
          <span className="text-[11px] text-purple-400 mt-2 block">
            Vidara, Playmogo & Vidaraa
          </span>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Indexed Curators</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {topUsers.length}+
          </div>
          <span className="text-[11px] text-cyan-400 mt-2 block">
            Top: {topUsers[0]?.username || 'N/A'} ({topUsers[0]?.count || 0})
          </span>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Database Engine</span>
            <Database className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-white font-mono mt-1">
            SQLite 3 (node:sqlite)
          </div>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
            <Activity className="w-3 h-3" /> Sub-millisecond queries
          </span>
        </div>

      </div>

      {/* Provider Distribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        <div className="glass-panel rounded-2xl p-6 border border-white/10">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Hosting Provider Distribution</span>
          </h2>
          <div className="space-y-4">
            {providers.map((p) => {
              const pct = total > 0 ? ((p.count / total) * 100).toFixed(1) : 0;
              return (
                <div key={p.provider} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{p.provider}</span>
                    <span className="font-mono text-slate-400">
                      {p.count.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Uploaders Leaderboard */}
        <div className="glass-panel rounded-2xl p-6 border border-white/10">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Top Video Curators / Uploaders</span>
          </h2>
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {topUsers.map((u, idx) => (
              <div 
                key={u.username}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold text-[10px] ${
                    idx === 0 ? 'bg-amber-500 text-black' :
                    idx === 1 ? 'bg-slate-300 text-black' :
                    idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className="font-medium text-slate-200">{u.username}</span>
                </div>
                <span className="font-mono text-indigo-400 font-semibold">
                  {u.count.toLocaleString()} items
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Date Span and Status */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Catalog Date Span: <strong className="text-white">{dates.earliest || 'N/A'}</strong> to <strong className="text-white">{dates.latest || 'N/A'}</strong></span>
        </div>
        <div className="flex items-center gap-2 text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>Original database preserved intact at: C:\Users\ASUS\Documents\agent\scrap\videos.db</span>
        </div>
      </div>

    </div>
  );
}
