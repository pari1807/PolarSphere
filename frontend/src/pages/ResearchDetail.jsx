import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import api from '../api/client';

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
    return <div className="max-w-4xl mx-auto px-6 py-12 text-center text-[#627D98]">Loading paper details...</div>;
  }

  if (!paper) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-[#102A43]">Publication Not Found</h2>
        <Link to="/research" className="text-[#168C91] mt-4 inline-block hover:underline">← Back to repository</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <Link to="/research" className="inline-flex items-center gap-1.5 text-sm text-[#627D98] hover:text-[#102A43] mb-6">
        <ArrowLeft size={16} /> Back to Knowledge Hub
      </Link>

      <div className="bg-white rounded-xl border border-[#D9E2EC] p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <span className="px-3 py-1 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
            {paper.category_name}
          </span>
          <div className="flex gap-2">
            {paper.pdf_file && (
              <a
                href={paper.pdf_file}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#168C91] text-white text-xs font-medium no-underline transition-colors"
              >
                <Download size={14} /> Open Manuscript PDF
              </a>
            )}
            <button
              onClick={handleBookmark}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                bookmarked
                  ? 'bg-[#168C91] text-white border-[#168C91]'
                  : 'bg-white text-[#627D98] border-[#D9E2EC] hover:bg-slate-50'
              }`}
            >
              <Bookmark size={14} />
              {bookmarked ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43] mb-4 leading-tight">
          {paper.title}
        </h1>

        <div className="text-sm text-[#627D98] pb-6 mb-6 border-b border-[#D9E2EC] flex flex-wrap gap-y-2 gap-x-4">
          <span><strong>Authors:</strong> {paper.authors}</span>
          <span><strong>Institution:</strong> {paper.institution || 'Polar Consortium'}</span>
          <span><strong>Year:</strong> {paper.year}</span>
          {paper.doi && <span><strong>DOI:</strong> {paper.doi}</span>}
        </div>

        {/* Executive Plain Summary */}
        <div className="bg-[#F5F8FA] border-l-4 border-[#168C91] p-4 rounded-r-lg mb-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#168C91] mb-1">
            Executive Non-Technical Summary
          </h3>
          <p className="text-sm text-[#243B53] leading-relaxed">
            {paper.plain_summary}
          </p>
        </div>

        {/* Abstract */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-[#102A43] mb-2">Scientific Abstract</h2>
          <p className="text-sm text-[#627D98] leading-relaxed whitespace-pre-line">
            {paper.abstract}
          </p>
        </div>

        {/* Citation Box */}
        {paper.citation_text && (
          <div className="bg-slate-50 border border-[#D9E2EC] rounded-lg p-4 mb-6">
            <h4 className="text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Recommended Citation</h4>
            <pre className="text-xs font-mono text-[#627D98] whitespace-pre-wrap select-all">
              {paper.citation_text}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
