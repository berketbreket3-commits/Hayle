import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { ActiveFocusTimer, FocusSessionLog, SubjectData, SubjectId } from '../types/study';
import { audioEngine, type SoundscapeId } from '../utils/audio';
import { SubjectIcon3D } from './SubjectIcons3D';

interface FocusTabProps {
  subjects: SubjectData[];
  focusLogs: FocusSessionLog[];
  after3pmReminder: boolean;
  timer: ActiveFocusTimer;
  onSetMode: (mode: '25/5' | '50/10' | 'custom', customMins?: number) => void;
  onSetSubject: (id: SubjectId) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onCompleteNow: () => void;
  onTap: () => void;
}

const SOUNDSCAPES: Array<{ id: SoundscapeId; label: string; desc: string }> = [
  { id: 'off', label: 'Silence', desc: 'Off' },
  { id: 'rain', label: 'Rain', desc: 'Soft drops' },
  { id: 'brown', label: 'Brown', desc: 'Deep rumble' },
  { id: 'pink', label: 'Pink', desc: 'Airy balance' },
  { id: 'drone', label: 'Drone', desc: 'Calm harmonics' },
];

export const FocusTab: React.FC<FocusTabProps> = ({
  subjects,
  focusLogs,
  after3pmReminder,
  timer,
  onSetMode,
  onSetSubject,
  onToggleRun,
  onReset,
  onCompleteNow,
  onTap,
}) => {
  const [customMins, setCustomMins] = useState(35);
  const [sound, setSound] = useState<SoundscapeId>(() => audioEngine.getCurrent());
  const [volume, setVolume] = useState(0.45);

  const progress = timer.totalSeconds > 0 ? 1 - timer.secondsLeft / timer.totalSeconds : 0;
  const mins = Math.floor(timer.secondsLeft / 60);
  const secs = timer.secondsLeft % 60;
  const timeDisplay = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const totalFocusMins = focusLogs.reduce((acc, l) => acc + l.minutes, 0);
  const totalHours = (totalFocusMins / 60).toFixed(1);
  const activeSubject = subjects.find((s) => s.id === timer.subjectId) ?? subjects[0];
  const isAfter3pm = new Date().getHours() >= 15;

  const handleSoundSelect = (id: SoundscapeId) => {
    onTap();
    setSound(id);
    audioEngine.setVolume(volume);
    audioEngine.playSoundscape(id);
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    audioEngine.setVolume(v);
  };

  const circleRadius = 96;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="space-y-4 pb-32">
      <div className="pt-1 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[22px] font-bold text-slate-900 dark:text-slate-50 font-display">
            Focus
          </h2>
          <span className="text-[15px] font-light text-slate-500 dark:text-slate-400">
            Deep Study Timer
          </span>
        </div>
        <span className="text-[12px] font-bold tabular-nums text-[var(--accent)]">
          {totalHours} hrs total
        </span>
      </div>

      {/* After 3:00 PM Smart Reminder */}
      {after3pmReminder && isAfter3pm && !timer.isRunning && (
        <div className="glass-smoked p-3.5 text-white flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-500/25 border border-sky-300/30 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4 text-sky-300" />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-bold">Afternoon Study Window</p>
            <p className="text-[11px] text-white/75 leading-snug">
              It’s past 3:00 PM — ideal for one 25 or 50 minute session on {activeSubject.name}.
            </p>
          </div>
        </div>
      )}

      {/* Mode Switcher */}
      <div className="glass-crystal-sm p-1 rounded-full grid grid-cols-3 gap-1">
        {(['25/5', '50/10', 'custom'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              onTap();
              onSetMode(m, customMins);
            }}
            className={`min-h-[38px] rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
              timer.mode === m
                ? 'bg-[var(--accent)] text-white shadow-[0_4px_12px_var(--accent-glow)]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {m === 'custom' ? 'Custom' : m}
          </button>
        ))}
      </div>

      {timer.mode === 'custom' && (
        <div className="glass-crystal-sm rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
          <span className="text-[12px] font-semibold text-slate-700 dark:text-slate-200">
            Custom minutes
          </span>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={5}
              max={120}
              step={5}
              value={customMins}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCustomMins(v);
                if (!timer.isRunning) onSetMode('custom', v);
              }}
              className="w-28 accent-[var(--accent)]"
            />
            <span className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-white w-12 text-right">
              {customMins}m
            </span>
          </div>
        </div>
      )}

      {/* Liquid Glass Countdown Orb */}
      <div className="glass-crystal p-5 flex flex-col items-center">
        <div className="relative w-[228px] h-[228px] flex items-center justify-center">
          {/* Soft Liquid Glow */}
          <motion.div
            animate={timer.isRunning ? { scale: [1, 1.08, 1], opacity: [0.45, 0.72, 0.45] } : { scale: 1, opacity: 0.35 }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-6 rounded-full blur-2xl pointer-events-none"
            style={{ background: 'var(--accent)' }}
          />
          <svg className="w-full h-full -rotate-90" viewBox="0 0 220 220" aria-hidden="true">
            <circle
              cx="110"
              cy="110"
              r={circleRadius}
              fill="none"
              stroke="currentColor"
              className="text-slate-900/10 dark:text-white/12"
              strokeWidth="12"
            />
            <circle
              cx="110"
              cy="110"
              r={circleRadius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-700 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 mb-1">
              {timer.isBreak ? 'Recovery Break' : activeSubject.name}
            </span>
            <span className="text-[44px] font-bold tracking-tight font-mono-num text-slate-900 dark:text-white leading-none">
              {timeDisplay}
            </span>
            <span className="text-[11px] font-medium text-[var(--accent)] mt-2">
              {timer.isRunning ? 'In deep focus' : 'Ready when you are'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 mt-4 w-full">
          <button
            type="button"
            onClick={() => {
              onTap();
              onReset();
            }}
            className="w-12 h-12 rounded-full glass-crystal-sm flex items-center justify-center text-slate-700 dark:text-slate-200 active:scale-90 transition-transform cursor-pointer"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              onTap();
              onToggleRun();
            }}
            className="h-14 px-8 rounded-full text-white font-bold text-[14px] flex items-center gap-2 shadow-[0_12px_26px_var(--accent-glow)] active:scale-95 transition-transform cursor-pointer"
            style={{
              background:
                'linear-gradient(135deg, var(--accent-soft) 0%, var(--accent) 55%, var(--accent-strong) 100%)',
            }}
          >
            {timer.isRunning ? (
              <>
                <Pause className="w-5 h-5" /> Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" /> Start Focus
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onTap();
              onCompleteNow();
            }}
            className="w-12 h-12 rounded-full glass-crystal-sm flex items-center justify-center text-emerald-600 dark:text-emerald-400 active:scale-90 transition-transform cursor-pointer"
            aria-label="Finish and log session"
          >
            <CheckCircle2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Subject Selector */}
      <div className="glass-crystal p-4">
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 mb-2.5">
          Link Session to Subject
        </p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {subjects.map((sub) => {
            const active = sub.id === timer.subjectId;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  onTap();
                  onSetSubject(sub.id);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-2xl shrink-0 border transition-all cursor-pointer min-h-[44px] ${
                  active
                    ? 'bg-[var(--accent)] text-white border-white/30 shadow-[0_6px_14px_var(--accent-glow)]'
                    : 'bg-white/60 dark:bg-white/8 text-slate-800 dark:text-slate-200 border-white/80 dark:border-white/12'
                }`}
              >
                <SubjectIcon3D subjectId={sub.id} size={24} />
                <span className="text-[12px] font-semibold whitespace-nowrap">{sub.shortCode}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 100% Offline Web Audio Soundscapes */}
      <div className="glass-crystal p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Headphones className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-[14px] font-bold text-slate-900 dark:text-slate-50 font-display">
              Offline Soundscapes
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-300">
            Web Audio
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {SOUNDSCAPES.map((s) => {
            const active = sound === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSoundSelect(s.id)}
                className={`py-2.5 px-1 rounded-2xl text-center border transition-all cursor-pointer min-h-[54px] flex flex-col items-center justify-center ${
                  active
                    ? 'bg-[var(--accent)] text-white border-white/30 shadow-[0_4px_12px_var(--accent-glow)]'
                    : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200 border-white/70 dark:border-white/12'
                }`}
              >
                <span className="text-[11px] font-bold">{s.label}</span>
                <span
                  className={`text-[9px] mt-0.5 ${
                    active ? 'text-white/80' : 'text-slate-400 dark:text-slate-400'
                  }`}
                >
                  {s.desc}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <Volume2 className="w-4 h-4 text-slate-500 dark:text-slate-300 shrink-0" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="flex-1 accent-[var(--accent)]"
            aria-label="Soundscape volume"
          />
          <span className="text-[11px] font-bold tabular-nums text-slate-600 dark:text-slate-300 w-9 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>

      {/* Recent Focus Logs */}
      <div className="glass-crystal p-4">
        <h3 className="text-[14px] font-bold text-slate-900 dark:text-slate-50 font-display mb-2.5">
          Recent Sessions
        </h3>
        {focusLogs.length === 0 ? (
          <p className="text-[12px] text-slate-500 dark:text-slate-400 py-2">
            Complete a focus timer to log your first deep study session.
          </p>
        ) : (
          <div className="space-y-2">
            {focusLogs.slice(0, 6).map((log) => {
              const sub = subjects.find((s) => s.id === log.subjectId);
              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-900/6 dark:border-white/8 last:border-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {sub && <SubjectIcon3D subjectId={sub.id} size={30} />}
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-slate-900 dark:text-slate-50 truncate">
                        {sub?.name ?? log.subjectId}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {new Date(log.completedAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                        })}{' '}
                        · {log.mode}
                      </p>
                    </div>
                  </div>
                  <span className="text-[12px] font-bold tabular-nums text-[var(--accent)] shrink-0">
                    +{log.minutes} min
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
