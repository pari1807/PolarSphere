import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, FileText, Eye } from 'lucide-react';
import api, { resolveBackendUrl } from '../api/client';

export default function ResearchHub() {
  const [papers, setPapers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/research/categories/')
      .then(res => setCategories(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    let url = '/research/papers/?';
    if (selectedCategory) url += `category=${selectedCategory}&`;
    if (selectedLevel) url += `level=${selectedLevel}&`;
    if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;

    api.get(url)
      .then(res => setPapers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedLevel, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Knowledge Repository</span>
        <h1 className="text-3xl font-bold text-white mt-1">Polar Research Publications</h1>
        <p className="text-sm text-slate-400 mt-1">
          Open-access peer-reviewed literature with plain-language executive summaries.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#0B1C2D] p-4 rounded-xl border border-white/10 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search publications, keywords, authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="">All Levels</option>
            <option value="beginner">Introductory</option>
            <option value="intermediate">Undergraduate</option>
            <option value="expert">Peer-Reviewed Academic</option>
          </select>
        </div>
      </div>

      {/* Papers Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading repository documents...</div>
      ) : papers.length === 0 ? (
        <div className="text-center py-16 bg-[#0B1C2D] rounded-xl border border-white/10 text-slate-400">
          No published research papers found matching criteria.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {papers.map(paper => (
            <div key={paper.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 hover:border-cyan-400/40 p-6 flex flex-col justify-between transition-colors">
              <div>
                {paper.cover_image && (
                  <img src={resolveBackendUrl(paper.cover_image)} alt={paper.title} className="w-full h-40 object-cover rounded-lg mb-4 border border-white/10" />
                )}
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-xs font-mono uppercase">
                    {paper.category_name}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{paper.publication_date || paper.year}</span>
                </div>
                <h3 className="font-bold text-lg text-white mb-2 leading-snug">
                  <Link to={`/research/${paper.id}`} className="hover:text-cyan-300 no-underline text-white">
                    {paper.title}
                  </Link>
                </h3>
                <p className="text-xs text-slate-400 mb-3">By {paper.authors} {paper.institution && `· ${paper.institution}`}</p>
                <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed">
                  {paper.plain_summary}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-slate-400 font-mono">
                  <span className="capitalize">{paper.reading_level}</span>
                  <span className="inline-flex items-center gap-1"><Eye size={12} /> {paper.view_count ?? 0}</span>
                  {paper.pdf_file && <span className="inline-flex items-center gap-1 text-cyan-300"><FileText size={12} /> PDF</span>}
                </div>
                <Link
                  to={`/research/${paper.id}`}
                  className="px-3.5 py-1.5 bg-[#168C91] hover:bg-[#14797E] text-white rounded-lg font-semibold no-underline"
                >
                  View Paper
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
