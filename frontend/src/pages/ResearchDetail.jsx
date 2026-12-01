import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, Download } from 'lucide-react';
import api, { resolveBackendUrl } from '../api/client';

export default function ResearchDetail() {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/research/papers/${id}/`)
      .then(res => {
        setPaper(res.data);
        setBookmarked(res.data.is_bookmarked);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleBookmark = async () => {
    try {
      const res = await api.post(`/research/papers/${id}/bookmark/`);
      setBookmarked(res.data.bookmarked);
    } catch {
      alert('Please sign in to save papers to your library.');
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-6 py-12 text-center text-slate-400">Loading paper details...</div>;
  }

  if (!paper) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-white">Publication Not Found</h2>
        <Link to="/research" className="text-cyan-300 mt-4 inline-block hover:underline">← Back to repository</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <Link to="/research" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 no-underline">
        <ArrowLeft size={16} /> Back to Knowledge Hub
      </Link>

      <div className="bg-[#0B1C2D] rounded-2xl border border-white/10 p-8 shadow-xl">
        {paper.cover_image && (
          <img src={resolveBackendUrl(paper.cover_image)} alt={paper.title} className="w-full max-h-64 object-cover rounded-xl mb-6 border border-white/10" />
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <span className="px-3 py-1 rounded bg-cyan-500/15 text-cyan-300 text-xs font-mono uppercase">
            {paper.category_name}
          </span>
          <div className="flex gap-2">
            {paper.pdf_file && (
              <a
                href={resolveBackendUrl(paper.pdf_file)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold no-underline transition-colors"
              >
                <Download size={14} /> Open Manuscript PDF
              </a>
            )}
            <button
              onClick={handleBookmark}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                bookmarked
                  ? 'bg-[#168C91] text-white border-[#168C91]'
                  : 'bg-[#07131F] text-slate-300 border-white/15 hover:border-cyan-400'
              }`}
            >
              <Bookmark size={14} />
              {bookmarked ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">
          {paper.title}
        </h1>

        <div className="text-xs font-mono text-slate-400 pb-6 mb-6 border-b border-white/10 flex flex-wrap gap-y-2 gap-x-5">
          <span><strong className="text-slate-200">Authors:</strong> {paper.authors}</span>
          <span><strong className="text-slate-200">Institution:</strong> {paper.institution || 'Polar Consortium'}</span>
          <span><strong className="text-slate-200">Published:</strong> {paper.publication_date || paper.year}</span>
          {paper.doi && <span><strong className="text-slate-200">DOI:</strong> {paper.doi}</span>}
        </div>

        {/* Executive Plain Summary */}
        <div className="bg-[#07131F] border-l-4 border-[#168C91] p-4 rounded-r-lg mb-8">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1">
            Executive Non-Technical Summary
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed">
            {paper.plain_summary}
          </p>
        </div>

        {/* Abstract */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-2">Scientific Abstract</h2>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
            {paper.abstract}
          </p>
        </div>

        {paper.citation_text && (
          <div className="bg-[#07131F] border border-white/10 rounded-lg p-4">
            <h4 className="text-xs font-mono font-semibold text-cyan-300 uppercase tracking-wider mb-1">Recommended Citation</h4>
            <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap select-all">
              {paper.citation_text}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
