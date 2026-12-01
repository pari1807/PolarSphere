import { useState, useEffect, useRef } from 'react';
import {
  Search, BookOpen, Download, ExternalLink, Eye, ShieldCheck, FileText, X
} from 'lucide-react';
import api from '../api/client';
import GlacialHero3D from '../components/GlacialHero3D';

const TOPIC_FILTERS = [
  'all',
  'Arctic',
  'Antarctic',
  'Sea ice',
  'Ice sheets',
  'Climate modelling',
  'Remote sensing',
  'Polar amplification',
  'Climate projections',
];

export default function ResearchLibrary() {
  const [papers, setPapers] = useState([]);
  const [region, setRegion] = useState('all');
  const [topic, setTopic] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [readerMode, setReaderMode] = useState(false);
  const libraryRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    let url = `/research-resources/?region=${region}&topic=${encodeURIComponent(topic)}`;
    if (search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
    api.get(url)
      .then(res => setPapers(res.data))
      .catch(() => setPapers([]))
      .finally(() => setLoading(false));
  }, [region, topic, search]);

  const scrollToLibrary = () => {
    libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col bg-[#07131F] text-slate-100">
      <GlacialHero3D onExplorePapers={scrollToLibrary} />

      <section ref={libraryRef} className="max-w-7xl mx-auto px-6 py-12 w-full space-y-8">
        {/* Filter Controls */}
        <div className="bg-[#0B1C2D] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search size={17} className="absolute left-3.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search title, authors, DOI, publisher, or keywords..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#07131F] border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              {[
                { k: 'all', label: 'All Regions' },
                { k: 'arctic', label: 'Arctic' },
                { k: 'antarctic', label: 'Antarctic' },
              ].map(r => (
                <button
                  key={r.k}
                  onClick={() => setRegion(r.k)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    region === r.k ? 'bg-[#168C91] text-white' : 'bg-[#07131F] border border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TOPIC_FILTERS.map(t => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className={`px-3 py-1 rounded-full text-xs font-mono cursor-pointer transition-colors ${
                  topic === t
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                    : 'bg-[#07131F] text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {t === 'all' ? 'All Research Themes' : t}
              </button>
            ))}
          </div>
        </div>

        {/* Publications Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">Loading peer-reviewed publications...</div>
        ) : papers.length === 0 ? (
          <div className="py-16 text-center bg-[#0B1C2D] rounded-2xl border border-white/10 text-sm text-slate-400">
            No publications matched your filter criteria.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {papers.map(paper => (
              <article
                key={paper.id}
                className="bg-[#0B1C2D] border border-white/10 hover:border-cyan-400/40 rounded-2xl p-6 flex flex-col justify-between transition-colors shadow-lg"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase">
                        {paper.region_display}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-white/5 text-slate-300 text-[10px] font-mono uppercase">
                        {paper.category}
                      </span>
                      {paper.is_open_access && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-mono">
                          <ShieldCheck size={11} /> Open Access
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-cyan-300 font-bold">{paper.year}</span>
                  </div>

                  <h2 className="text-lg font-bold text-white leading-snug mb-2">{paper.title}</h2>
                  <p className="text-xs text-cyan-200/80 mb-1">{paper.authors}</p>
                  <p className="text-[11px] font-mono text-slate-400 mb-3">
                    {paper.journal} · {paper.publisher} {paper.doi && `· DOI: ${paper.doi}`}
                  </p>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 mb-4">
                    {paper.abstract}
                  </p>

                  {paper.keywords_list?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {paper.keywords_list.slice(0, 5).map((kw, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-[#07131F] border border-white/10 text-[10px] text-slate-400 font-mono">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Real Working Actions */}
                <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2 text-xs">
                  <button
                    onClick={() => { setSelectedPaper(paper); setReaderMode(true); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold cursor-pointer"
                  >
                    <BookOpen size={13} /> Read Online
                  </button>

                  {paper.pdf_available && paper.pdf_url && (
                    <a
                      href={paper.pdf_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold no-underline"
                    >
                      <Download size={13} /> Download PDF
                    </a>
                  )}

                  <button
                    onClick={() => { setSelectedPaper(paper); setReaderMode(false); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 cursor-pointer"
                  >
                    <Eye size={13} /> Details
                  </button>

                  <a
                    href={paper.article_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-cyan-300 no-underline"
                  >
                    <ExternalLink size={13} /> Publisher
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Publication Reader / Details Modal */}
      {selectedPaper && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-cyan-500/30 rounded-2xl max-w-3xl w-full p-6 sm:p-8 my-8 shadow-2xl space-y-5">
            <div className="flex justify-between items-start gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="text-[11px] font-mono uppercase text-cyan-300">
                  {readerMode ? 'Online Abstract & Metadata Reader' : 'Publication Metadata'} · {selectedPaper.year}
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{selectedPaper.title}</h2>
              </div>
              <button onClick={() => setSelectedPaper(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={22} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 bg-[#07131F] p-4 rounded-xl border border-white/10 text-xs font-mono">
              <div><span className="text-slate-400 block">Authors</span>{selectedPaper.authors || 'See publisher record'}</div>
              <div><span className="text-slate-400 block">Journal / Publisher</span>{selectedPaper.journal} ({selectedPaper.publisher})</div>
              <div><span className="text-slate-400 block">DOI</span>{selectedPaper.doi || 'N/A'}</div>
              <div><span className="text-slate-400 block">Access Status</span>{selectedPaper.is_open_access ? 'Open Access' : 'Publisher Access Policy Applies'}</div>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase text-cyan-400 mb-2">Scientific Abstract / Summary</h3>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{selectedPaper.abstract}</p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <a
                href={selectedPaper.article_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold no-underline"
              >
                <ExternalLink size={14} /> Open Full Text on Publisher Website
              </a>
              {selectedPaper.pdf_available && selectedPaper.pdf_url ? (
                <a
                  href={selectedPaper.pdf_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold no-underline"
                >
                  <FileText size={14} /> Download Official Publisher PDF
                </a>
              ) : (
                <span className="text-xs text-slate-400 self-center">
                  Direct PDF download is governed by publisher access rules.
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
