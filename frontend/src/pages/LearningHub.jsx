import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../api/client';

export default function LearningHub() {
  const [topics, setTopics] = useState([]);
  const [levelFilter, setLevelFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let url = '/learning/topics/';
    if (levelFilter !== 'all') url += `?level=${levelFilter}`;
    api.get(url)
      .then(res => setTopics(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [levelFilter]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Educational Resources</span>
        <h1 className="text-3xl font-bold text-white mt-1">Polar Science Academy</h1>
        <p className="text-sm text-slate-400 mt-1">
          Structured curricula, educational articles, and self-assessment quizzes for learners of all levels.
        </p>
      </div>

      {/* Level Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { key: 'all', label: 'All Modules' },
          { key: 'beginner', label: 'Beginner' },
          { key: 'intermediate', label: 'Intermediate' },
          { key: 'advanced', label: 'Advanced' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setLevelFilter(key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
              levelFilter === key
                ? 'bg-[#168C91] text-white'
                : 'bg-[#0B1C2D] border border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Topics Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading curriculum topics...</div>
      ) : topics.length === 0 ? (
        <div className="text-center py-16 bg-[#0B1C2D] rounded-xl border border-white/10 text-slate-400">
          No learning modules found for this level.
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {topics.map(t => (
            <div key={t.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 hover:border-cyan-400/40 p-6 flex flex-col justify-between transition-colors">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase">
                  {t.level_display}
                </span>
                <h3 className="font-bold text-lg text-white mt-3 mb-2 leading-snug">
                  <Link to={`/learning/${t.id}`} className="hover:text-cyan-300 no-underline text-white">
                    {t.title}
                  </Link>
                </h3>
                <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed">
                  {t.overview}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-400">{t.estimated_read_time_min} min read</span>
                <Link
                  to={`/learning/${t.id}`}
                  className="px-3.5 py-1.5 bg-[#168C91] hover:bg-[#14797E] text-white rounded-lg font-semibold inline-flex items-center gap-1 no-underline"
                >
                  Start <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
