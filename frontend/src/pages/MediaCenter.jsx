import { useState, useEffect } from 'react';
import { Camera, Video, Compass, Bell } from 'lucide-react';
import api, { resolveBackendUrl } from '../api/client';

export default function MediaCenter() {
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState([]);
  const [news, setNews] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/media/photos/').then(res => setPhotos(res.data)).catch(() => {});
    api.get('/media/videos/').then(res => setVideos(res.data)).catch(() => {});
    api.get('/news/').then(res => setNews(res.data)).catch(() => {});
    api.get('/media/stories/').then(res => setStories(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12">
      <div>
        <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Media & Dispatches</span>
        <h1 className="text-3xl font-bold text-white mt-1">Polar Media & Scientific Bulletins</h1>
        <p className="text-sm text-slate-400 mt-1">
          High-resolution field photography, expedition logs, documentaries, and official bulletins.
        </p>
      </div>

      {/* News & Announcements */}
      {news.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Bell size={20} className="text-amber-400" />
            Scientific Bulletins & Announcements
          </h2>
          <div className="grid md:grid-cols-2 gap-5">
            {news.map(n => (
              <div key={n.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 p-5">
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                  {n.is_announcement ? 'Announcement' : n.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-2 mb-2">{n.title}</h3>
                <p className="text-sm text-slate-300 mb-3">{n.summary}</p>
                <span className="text-xs font-mono text-slate-400">{n.published_date} · {n.source}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos & Lectures */}
      {videos.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Video size={20} className="text-cyan-400" />
            Documentaries & Scientist Lectures
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {videos.map(v => (
              <div key={v.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 p-5">
                <span className="text-xs font-mono uppercase text-cyan-300">{v.category_display}</span>
                <h3 className="text-lg font-bold text-white mt-1 mb-2">{v.title}</h3>
                <p className="text-sm text-slate-400 mb-3">{v.description}</p>
                <a href={v.video_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-cyan-300 hover:underline no-underline">
                  Watch Video ({v.duration_minutes} min) →
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expedition Stories */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Compass size={20} className="text-cyan-400" />
          Field Expedition Journals
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {stories.map(story => (
            <div key={story.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 overflow-hidden p-6">
              {story.hero_image && (
                <img src={resolveBackendUrl(story.hero_image)} alt={story.title} className="w-full h-44 object-cover rounded-lg mb-4 border border-white/10" />
              )}
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">{story.expedition_name}</span>
              <h3 className="text-xl font-bold text-white mt-2 mb-2">{story.title}</h3>
              <p className="text-xs text-slate-400 mb-3">By {story.author} ({story.author_role})</p>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">{story.lead_paragraph}</p>
              <span className="text-xs font-mono text-slate-400">{story.days_count} Daily Log Entries</span>
            </div>
          ))}
        </div>
      </div>

      {/* Gallery */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Camera size={20} className="text-cyan-400" />
          Field Photography Gallery
        </h2>
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading media...</div>
        ) : photos.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400 bg-[#0B1C2D] rounded-xl border border-white/10">
            No photographs uploaded yet.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {photos.map(p => (
              <div key={p.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 overflow-hidden">
                {p.image && <img src={resolveBackendUrl(p.image)} alt={p.title} className="w-full h-44 object-cover border-b border-white/10" />}
                <div className="p-4">
                  <h4 className="font-semibold text-sm text-white">{p.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">{p.location || 'Polar Region'} · {p.photographer}</p>
                  <p className="text-xs text-slate-300 mt-2">{p.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
