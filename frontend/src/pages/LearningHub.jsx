import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, CheckCircle, ArrowRight } from 'lucide-react';
import api from '../api/client';

export default function LearningHub() {
  const [topics, setTopics] = useState([]);
  const [levelFilter, setLevelFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let url = '/learning/topics/';
    if (levelFilter !== 'all') {
      url += `?level=${levelFilter}`;
    }
    api.get(url)
      .then(res => setTopics(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [levelFilter]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#102A43]">Polar Science Academy</h1>
        <p className="text-sm text-[#627D98] mt-1">
          Structured curricula, interactive field modules, and self-assessment quizzes for learners of all levels.
        </p>
      </div>

      {/* Level Filter */}
      <div className="flex gap-2 mb-8">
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
                ? 'bg-[#168C91] text-white shadow-sm'
                : 'bg-white border border-[#D9E2EC] text-[#627D98] hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Topics Grid */}
      {loading ? (
        <div className="text-center py-16 text-[#627D98]">Loading curriculum topics...</div>
      ) : topics.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-[#D9E2EC] text-[#627D98]">
          No learning modules found for this level.
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {topics.map(t => (
            <div key={t.id} className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
                  {t.level_display}
                </span>
                <h3 className="font-bold text-lg text-[#102A43] mt-3 mb-2 leading-snug">
                  <Link to={`/learning/${t.id}`} className="hover:text-[#168C91]">
                    {t.title}
                  </Link>
                </h3>
                <p className="text-sm text-[#627D98] line-clamp-3 mb-4 leading-relaxed">
                  {t.overview}
                </p>
              </div>

              <div className="pt-4 border-t border-[#D9E2EC] flex items-center justify-between text-xs">
                <span className="font-mono text-[#627D98]">{t.estimated_read_time_min} min read</span>
                <Link
                  to={`/learning/${t.id}`}
                  className="px-3 py-1.5 bg-[#168C91] hover:bg-[#14797E] text-white rounded font-medium inline-flex items-center gap-1"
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
