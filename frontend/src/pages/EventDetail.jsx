import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, User, CheckCircle2 } from 'lucide-react';
import api from '../api/client';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/events/${id}/`)
      .then(res => {
        setEvent(res.data);
        setRegistered(res.data.is_registered);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleRegister = async () => {
    try {
      const res = await api.post(`/events/${id}/register/`);
      setRegistered(true);
      alert(res.data.message || 'Successfully registered for event.');
    } catch {
      alert('Please sign in to register for events.');
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-6 py-12 text-center text-[#627D98]">Loading event details...</div>;
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-[#102A43]">Event Not Found</h2>
        <Link to="/events" className="text-[#168C91] mt-4 inline-block hover:underline">← Back to events</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-[#627D98] hover:text-[#102A43] mb-6">
        <ArrowLeft size={16} /> Back to Events List
      </Link>

      <div className="bg-white rounded-xl border border-[#D9E2EC] p-8 shadow-sm">
        <span className="px-3 py-1 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
          {event.type_display}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43] mt-3 mb-4">{event.title}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-slate-50 border border-[#D9E2EC] mb-6 text-sm text-[#243B53]">
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Schedule</div>
            <div className="mt-1 font-medium">{new Date(event.start_time).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Venue</div>
            <div className="mt-1 font-medium">{event.venue}</div>
          </div>
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Speaker</div>
            <div className="mt-1 font-medium">{event.speaker_name} ({event.speaker_title})</div>
          </div>
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Registrations</div>
            <div className="mt-1 font-mono font-medium">{event.registrations_count} delegates</div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#102A43] mb-2">Description</h2>
          <p className="text-sm text-[#627D98] leading-relaxed whitespace-pre-line">{event.description}</p>
        </div>

        {event.agenda && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-[#102A43] mb-2">Agenda</h2>
            <div className="text-sm text-[#627D98] whitespace-pre-line bg-slate-50 p-4 rounded-lg border border-[#D9E2EC]">
              {event.agenda}
            </div>
          </div>
        )}

        <button
          onClick={handleRegister}
          disabled={registered}
          className={`w-full py-3 px-6 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
            registered
              ? 'bg-[#27AB83] text-white cursor-default'
              : 'bg-[#168C91] hover:bg-[#14797E] text-white shadow-md'
          }`}
        >
          {registered ? 'You Are Registered For This Session' : 'Register Now'}
        </button>
      </div>
    </div>
  );
}
