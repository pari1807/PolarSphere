import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import api from '../api/client';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadEvent = () => {
    api.get(`/events/${id}/`)
      .then(res => {
        setEvent(res.data);
        setRegistered(res.data.is_registered);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const handleRegister = async () => {
    try {
      const res = await api.post(`/events/${id}/register/`);
      setRegistered(true);
      loadEvent();
      alert(res.data.message || 'Successfully registered for event.');
    } catch (err) {
      alert(err.response?.data?.error || 'Please sign in to register for events.');
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-6 py-12 text-center text-slate-400">Loading event details...</div>;
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-white">Event Not Found</h2>
        <Link to="/events" className="text-cyan-300 mt-4 inline-block hover:underline">← Back to events</Link>
      </div>
    );
  }

  const isCancelled = event.status === 'cancelled';
  const isFull = event.max_participants && event.registrations_count >= event.max_participants;
  const deadlinePassed = event.registration_deadline && new Date() > new Date(event.registration_deadline);
  const disabled = registered || isCancelled || isFull || deadlinePassed;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 no-underline">
        <ArrowLeft size={16} /> Back to Events List
      </Link>

      <div className="bg-[#0B1C2D] rounded-2xl border border-white/10 p-8 shadow-xl">
        {event.banner_image && (
          <img src={event.banner_image} alt={event.title} className="w-full max-h-64 object-cover rounded-xl mb-6 border border-white/10" />
        )}

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded bg-cyan-500/15 text-cyan-300 text-xs font-mono uppercase">
            {event.type_display}
          </span>
          {isCancelled && (
            <span className="px-3 py-1 rounded bg-red-500/15 text-red-300 text-xs font-mono uppercase">
              Cancelled
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-3 mb-4">{event.title}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-[#07131F] border border-white/10 mb-6 text-sm text-slate-200">
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase">Schedule</div>
            <div className="mt-1 font-medium">{new Date(event.start_time).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase">Venue</div>
            <div className="mt-1 font-medium">{event.venue}</div>
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase">Speaker</div>
            <div className="mt-1 font-medium">{event.speaker_name} {event.speaker_title && `(${event.speaker_title})`}</div>
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase">Registrations</div>
            <div className="mt-1 font-mono font-medium text-cyan-300">
              {event.registrations_count} {event.max_participants ? `/ ${event.max_participants} max` : 'delegates'}
            </div>
          </div>
        </div>

        {registered && event.meeting_url && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
            <span className="text-xs text-emerald-300 font-semibold">Live Virtual Session Link Unlocked</span>
            <a href={event.meeting_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-mono text-white bg-[#168C91] px-3 py-1.5 rounded-lg no-underline">
              Join Online Session <ExternalLink size={13} />
            </a>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-lg font-bold text-white mb-2">Description</h2>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{event.description}</p>
        </div>

        {event.agenda && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-white mb-2">Agenda</h2>
            <div className="text-sm text-slate-300 whitespace-pre-line bg-[#07131F] p-4 rounded-xl border border-white/10 font-mono">
              {event.agenda}
            </div>
          </div>
        )}

        <button
          onClick={handleRegister}
          disabled={disabled}
          className={`w-full py-3 px-6 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
            registered
              ? 'bg-[#27AB83] text-white cursor-default'
              : isCancelled || isFull || deadlinePassed
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-[#168C91] hover:bg-[#14797E] text-white shadow-lg'
          }`}
        >
          {registered
            ? 'You Are Registered For This Session'
            : isCancelled
            ? 'Event Cancelled'
            : isFull
            ? 'Participant Limit Reached'
            : deadlinePassed
            ? 'Registration Deadline Closed'
            : 'Register Now'}
        </button>
      </div>
    </div>
  );
}
