import React, { useState } from "react";
import { BookOpen, Calendar, Target, Sparkles, Loader2, ListChecks, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudyPlanResponse {
  response?: string;
  error?: string;
}

export default function App() {
  const [days, setDays] = useState("");
  const [subjects, setSubjects] = useState("");
  const [weakTopics, setWeakTopics] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPlan(null);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          days: parseInt(days),
          subjects,
          weak_topics: weakTopics,
        }),
      });

      const data: StudyPlanResponse = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate plan");
      }

      setPlan(data.response || "No plan returned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-slate-50 text-slate-900 font-sans flex flex-col overflow-hidden">
      {/* Navigation Header */}
      <nav className="h-16 shrink-0 px-8 border-b border-slate-200 bg-white flex items-center justify-between z-10 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <BookOpen className="text-white w-5 h-5" />
          </div>
          <span className="font-bold tracking-tight text-xl text-slate-900">AI Study Planner</span>
        </div>
        <div className="hidden md:flex space-x-8 text-sm font-semibold tracking-wide text-slate-500 uppercase">
          <span className="text-indigo-600 cursor-default">Planner</span>
          <span className="hover:text-slate-900 cursor-pointer transition-colors">Resources</span>
          <span className="hover:text-slate-900 cursor-pointer transition-colors">Analytics</span>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Side: Configuration Sidebar */}
        <aside className="w-85 bg-white border-r border-slate-200 p-8 flex flex-col overflow-y-auto shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
          <header className="mb-8">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">Setup</h2>
            <h1 className="text-xl font-bold text-slate-800">Plan Configuration</h1>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6 flex-1">
            <div className="space-y-2">
              <label htmlFor="days" className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                Duration (Days)
              </label>
              <input
                id="days"
                type="number"
                placeholder="e.g. 14"
                required
                min="1"
                max="30"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-300"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="subjects" className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                Subjects
              </label>
              <textarea
                id="subjects"
                rows={2}
                placeholder="Mathematics, Biology, Physics"
                required
                value={subjects}
                onChange={(e) => setSubjects(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-300 resize-none"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="weakTopics" className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                Focus Areas (Optional)
              </label>
              <textarea
                id="weakTopics"
                rows={3}
                placeholder="Organic Chemistry, Calculus..."
                value={weakTopics}
                onChange={(e) => setWeakTopics(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-300 resize-none"
              />
            </div>

            <button
              id="generate-button"
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:shadow-none flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Generate Plan
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </>
              )}
            </button>
          </form>

          <footer className="mt-8 pt-6 border-t border-slate-100">
            <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
              <p className="text-[11px] text-indigo-700 leading-relaxed font-medium">
                Powered by <strong>Lyzr Agent V3</strong>. 
                Optimized for maximum retention and study efficiency.
              </p>
            </div>
          </footer>
        </aside>

        {/* Right Side: Generation View */}
        <section className="flex-1 p-10 bg-slate-50 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!plan && !loading && !error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto"
              >
                <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center mb-6 shadow-sm border border-slate-200">
                  <Sparkles className="w-10 h-10 text-indigo-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-3">Ready to structure your learning?</h3>
                <p className="text-slate-500 leading-relaxed">
                  Enter your subjects and timeframe to the left. Lyzr AI will craft a day-by-day roadmap tailored to your weak spots.
                </p>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-4 max-w-lg mx-auto"
              >
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Generation Error</h4>
                  <p className="text-xs opacity-80">{error}</p>
                </div>
              </motion.div>
            )}

            {plan && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
              >
                <header className="flex justify-between items-end mb-10 pb-6 border-b border-slate-200/60">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                       <span className="text-[10px] px-2 py-1 bg-green-100 text-green-700 font-bold rounded-lg tracking-wider">READY</span>
                       <span className="text-[10px] px-2 py-1 bg-indigo-100 text-indigo-700 font-bold rounded-lg tracking-wider">OPTIMIZED</span>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 italic tracking-tight">Personalized Roadmap</h1>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-widest px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm"
                  >
                    Export as PDF
                  </button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
                  {plan.split('\n')
                    .filter(line => line.trim().length > 0)
                    .map((line, i) => {
                      const isHeader = line.toLowerCase().includes('day') || /^\d+\./.test(line);
                      if (isHeader) {
                        const dayNum = line.match(/\d+/)?.[0] || (i + 1).toString().padStart(2, '0');
                        return (
                          <div key={i} className="bg-white p-8 rounded-[28px] border border-slate-200 shadow-sm relative group hover:shadow-md transition-shadow flex flex-col">
                            <div className="flex justify-between items-start mb-6">
                              <span className="text-5xl font-serif italic text-slate-100 -ml-2 -mt-2 group-hover:text-indigo-50 transition-colors">{dayNum.padStart(2, '0')}</span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">SCHEDULED</span>
                            </div>
                            <h3 className="font-bold text-lg text-indigo-950 mb-3 line-clamp-2">{line.replace(/Day \d+:? ?/i, '').replace(/^\d+\. ?/, '')}</h3>
                            <div className="mt-auto pt-4 flex gap-2">
                              <span className="text-[9px] px-2 py-1 bg-slate-50 border border-slate-100 rounded-md text-slate-500 font-bold uppercase tracking-wider">Full Focus</span>
                              <div className="ml-auto w-8 h-1 rounded-full bg-slate-100 overflow-hidden">
                                <div className="h-full bg-indigo-500 w-1/3"></div>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div key={i} className="col-span-full bg-white/50 border border-dashed border-slate-200 p-4 rounded-2xl mb-2 last:mb-0">
                          <p className="text-sm text-slate-500 italic leading-relaxed">{line}</p>
                        </div>
                      );
                    })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
