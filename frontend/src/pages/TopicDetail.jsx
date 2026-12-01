import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, HelpCircle } from 'lucide-react';
import api from '../api/client';

export default function TopicDetail() {
  const { id } = useParams();
  const [topic, setTopic] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/learning/topics/${id}/`)
      .then(res => setTopic(res.data))
      .catch(() => {});

    api.get(`/learning/topics/${id}/quiz/`)
      .then(res => setQuiz(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSelectOption = (questionId, option) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmitQuiz = async () => {
    try {
      const res = await api.post(`/learning/topics/${id}/quiz/submit/`, { answers });
      setResult(res.data);
    } catch {
      alert('Please sign in to record quiz results.');
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-6 py-12 text-center text-[#627D98]">Loading module...</div>;
  }

  if (!topic) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-[#102A43]">Module Not Found</h2>
        <Link to="/learning" className="text-[#168C91] mt-4 inline-block hover:underline">← Back to academy</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <Link to="/learning" className="inline-flex items-center gap-1.5 text-sm text-[#627D98] hover:text-[#102A43] mb-6">
        <ArrowLeft size={16} /> Back to Learning Hub
      </Link>

      <div className="bg-white rounded-xl border border-[#D9E2EC] p-8 shadow-sm mb-8">
        <span className="px-3 py-1 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase">
          {topic.level_display}
        </span>
        <h1 className="text-3xl font-bold text-[#102A43] mt-3 mb-4">{topic.title}</h1>
        <div className="text-sm text-[#627D98] leading-relaxed whitespace-pre-line border-t border-[#D9E2EC] pt-6">
          {topic.content}
        </div>
      </div>

      {/* Interactive Quiz Section */}
      {quiz && quiz.questions && quiz.questions.length > 0 && (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[#102A43] mb-2 flex items-center gap-2">
            <HelpCircle size={20} className="text-[#168C91]" />
            Knowledge Assessment: {quiz.title}
          </h2>
          <p className="text-xs text-[#627D98] mb-6">Passing score: {quiz.passing_score}%</p>

          <div className="space-y-6">
            {quiz.questions.map((q, idx) => (
              <div key={q.id} className="p-4 rounded-lg bg-slate-50 border border-[#D9E2EC]">
                <p className="font-semibold text-sm text-[#102A43] mb-3">
                  {idx + 1}. {q.question_text}
                </p>
                <div className="space-y-2">
                  {['A', 'B', 'C', 'D'].map(opt => {
                    const optKey = `option_${opt.toLowerCase()}`;
                    if (!q[optKey]) return null;
                    const isSelected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelectOption(q.id, opt)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                          isSelected
                            ? 'bg-[#168C91] text-white border-[#168C91]'
                            : 'bg-white text-[#243B53] border-[#D9E2EC] hover:bg-slate-100'
                        }`}
                      >
                        <span className="font-bold">{opt}.</span>
                        <span>{q[optKey]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {result ? (
              <div className={`p-4 rounded-lg text-center ${result.passed ? 'bg-green-50 text-[#27AB83]' : 'bg-amber-50 text-amber-700'}`}>
                <h3 className="font-bold text-lg">Score: {result.score}% ({result.correct} / {result.total})</h3>
                <p className="text-xs mt-1">{result.passed ? 'Module Passed! Certification credit awarded.' : 'Try again to improve your score.'}</p>
              </div>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                className="w-full py-3 px-6 bg-[#168C91] hover:bg-[#14797E] text-white font-semibold rounded-lg text-sm shadow-sm cursor-pointer"
              >
                Submit Answers
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
