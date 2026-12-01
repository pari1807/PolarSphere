import { useState, useEffect } from 'react';
import { MessageSquare, HelpCircle, Users, Vote, Send } from 'lucide-react';
import api from '../api/client';

export default function Community() {
  const [communities, setCommunities] = useState([]);
  const [threads, setThreads] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('Polar Dynamics');
  const [submitting, setSubmitting] = useState(false);

  const loadCommunities = () => {
    api.get('/community/communities/')
      .then(res => setCommunities(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadCommunities();
    api.get('/community/threads/')
      .then(res => setThreads(res.data))
      .catch(() => {});

    api.get('/community/questions/')
      .then(res => setQuestions(res.data))
      .catch(() => {});

    api.get('/community/polls/')
      .then(res => setPolls(res.data))
      .catch(() => {});
  }, []);

  const handleJoinCommunity = async (communityId) => {
    try {
      const res = await api.post(`/community/communities/${communityId}/join/`);
      alert(res.data.message);
      loadCommunities();
    } catch (err) {
      alert(err.response?.data?.error || 'Please sign in to join a scientific community.');
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/community/questions/ask/', {
        question_text: newQuestion,
        topic: selectedTopic,
      });
      alert('Question submitted for moderation and expert response!');
      setNewQuestion('');
    } catch {
      alert('Please sign in to ask questions to the scientific team.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (pollId, choiceId) => {
    try {
      const res = await api.post(`/community/polls/${pollId}/vote/`, { choice_id: choiceId });
      setPolls(polls.map(p => p.id === pollId ? res.data : p));
    } catch (err) {
      alert(err.response?.data?.error || 'Vote could not be recorded.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#102A43]">Community & Scientist Inquiries</h1>
        <p className="text-sm text-[#627D98] mt-1">
          Peer-reviewed polar communities, discussion threads, live polls, and direct Q&A with active polar researchers.
        </p>
      </div>

      {/* Published Communities */}
      {communities.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-[#102A43] mb-4 flex items-center gap-2">
            <Users size={20} className="text-[#168C91]" />
            Scientific Communities
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {communities.map(c => (
              <div key={c.id} className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="px-2.5 py-0.5 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
                    {c.category}
                  </span>
                  <h3 className="font-bold text-lg text-[#102A43] mt-2 mb-1">{c.name}</h3>
                  <p className="text-xs text-[#627D98] mb-3 line-clamp-3">{c.description}</p>
                </div>
                <div className="pt-3 border-t border-[#D9E2EC] flex items-center justify-between text-xs">
                  <span className="font-mono text-[#627D98]">{c.members_count} members · {c.policy_display}</span>
                  <button
                    onClick={() => handleJoinCommunity(c.id)}
                    disabled={!!c.membership_status}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      c.membership_status === 'approved'
                        ? 'bg-[#27AB83] text-white cursor-default'
                        : c.membership_status === 'pending'
                        ? 'bg-amber-100 text-amber-800 cursor-default'
                        : 'bg-[#168C91] hover:bg-[#14797E] text-white'
                    }`}
                  >
                    {c.membership_status === 'approved' ? 'Joined' : c.membership_status === 'pending' ? 'Pending' : 'Join'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Forum Threads Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#102A43] mb-4 flex items-center gap-2">
              <MessageSquare size={20} className="text-[#168C91]" />
              Active Discussions
            </h2>
            <div className="space-y-4">
              {threads.map(t => (
                <div key={t.id} className="p-4 rounded-lg border border-[#D9E2EC] hover:border-[#168C91] transition-colors">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#627D98]">
                    {t.category}
                  </span>
                  <h3 className="font-semibold text-base text-[#102A43] mt-2 mb-1">{t.title}</h3>
                  <div className="flex items-center justify-between text-xs text-[#627D98]">
                    <span>Posted by {t.author_name}</span>
                    <span className="font-mono">{t.comments_count} replies</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ask a Scientist */}
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#102A43] mb-2 flex items-center gap-2">
              <HelpCircle size={20} className="text-[#168C91]" />
              Ask a Polar Scientist
            </h2>
            <p className="text-xs text-[#627D98] mb-4">
              Submit your inquiry regarding sea-ice physics, glacial microbiology, or climate models.
            </p>

            <form onSubmit={handleAsk} className="space-y-3 mb-6">
              <textarea
                rows={3}
                required
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Type your scientific question..."
                className="w-full p-3 border border-[#D9E2EC] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#168C91]"
              />
              <div className="flex justify-between items-center">
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="px-3 py-1.5 border border-[#D9E2EC] rounded-lg text-xs bg-white"
                >
                  <option value="Polar Dynamics">Polar Dynamics</option>
                  <option value="Glaciology">Glaciology</option>
                  <option value="Ecology">Marine Ecology</option>
                  <option value="Atmospheric Science">Atmospheric Science</option>
                </select>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-[#168C91] hover:bg-[#14797E] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send size={14} /> Submit Question
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {questions.slice(0, 3).map(q => (
                <div key={q.id} className="p-4 rounded-lg bg-slate-50 border border-[#D9E2EC]">
                  <p className="font-semibold text-xs text-[#102A43] mb-1">Q: {q.question_text}</p>
                  {q.answer_text ? (
                    <p className="text-xs text-[#243B53] mt-2 pl-3 border-l-2 border-[#168C91]">
                      {q.answer_text} <span className="text-[#627D98] font-medium">— {q.answered_by_name}</span>
                    </p>
                  ) : (
                    <span className="text-[11px] text-amber-600">Pending review from certified specialist</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Community Polls Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43] mb-4 flex items-center gap-2">
              <Vote size={18} className="text-[#168C91]" />
              Field Polls
            </h2>

            {polls.map(poll => (
              <div key={poll.id} className="mb-6 last:mb-0">
                <h3 className="text-sm font-semibold text-[#102A43] mb-3">{poll.question}</h3>
                <div className="space-y-2">
                  {poll.choices?.map(c => (
                    <button
                      key={c.id}
                      onClick={() => handleVote(poll.id, c.id)}
                      className="w-full text-left p-2.5 rounded-lg border border-[#D9E2EC] hover:border-[#168C91] text-xs font-medium text-[#243B53] flex justify-between items-center transition-colors cursor-pointer"
                    >
                      <span>{c.choice_text}</span>
                      <span className="font-mono text-[#627D98]">{c.percentage ?? 0}%</span>
                    </button>
                  ))}
                </div>
                <div className="text-[11px] text-[#627D98] mt-2 text-right font-mono">
                  Total votes: {poll.total_votes ?? 0}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
