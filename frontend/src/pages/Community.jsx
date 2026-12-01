import { useState, useEffect } from 'react';
import { MessageSquare, HelpCircle, Users, Vote, Send, Plus } from 'lucide-react';
import api, { resolveBackendUrl } from '../api/client';

export default function Community() {
  const [communities, setCommunities] = useState([]);
  const [threads, setThreads] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('Polar Dynamics');
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadContent, setNewThreadContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = () => {
    api.get('/community/communities/').then(res => setCommunities(res.data)).catch(() => {});
    api.get('/community/threads/').then(res => setThreads(res.data)).catch(() => {});
    api.get('/community/questions/').then(res => setQuestions(res.data)).catch(() => {});
    api.get('/community/polls/').then(res => setPolls(res.data)).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const handleJoinCommunity = async (communityId) => {
    try {
      const res = await api.post(`/community/communities/${communityId}/join/`);
      alert(res.data.message);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Please sign in to join a scientific community.');
    }
  };

  const handleCreateThread = async (e) => {
    e.preventDefault();
    if (!newThreadTitle.trim() || !newThreadContent.trim()) return;
    try {
      await api.post('/community/threads/create/', {
        title: newThreadTitle,
        content: newThreadContent,
        category: 'General Science',
      });
      setNewThreadTitle('');
      setNewThreadContent('');
      loadAll();
    } catch {
      alert('Please sign in to start a discussion thread.');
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
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <div>
        <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Collaboration & Outreach</span>
        <h1 className="text-3xl font-bold text-white mt-1">Community & Scientist Inquiries</h1>
        <p className="text-sm text-slate-400 mt-1">
          Published polar communities, discussion threads, live polls, and direct Q&A with researchers.
        </p>
      </div>

      {/* Published Communities */}
      {communities.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Users size={20} className="text-cyan-400" />
            Scientific Communities
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {communities.map(c => (
              <div key={c.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 hover:border-cyan-400/40 p-5 flex flex-col justify-between transition-colors">
                <div>
                  {c.cover_image && (
                    <img src={resolveBackendUrl(c.cover_image)} alt={c.name} className="w-full h-32 object-cover rounded-lg mb-3 border border-white/10" />
                  )}
                  <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase">
                    {c.category}
                  </span>
                  <h3 className="font-bold text-lg text-white mt-2 mb-1">{c.name}</h3>
                  <p className="text-xs text-slate-400 mb-3 line-clamp-3">{c.description}</p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400">{c.members_count} members · {c.policy_display}</span>
                  <button
                    onClick={() => handleJoinCommunity(c.id)}
                    disabled={!!c.membership_status}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      c.membership_status === 'approved'
                        ? 'bg-[#27AB83] text-white cursor-default'
                        : c.membership_status === 'pending'
                        ? 'bg-amber-500/20 text-amber-300 cursor-default'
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
          <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <MessageSquare size={20} className="text-cyan-400" />
              Active Discussions
            </h2>

            <form onSubmit={handleCreateThread} className="mb-6 p-4 rounded-xl bg-[#07131F] border border-white/10 space-y-2.5">
              <input
                type="text"
                placeholder="Start a new discussion title..."
                value={newThreadTitle}
                onChange={e => setNewThreadTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B1C2D] border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <textarea
                rows={2}
                placeholder="Share field observations, data questions, or methodology..."
                value={newThreadContent}
                onChange={e => setNewThreadContent(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B1C2D] border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button type="submit" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer">
                <Plus size={14} /> Post Discussion
              </button>
            </form>

            <div className="space-y-3">
              {threads.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No discussions posted yet.</p>
              ) : threads.map(t => (
                <div key={t.id} className="p-4 rounded-lg bg-[#07131F] border border-white/10 hover:border-cyan-400/40 transition-colors">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 uppercase">
                    {t.category}
                  </span>
                  <h3 className="font-semibold text-base text-white mt-2 mb-1">{t.title}</h3>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Posted by {t.author_name}</span>
                    <span className="font-mono">{t.comments_count} replies</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ask a Scientist */}
          <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <HelpCircle size={20} className="text-cyan-400" />
              Ask a Polar Scientist
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Submit your inquiry regarding sea-ice physics, glacial microbiology, or climate models.
            </p>

            <form onSubmit={handleAsk} className="space-y-3 mb-6">
              <textarea
                rows={3}
                required
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Type your scientific question..."
                className="w-full p-3 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              <div className="flex justify-between items-center">
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="px-3 py-1.5 bg-[#07131F] border border-white/15 rounded-lg text-xs text-white"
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
              {questions.map(q => (
                <div key={q.id} className="p-4 rounded-lg bg-[#07131F] border border-white/10">
                  <p className="font-semibold text-xs text-white mb-1">Q: {q.question_text}</p>
                  {q.answer_text ? (
                    <p className="text-xs text-slate-300 mt-2 pl-3 border-l-2 border-[#168C91]">
                      {q.answer_text} <span className="text-cyan-300 font-medium">— {q.answered_by_name}</span>
                    </p>
                  ) : (
                    <span className="text-[11px] text-amber-300">Approved · Awaiting specialist response</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Community Polls Column */}
        <div className="space-y-6">
          <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Vote size={18} className="text-cyan-400" />
              Field Polls
            </h2>

            {polls.map(poll => (
              <div key={poll.id} className="mb-6 last:mb-0">
                <h3 className="text-sm font-semibold text-white mb-3">{poll.question}</h3>
                <div className="space-y-2">
                  {poll.choices?.map(c => (
                    <button
                      key={c.id}
                      onClick={() => handleVote(poll.id, c.id)}
                      className="w-full text-left p-2.5 rounded-lg bg-[#07131F] border border-white/10 hover:border-cyan-400 text-xs font-medium text-slate-200 flex justify-between items-center transition-colors cursor-pointer"
                    >
                      <span>{c.choice_text}</span>
                      <span className="font-mono text-cyan-300">{c.percentage ?? 0}%</span>
                    </button>
                  ))}
                </div>
                <div className="text-[11px] text-slate-400 mt-2 text-right font-mono">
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
