import { useState, useEffect } from 'react';
import { Camera, Video, Compass } from 'lucide-react';
import api from '../api/client';

export default function MediaCenter() {
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState([]);
  const [news, setNews] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/media/photos/')
      .then(res => setPhotos(res.data))
      .catch(() => {});

    api.get('/media/videos/')
      .then(res => setVideos(res.data))
      .catch(() => {});

    api.get('/news/')
      .then(res => setNews(res.data))
      .catch(() => {});

    api.get('/media/stories/')
      .then(res => setStories(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#102A43]">Polar Media & Field Dispatches</h1>
        <p className="text-sm text-[#627D98] mt-1">
          High-resolution photography, scientific expeditions, and documentary dispatches from the ice.
        </p>
      </div>

      {/* Expedition Stories Highlight */}
      <div className="mb-12">
        <h2 className="text-xl font-bold text-[#102A43] mb-4 flex items-center gap-2">
          <Compass size={20} className="text-[#168C91]" />
          Field Expedition Journals
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {stories.map(story => (
            <div key={story.id} className="bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="p-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#168C91]">{story.expedition_name}</span>
                <h3 className="text-xl font-bold text-[#102A43] mt-2 mb-2">{story.title}</h3>
                <p className="text-xs text-[#627D98] mb-3">By {story.author} ({story.author_role})</p>
                <p className="text-sm text-[#243B53] leading-relaxed mb-4">{story.lead_paragraph}</p>
                <span className="text-xs font-mono text-[#627D98]">{story.days_count} Daily Log Entries</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* News & Announcements */}
      {news.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl font-bold text-[#102A43] mb-4">Scientific Bulletins & Announcements</h2>
          <div className="grid md:grid-cols-2 gap-5">
            {news.map(n => (
              <div key={n.id} className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#168C91]">
                  {n.is_announcement ? 'Announcement' : n.category}
                </span>
                <h3 className="text-lg font-bold text-[#102A43] mt-1 mb-2">{n.title}</h3>
                <p className="text-sm text-[#243B53] mb-2">{n.summary}</p>
                <span className="text-xs font-mono text-[#627D98]">{n.published_date} · {n.source}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos & Lectures */}
      {videos.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl font-bold text-[#102A43] mb-4 flex items-center gap-2">
            <Video size={20} className="text-[#168C91]" />
            Documentaries & Scientist Lectures
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {videos.map(v => (
              <div key={v.id} className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
                <span className="text-xs font-semibold uppercase text-[#168C91]">{v.category_display}</span>
                <h3 className="text-lg font-bold text-[#102A43] mt-1 mb-2">{v.title}</h3>
                <p className="text-sm text-[#627D98] mb-3">{v.description}</p>
                <a href={v.video_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#168C91] hover:underline">
                  Watch Video ({v.duration_minutes} min) →
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gallery Section */}
      <div>
        <h2 className="text-xl font-bold text-[#102A43] mb-4 flex items-center gap-2">
          <Camera size={20} className="text-[#168C91]" />
          Field Photography Gallery
        </h2>
        {photos.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#627D98] bg-white rounded-xl border border-[#D9E2EC]">
            Curating high-resolution field photographs...
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {photos.map(p => (
              <div key={p.id} className="bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm">
                <div className="p-4">
                  <h4 className="font-semibold text-sm text-[#102A43]">{p.title}</h4>
                  <p className="text-xs text-[#627D98] mt-1">{p.location || 'Polar Region'} • {p.photographer}</p>
                  <p className="text-xs text-[#243B53] mt-2">{p.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
