import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, User, ArrowRight } from 'lucide-react';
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
        <h1 className="text-3xl font-bold text-[#102A43]">Scientific Symposiums & Briefings</h1>
        <p className="text-sm text-[#627D98] mt-1">
          Participate in live briefings, international research workshops, and virtual webinars.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-[#627D98]">Loading upcoming events...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-[#D9E2EC] text-[#627D98]">
          No events currently scheduled. Check back soon.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {events.map(ev => (
            <div key={ev.id} className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <span className="px-2.5 py-1 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
                  {ev.type_display}
                </span>
                <h3 className="text-xl font-bold text-[#102A43] mt-3 mb-2">
                  <Link to={`/events/${ev.id}`} className="hover:text-[#168C91]">
                    {ev.title}
                  </Link>
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#627D98] mb-4">
                  <Calendar size={14} />
                  <span>{new Date(ev.start_time).toLocaleString()}</span>
                  <span>•</span>
                  <MapPin size={14} />
                  <span>{ev.venue}</span>
                </div>
                <p className="text-sm text-[#627D98] mb-4">
                  Keynote by <strong>{ev.speaker_name}</strong> ({ev.speaker_title})
                </p>
              </div>

              <div className="pt-4 border-t border-[#D9E2EC] flex items-center justify-between text-xs">
                <span className="text-[#627D98] font-mono">{ev.registrations_count} delegates registered</span>
                <Link
                  to={`/events/${ev.id}`}
                  className="px-4 py-2 bg-[#168C91] hover:bg-[#14797E] text-white font-medium rounded-lg inline-flex items-center gap-1"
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
