import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, BookOpen, Bookmark, Download } from 'lucide-react';
import api from '../api/client';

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
        <h1 className="text-3xl font-bold text-[#102A43]">Polar Knowledge Repository</h1>
        <p className="text-sm text-[#627D98] mt-1">
          Open-access peer-reviewed literature with executive summaries for researchers, students, and policymakers.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#D9E2EC] shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-3 top-2.5 text-[#627D98]" />
          <input
            type="text"
            placeholder="Search publications, keywords, authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-[#D9E2EC] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#168C91]"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-[#D9E2EC] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#168C91]"
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-2 border border-[#D9E2EC] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#168C91]"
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
        <div className="text-center py-16 text-[#627D98]">Loading repository documents...</div>
      ) : papers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-[#D9E2EC] text-[#627D98]">
          No research papers found matching criteria.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {papers.map(paper => (
            <div key={paper.id} className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
                    {paper.category_name}
                  </span>
                  <span className="text-xs font-mono text-[#627D98]">{paper.year}</span>
                </div>
                <h3 className="font-semibold text-lg text-[#102A43] mb-2 leading-snug">
                  <Link to={`/research/${paper.id}`} className="hover:text-[#168C91]">
                    {paper.title}
                  </Link>
                </h3>
                <p className="text-xs text-[#627D98] mb-3">By {paper.authors} • {paper.institution}</p>
                <p className="text-sm text-[#243B53] line-clamp-3 mb-4 leading-relaxed">
                  {paper.plain_summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#D9E2EC] flex items-center justify-between text-xs">
                <span className="font-medium text-[#627D98]">
                  Level: <span className="capitalize text-[#102A43]">{paper.reading_level}</span>
                </span>
                <Link
                  to={`/research/${paper.id}`}
                  className="px-3 py-1.5 bg-[#168C91] hover:bg-[#14797E] text-white rounded font-medium"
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
