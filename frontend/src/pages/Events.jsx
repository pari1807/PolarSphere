import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import api from '../api/client';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events/')
      .then(res => setEvents(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Symposia & Briefings</span>
        <h1 className="text-3xl font-bold text-white mt-1">Scientific Events & Workshops</h1>
        <p className="text-sm text-slate-400 mt-1">
          Participate in live briefings, international research workshops, and virtual webinars.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading upcoming events...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-[#0B1C2D] rounded-xl border border-white/10 text-slate-400">
          No events currently scheduled. Check back soon.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {events.map(ev => (
            <div key={ev.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 hover:border-cyan-400/40 p-6 flex flex-col justify-between transition-colors">
              <div>
                {ev.banner_image && (
                  <img src={ev.banner_image} alt={ev.title} className="w-full h-40 object-cover rounded-lg mb-4 border border-white/10" />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded bg-cyan-500/15 text-cyan-300 text-xs font-mono uppercase">
                    {ev.type_display}
                  </span>
                  {ev.status === 'cancelled' && (
                    <span className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 text-xs font-mono uppercase">
                      Cancelled
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mt-3 mb-2">
                  <Link to={`/events/${ev.id}`} className="hover:text-cyan-300 no-underline text-white">
                    {ev.title}
                  </Link>
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono mb-4">
                  <Calendar size={14} className="text-cyan-400" />
                  <span>{new Date(ev.start_time).toLocaleString()}</span>
                  <span>•</span>
                  <MapPin size={14} className="text-cyan-400" />
                  <span>{ev.venue}</span>
                </div>
                <p className="text-sm text-slate-300 mb-4">
                  Keynote by <strong className="text-white">{ev.speaker_name}</strong> {ev.speaker_title && `(${ev.speaker_title})`}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">
                  {ev.registrations_count} {ev.max_participants ? `/ ${ev.max_participants}` : ''} delegates
                </span>
                <Link
                  to={`/events/${ev.id}`}
                  className="px-4 py-2 bg-[#168C91] hover:bg-[#14797E] text-white font-semibold rounded-lg inline-flex items-center gap-1 no-underline"
                >
                  Details & Register <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
