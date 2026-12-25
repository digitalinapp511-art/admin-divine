import React, { useEffect, useState } from 'react';
import { HelpCircle, Plus, Trash2, Trophy } from 'lucide-react';
import { quizService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const INITIAL_FORM = {
  category: 'रामायण',
  question: '',
  option0: '',
  option1: '',
  option2: '',
  option3: '',
  correctIndex: 0,
  explanation: '',
};

const QuizAdminPage = () => {
  const { toast } = useToast();
  const [questions, setQuestions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [tab, setTab] = useState('questions');
  const [form, setForm] = useState(INITIAL_FORM);

  const loadData = async () => {
    try {
      const [qs, lb] = await Promise.all([
        quizService.getQuestions(),
        quizService.getLeaderboard(),
      ]);
      setQuestions(qs);
      setLeaderboard(lb);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load quiz data'));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const options = [form.option0, form.option1, form.option2, form.option3]
      .map((s) => s.trim())
      .filter(Boolean);
    if (!form.question.trim() || options.length < 2) {
      toast.error('Enter question and at least 2 options');
      return;
    }
    try {
      await quizService.createQuestion({
        category: form.category,
        question: form.question.trim(),
        options,
        correctIndex: Number(form.correctIndex),
        explanation: form.explanation.trim(),
      });
      toast.success('Quiz question added!');
      setForm(INITIAL_FORM);
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add question'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await quizService.removeQuestion(id);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
      toast.success('Question deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <HelpCircle className="h-6 w-6 text-[#E9A832]" />
            Dharmik Quiz &amp; Leaderboard
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Manage Ramayan, Mahabharat, Gita &amp; Puran quiz questions.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('questions')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'questions'
                ? 'bg-[#E9A832] text-[#1A0B26]'
                : 'border border-white/15 bg-white/5 text-[#C8B6D8]'
            }`}
          >
            Questions ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('leaderboard')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'leaderboard'
                ? 'bg-[#E9A832] text-[#1A0B26]'
                : 'border border-white/15 bg-white/5 text-[#C8B6D8]'
            }`}
          >
            <Trophy className="h-4 w-4" /> Leaderboard
          </button>
        </div>
      </div>

      {tab === 'questions' ? (
        <>
          <form
            onSubmit={handleSubmit}
            className="grid gap-3 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-5 md:grid-cols-2"
          >
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white"
            >
              <option value="रामायण">रामायण</option>
              <option value="महाभारत">महाभारत</option>
              <option value="भगवद्गीता">भगवद्गीता</option>
              <option value="पुराण">पुराण</option>
            </select>
            <select
              value={form.correctIndex}
              onChange={(e) => setForm({ ...form, correctIndex: Number(e.target.value) })}
              className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white"
            >
              <option value={0}>Correct: Option 1</option>
              <option value={1}>Correct: Option 2</option>
              <option value={2}>Correct: Option 3</option>
              <option value={3}>Correct: Option 4</option>
            </select>
            <input
              type="text"
              placeholder="Question text..."
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
            />
            {[0, 1, 2, 3].map((i) => (
              <input
                key={i}
                type="text"
                placeholder={`Option ${i + 1}`}
                value={form[`option${i}`]}
                onChange={(e) => setForm({ ...form, [`option${i}`]: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
              />
            ))}
            <input
              type="text"
              placeholder="Explanation shown after answering..."
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
            />
            <div className="flex justify-end md:col-span-2">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26]"
              >
                <Plus className="h-4 w-4" /> Add Question
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {questions.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
                No quiz questions found yet. Add your first question above.
              </div>
            ) : (
              questions.map((q) => (
              <div
                key={q._id}
                className="rounded-2xl border border-white/10 bg-[#230E34] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-[#E9A832]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#FEDB7A]">
                      {q.category}
                    </span>
                    <h3 className="mt-2 font-semibold text-white">{q.question}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(q._id)}
                    className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(q.options || []).map((opt, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg px-3 py-1.5 text-xs ${
                        idx === q.correctIndex
                          ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                          : 'bg-white/5 text-[#C8B6D8]'
                      }`}
                    >
                      {idx + 1}. {opt}
                    </div>
                  ))}
                </div>
              </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E9A832]/20 bg-[#230E34]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-[#C8B6D8]">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Devotee</th>
                <th className="px-4 py-3">High Score</th>
                <th className="px-4 py-3">Punya Points</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[#C8B6D8]">
                    No quiz scores submitted yet.
                  </td>
                </tr>
              ) : (
                leaderboard.map((row) => (
                  <tr key={row.rank} className="border-b border-white/5 text-white">
                    <td className="px-4 py-3 font-bold text-[#FEDB7A]">#{row.rank}</td>
                    <td className="px-4 py-3">{row.name}</td>
                    <td className="px-4 py-3">{row.quizHighScore}</td>
                    <td className="px-4 py-3 text-emerald-300">{row.punyaPoints}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default QuizAdminPage;
