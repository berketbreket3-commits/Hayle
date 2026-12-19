import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpenText,
  ChevronDown,
  ChevronUp,
  Layers,
  Plus,
  RotateCw,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  Flashcard,
  MistakeEntry,
  NoteEntry,
  SemesterFilter,
  SubjectData,
  SubjectId,
} from '../types/study';
import {
  computeSemesterAvg,
  computeSubjectAvg,
  getNeededScoreForTarget,
} from '../utils/analytics';
import { SubjectIcon3D } from './SubjectIcons3D';

interface SubjectsTabProps {
  subjects: SubjectData[];
  semester: SemesterFilter;
  targetPct: number;
  expandedId: SubjectId | null;
  onExpand: (id: SubjectId | null) => void;
  onUpdateMarkSlot: (
    subjectId: SubjectId,
    semester: 'sem1' | 'sem2',
    slotId: string,
    patch: { label?: string; earned?: number | null; maxWeight?: number }
  ) => void;
  onAddFlashcard: (subjectId: SubjectId, card: Omit<Flashcard, 'id'>) => void;
  onUpdateFlashcardConfidence: (
    subjectId: SubjectId,
    cardId: string,
    confidence: Flashcard['confidence']
  ) => void;
  onDeleteFlashcard: (subjectId: SubjectId, cardId: string) => void;
  onAddNote: (subjectId: SubjectId, note: Omit<NoteEntry, 'id' | 'updatedAt'>) => void;
  onDeleteNote: (subjectId: SubjectId, noteId: string) => void;
  onAddMistake: (subjectId: SubjectId, entry: Omit<MistakeEntry, 'id' | 'date'>) => void;
  onDeleteMistake: (subjectId: SubjectId, mistakeId: string) => void;
  onTap: () => void;
}

type InnerTab = 'marks' | 'flashcards' | 'notes' | 'mistakes';

export const SubjectsTab: React.FC<SubjectsTabProps> = ({
  subjects,
  semester,
  targetPct,
  expandedId,
  onExpand,
  onUpdateMarkSlot,
  onAddFlashcard,
  onUpdateFlashcardConfidence,
  onDeleteFlashcard,
  onAddNote,
  onDeleteNote,
  onAddMistake,
  onDeleteMistake,
  onTap,
}) => {
  const [query, setQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState<'all' | 'natural' | 'social' | 'language'>('all');
  const [innerTab, setInnerTab] = useState<InnerTab>('marks');
  const [markSem, setMarkSem] = useState<'sem1' | 'sem2'>(semester === 'sem2' ? 'sem2' : 'sem1');

  // Flashcard form & flip state
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [fcQ, setFcQ] = useState('');
  const [fcA, setFcA] = useState('');

  // Note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteLang, setNoteLang] = useState<'en' | 'am'>('en');

  // Mistake form
  const [mkTopic, setMkTopic] = useState('');
  const [mkLost, setMkLost] = useState('2');
  const [mkReason, setMkReason] = useState('');
  const [mkFix, setMkFix] = useState('');

  // Inline What-If remaining weight
  const [whatIfWeight, setWhatIfWeight] = useState('20');
  const [whatIfGoal, setWhatIfGoal] = useState(String(targetPct));

  const filtered = useMemo(() => {
    return subjects.filter((s) => {
      const matchStream = streamFilter === 'all' || s.stream === streamFilter;
      const matchQuery =
        !query.trim() ||
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.amharicName.includes(query);
      return matchStream && matchQuery;
    });
  }, [subjects, streamFilter, query]);

  const handleToggleSubject = (id: SubjectId) => {
    onTap();
    if (expandedId === id) {
      onExpand(null);
    } else {
      onExpand(id);
      setInnerTab('marks');
    }
  };

  return (
    <div className="space-y-4 pb-32">
      <div className="pt-1">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[22px] font-bold text-slate-900 dark:text-slate-50 font-display">
            Subjects
          </h2>
          <span className="text-[15px] font-light text-slate-500 dark:text-slate-400">
            13 Grade 10 Courses
          </span>
        </div>
      </div>

      {/* Search & Stream Filters */}
      <div className="space-y-2.5">
        <div className="glass-crystal-sm rounded-2xl px-3.5 flex items-center gap-2 min-h-[44px]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subjects or አማርኛ..."
            className="w-full bg-transparent text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none py-2"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'All (13)' },
              { id: 'natural', label: 'Natural Sci' },
              { id: 'social', label: 'Social Sci' },
              { id: 'language', label: 'Languages' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                onTap();
                setStreamFilter(f.id);
              }}
              className={`px-3.5 min-h-[36px] rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                streamFilter === f.id
                  ? 'text-white shadow-[0_4px_12px_var(--accent-glow)]'
                  : 'glass-crystal-sm text-slate-600 dark:text-slate-300'
              }`}
              style={
                streamFilter === f.id
                  ? { background: 'var(--accent)' }
                  : undefined
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subject List */}
      <div className="space-y-3">
        {filtered.map((sub) => {
          const avg = computeSubjectAvg(sub, semester);
          const s1Avg = computeSemesterAvg(sub.sem1);
          const s2Avg = computeSemesterAvg(sub.sem2);
          const isOpen = expandedId === sub.id;
          const activeSlots = sub[markSem];
          const needed = getNeededScoreForTarget(
            activeSlots,
            Number(whatIfWeight) || 0,
            Number(whatIfGoal) || targetPct
          );

          return (
            <div key={sub.id} className="glass-crystal overflow-hidden transition-shadow">
              {/* Header Row */}
              <button
                type="button"
                onClick={() => handleToggleSubject(sub.id)}
                className="w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer min-h-[68px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SubjectIcon3D subjectId={sub.id} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <h3 className="text-[14px] font-bold text-slate-900 dark:text-slate-50 truncate">
                        {sub.name}
                      </h3>
                      <span className="text-[11px] font-ethiopic text-slate-500 dark:text-slate-400 shrink-0">
                        {sub.amharicName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-300 tabular-nums mt-0.5">
                      <span>S1: {s1Avg !== null ? `${s1Avg.toFixed(0)}%` : '—'}</span>
                      <span>·</span>
                      <span>S2: {s2Avg !== null ? `${s2Avg.toFixed(0)}%` : '—'}</span>
                      <span>·</span>
                      <span>{sub.flashcards.length} cards</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p
                      className={`text-[16px] font-bold tabular-nums font-display leading-none ${
                        avg !== null && avg < 75
                          ? 'text-rose-500 dark:text-rose-400'
                          : 'text-slate-900 dark:text-slate-50'
                      }`}
                    >
                      {avg !== null ? `${avg.toFixed(1)}%` : '—'}
                    </p>
                    <div className="w-14 h-1.5 rounded-full bg-slate-900/10 dark:bg-white/15 mt-1.5 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.max(0, avg ?? 0))}%`,
                          background: avg !== null && avg < 75 ? '#F43F5E' : 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Expandable 4 Sub-Tab Panel */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden border-t border-slate-900/8 dark:border-white/10"
                  >
                    <div className="p-3.5 space-y-3">
                      {/* Inner 4 Tabs */}
                      <div className="grid grid-cols-4 gap-1 bg-slate-900/5 dark:bg-white/8 p-1 rounded-2xl">
                        {(
                          [
                            { id: 'marks', label: 'Marks' },
                            { id: 'flashcards', label: 'Cards' },
                            { id: 'notes', label: 'Notes' },
                            { id: 'mistakes', label: 'Mistakes' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              onTap();
                              setInnerTab(tab.id);
                            }}
                            className={`min-h-[34px] rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                              innerTab === tab.id
                                ? 'bg-white dark:bg-slate-800 text-[var(--accent)] shadow-sm'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {/* SUB-TAB 1: Marks (8 Slots/Sem) + Inline What-If */}
                      {innerTab === 'marks' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex gap-1.5">
                              {(['sem1', 'sem2'] as const).map((sKey) => (
                                <button
                                  key={sKey}
                                  type="button"
                                  onClick={() => setMarkSem(sKey)}
                                  className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                                    markSem === sKey
                                      ? 'bg-[var(--accent)] text-white'
                                      : 'bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {sKey === 'sem1' ? 'Sem 1' : 'Sem 2'}
                                </button>
                              ))}
                            </div>
                            <span className="text-[11px] font-bold tabular-nums text-[var(--accent)]">
                              Avg:{' '}
                              {computeSemesterAvg(activeSlots) !== null
                                ? `${computeSemesterAvg(activeSlots)!.toFixed(1)}%`
                                : '—'}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {activeSlots.map((slot) => {
                              const pct =
                                slot.earned !== null && slot.maxWeight > 0
                                  ? Math.round((slot.earned / slot.maxWeight) * 100)
                                  : null;
                              return (
                                <div
                                  key={slot.id}
                                  className="grid grid-cols-[1fr_54px_12px_54px_42px] items-center gap-1.5 bg-white/55 dark:bg-white/6 rounded-xl px-2.5 py-1.5 border border-white/60 dark:border-white/10"
                                >
                                  <input
                                    type="text"
                                    value={slot.label}
                                    onChange={(e) =>
                                      onUpdateMarkSlot(sub.id, markSem, slot.id, {
                                        label: e.target.value,
                                      })
                                    }
                                    className="text-[12px] font-medium bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none min-w-0"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.5"
                                    value={slot.earned ?? ''}
                                    placeholder="—"
                                    onChange={(e) =>
                                      onUpdateMarkSlot(sub.id, markSem, slot.id, {
                                        earned:
                                          e.target.value === ''
                                            ? null
                                            : Math.max(0, Number(e.target.value)),
                                      })
                                    }
                                    className="w-full h-8 rounded-lg bg-white/85 dark:bg-slate-900/70 text-center text-[12px] font-bold tabular-nums text-slate-900 dark:text-slate-50 border border-slate-200/80 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
                                  />
                                  <span className="text-center text-slate-400 text-[11px]">/</span>
                                  <input
                                    type="number"
                                    min={1}
                                    step="1"
                                    value={slot.maxWeight}
                                    onChange={(e) =>
                                      onUpdateMarkSlot(sub.id, markSem, slot.id, {
                                        maxWeight: Math.max(1, Number(e.target.value) || 1),
                                      })
                                    }
                                    className="w-full h-8 rounded-lg bg-white/60 dark:bg-slate-900/40 text-center text-[12px] font-medium tabular-nums text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-white/10 focus:outline-none"
                                  />
                                  <span
                                    className={`text-right text-[11px] font-bold tabular-nums ${
                                      pct === null
                                        ? 'text-slate-400'
                                        : pct >= 90
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : pct < 75
                                        ? 'text-rose-500'
                                        : 'text-[var(--accent)]'
                                    }`}
                                  >
                                    {pct !== null ? `${pct}%` : '—'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Inline What-If Predictor */}
                          <div className="rounded-2xl bg-[var(--accent)]/8 dark:bg-[var(--accent)]/15 border border-[var(--accent)]/20 p-3">
                            <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100 mb-2">
                              Inline What-If Calculator
                            </p>
                            <div className="flex items-center gap-2 text-[11px] flex-wrap">
                              <span className="text-slate-600 dark:text-slate-300">Goal</span>
                              <input
                                type="number"
                                value={whatIfGoal}
                                onChange={(e) => setWhatIfGoal(e.target.value)}
                                className="w-14 h-7 rounded-lg bg-white/85 dark:bg-slate-900/70 text-center font-bold tabular-nums text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
                              />
                              <span className="text-slate-600 dark:text-slate-300">% · Next weight</span>
                              <input
                                type="number"
                                value={whatIfWeight}
                                onChange={(e) => setWhatIfWeight(e.target.value)}
                                className="w-14 h-7 rounded-lg bg-white/85 dark:bg-slate-900/70 text-center font-bold tabular-nums text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
                              />
                            </div>
                            <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 mt-2 tabular-nums">
                              {needed === null
                                ? 'Enter a remaining assessment weight.'
                                : needed <= 0
                                ? `Goal already secured! Even 0/${whatIfWeight} keeps you ≥ ${whatIfGoal}%.`
                                : needed > Number(whatIfWeight)
                                ? `Needs ${needed}/${whatIfWeight} (exceeds max — raise earlier scores too).`
                                : `Score at least ${needed} / ${whatIfWeight} to hit ${whatIfGoal}%.`}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* SUB-TAB 2: Interactive Flip Flashcards */}
                      {innerTab === 'flashcards' && (
                        <div className="space-y-3">
                          {sub.flashcards.length === 0 ? (
                            <div className="text-center py-4 text-[12px] text-slate-500 dark:text-slate-400">
                              <Layers className="w-5 h-5 mx-auto mb-1 opacity-60" />
                              No flashcards yet for {sub.name}.
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              {sub.flashcards.map((card) => {
                                const isFlipped = Boolean(flippedMap[card.id]);
                                return (
                                  <div
                                    key={card.id}
                                    className="rounded-2xl border border-white/75 dark:border-white/15 bg-white/65 dark:bg-white/8 p-3"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onTap();
                                        setFlippedMap((m) => ({
                                          ...m,
                                          [card.id]: !m[card.id],
                                        }));
                                      }}
                                      className="w-full text-left cursor-pointer min-h-[60px]"
                                    >
                                      <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--accent)] mb-1">
                                        <span>{isFlipped ? 'ANSWER' : 'QUESTION'}</span>
                                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-300">
                                          <RotateCw className="w-3 h-3" /> Tap to flip
                                        </span>
                                      </div>
                                      <p className="text-[13px] font-medium text-slate-900 dark:text-slate-50 leading-snug">
                                        {isFlipped ? card.answer : card.question}
                                      </p>
                                    </button>
                                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-900/6 dark:border-white/10">
                                      <div className="flex gap-1">
                                        {(['new', 'learning', 'mastered'] as const).map((st) => (
                                          <button
                                            key={st}
                                            type="button"
                                            onClick={() =>
                                              onUpdateFlashcardConfidence(sub.id, card.id, st)
                                            }
                                            className={`px-2 py-0.5 rounded-full text-[9px] font-semibold capitalize cursor-pointer ${
                                              card.confidence === st
                                                ? st === 'mastered'
                                                  ? 'bg-emerald-500 text-white'
                                                  : st === 'learning'
                                                  ? 'bg-amber-500 text-white'
                                                  : 'bg-[var(--accent)] text-white'
                                                : 'bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-slate-300'
                                            }`}
                                          >
                                            {st}
                                          </button>
                                        ))}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => onDeleteFlashcard(sub.id, card.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                                        aria-label="Delete flashcard"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Add Flashcard Form */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!fcQ.trim() || !fcA.trim()) return;
                              onAddFlashcard(sub.id, {
                                question: fcQ.trim(),
                                answer: fcA.trim(),
                                confidence: 'new',
                              });
                              setFcQ('');
                              setFcA('');
                            }}
                            className="space-y-2 pt-2 border-t border-slate-900/8 dark:border-white/10"
                          >
                            <input
                              type="text"
                              value={fcQ}
                              onChange={(e) => setFcQ(e.target.value)}
                              placeholder="New question..."
                              className="w-full h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={fcA}
                              onChange={(e) => setFcA(e.target.value)}
                              placeholder="Answer..."
                              className="w-full h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="w-full min-h-[38px] rounded-xl text-white text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                              style={{ background: 'var(--accent)' }}
                            >
                              <Plus className="w-4 h-4" /> Add Flashcard
                            </button>
                          </form>
                        </div>
                      )}

                      {/* SUB-TAB 3: Formula & Notes Vault (EN / Amharic) */}
                      {innerTab === 'notes' && (
                        <div className="space-y-3">
                          {sub.notes.length === 0 ? (
                            <div className="text-center py-4 text-[12px] text-slate-500 dark:text-slate-400">
                              <BookOpenText className="w-5 h-5 mx-auto mb-1 opacity-60" />
                              Save formulas & key notes in English or አማርኛ.
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {sub.notes.map((n) => (
                                <div
                                  key={n.id}
                                  className="rounded-2xl bg-white/65 dark:bg-white/8 border border-white/75 dark:border-white/15 p-3"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <h4
                                      className={`text-[13px] font-bold text-slate-900 dark:text-slate-50 ${
                                        n.lang === 'am' ? 'font-ethiopic' : ''
                                      }`}
                                    >
                                      {n.title}
                                    </h4>
                                    <button
                                      type="button"
                                      onClick={() => onDeleteNote(sub.id, n.id)}
                                      className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                                      aria-label="Delete note"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p
                                    className={`text-[12px] text-slate-700 dark:text-slate-200 mt-1 whitespace-pre-wrap leading-relaxed ${
                                      n.lang === 'am' ? 'font-ethiopic' : ''
                                    }`}
                                  >
                                    {n.content}
                                  </p>
                                  <p className="text-[10px] text-slate-400 mt-1.5 tabular-nums">
                                    {n.lang === 'am' ? 'አማርኛ' : 'English'} · {n.updatedAt}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!noteTitle.trim() || !noteBody.trim()) return;
                              onAddNote(sub.id, {
                                title: noteTitle.trim(),
                                content: noteBody.trim(),
                                lang: noteLang,
                              });
                              setNoteTitle('');
                              setNoteBody('');
                            }}
                            className="space-y-2 pt-2 border-t border-slate-900/8 dark:border-white/10"
                          >
                            <div className="flex gap-1.5">
                              {(['en', 'am'] as const).map((lng) => (
                                <button
                                  key={lng}
                                  type="button"
                                  onClick={() => setNoteLang(lng)}
                                  className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                                    noteLang === lng
                                      ? 'bg-[var(--accent)] text-white'
                                      : 'bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {lng === 'en' ? 'English' : 'አማርኛ'}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              value={noteTitle}
                              onChange={(e) => setNoteTitle(e.target.value)}
                              placeholder={noteLang === 'am' ? 'ርዕስ...' : 'Formula or note title...'}
                              className={`w-full h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none ${
                                noteLang === 'am' ? 'font-ethiopic' : ''
                              }`}
                            />
                            <textarea
                              value={noteBody}
                              onChange={(e) => setNoteBody(e.target.value)}
                              rows={2}
                              placeholder={
                                noteLang === 'am'
                                  ? 'ቀመር ወይም ማስታወሻ...'
                                  : 'Write formula, rule, or summary...'
                              }
                              className={`w-full rounded-xl p-2.5 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none ${
                                noteLang === 'am' ? 'font-ethiopic' : ''
                              }`}
                            />
                            <button
                              type="submit"
                              className="w-full min-h-[38px] rounded-xl text-white text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                              style={{ background: 'var(--accent)' }}
                            >
                              <Plus className="w-4 h-4" /> Save Note
                            </button>
                          </form>
                        </div>
                      )}

                      {/* SUB-TAB 4: Mistake Log */}
                      {innerTab === 'mistakes' && (
                        <div className="space-y-3">
                          {sub.mistakes.length === 0 ? (
                            <div className="text-center py-4 text-[12px] text-slate-500 dark:text-slate-400">
                              <AlertCircle className="w-5 h-5 mx-auto mb-1 opacity-60" />
                              Track lost marks & lessons learned so they never repeat.
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {sub.mistakes.map((m) => (
                                <div
                                  key={m.id}
                                  className="rounded-2xl bg-rose-500/8 dark:bg-rose-500/15 border border-rose-500/20 p-3"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <h4 className="text-[13px] font-bold text-slate-900 dark:text-slate-50">
                                        {m.topic}
                                      </h4>
                                      <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-300 tabular-nums">
                                        -{m.marksLost} marks · {m.date}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => onDeleteMistake(sub.id, m.id)}
                                      className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                                      aria-label="Delete mistake log"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1.5">
                                    <strong>Why:</strong> {m.reason}
                                  </p>
                                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                                    <strong>Fix:</strong> {m.fix}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!mkTopic.trim() || !mkReason.trim()) return;
                              onAddMistake(sub.id, {
                                topic: mkTopic.trim(),
                                marksLost: Math.max(0.5, Number(mkLost) || 1),
                                reason: mkReason.trim(),
                                fix: mkFix.trim() || 'Review before next quiz.',
                              });
                              setMkTopic('');
                              setMkReason('');
                              setMkFix('');
                            }}
                            className="space-y-2 pt-2 border-t border-slate-900/8 dark:border-white/10"
                          >
                            <div className="grid grid-cols-[1fr_72px] gap-2">
                              <input
                                type="text"
                                value={mkTopic}
                                onChange={(e) => setMkTopic(e.target.value)}
                                placeholder="Topic (e.g. Kinematics)"
                                className="h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
                              />
                              <input
                                type="number"
                                min={0.5}
                                step="0.5"
                                value={mkLost}
                                onChange={(e) => setMkLost(e.target.value)}
                                placeholder="Lost"
                                className="h-9 rounded-xl px-2 text-center bg-white/80 dark:bg-slate-900/65 text-[12px] tabular-nums text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
                              />
                            </div>
                            <input
                              type="text"
                              value={mkReason}
                              onChange={(e) => setMkReason(e.target.value)}
                              placeholder="What caused the mistake?"
                              className="w-full h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={mkFix}
                              onChange={(e) => setMkFix(e.target.value)}
                              placeholder="Action plan to fix it..."
                              className="w-full h-9 rounded-xl px-3 bg-white/80 dark:bg-slate-900/65 text-[12px] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/15 focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="w-full min-h-[38px] rounded-xl text-white text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer bg-rose-500"
                            >
                              <Plus className="w-4 h-4" /> Log Mistake
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
