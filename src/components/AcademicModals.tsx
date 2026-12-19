import React, { useRef, useState } from 'react';
import {
  Archive,
  Check,
  Download,
  Lock,
  Printer,
  RotateCcw,
  School,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { AppState, ShiftMode } from '../types/study';
import {
  computeAttendanceStats,
  computeOverallAvg,
  computeSemesterAvg,
  computeStreamAvg,
  computeSubjectAvg,
  evaluateTrophies,
} from '../utils/analytics';
import { daysUntil, formatDualDateLine, formatEthiopianAmharic } from '../utils/ethiopianDate';
import { TrophyBadge3D } from './SubjectIcons3D';
import { ModalSheet } from './UtilityModals';

/* 1. Report Card & Export Modal */
export const ReportCardModal: React.FC<{
  state: AppState;
  onClose: () => void;
  showToast: (msg: string) => void;
}> = ({ state, onClose, showToast }) => {
  const fullAvg = computeOverallAvg(state.subjects, 'full');
  const natAvg = computeStreamAvg(state.subjects, 'natural', 'full');
  const socAvg = computeStreamAvg(state.subjects, 'social', 'full');
  const att = computeAttendanceStats(state);

  const handleExportCSV = () => {
    const rows = [
      ['Subject', 'Amharic', 'Sem 1 %', 'Sem 2 %', 'Full Year %'],
      ...state.subjects.map((s) => [
        s.name,
        s.amharicName,
        computeSemesterAvg(s.sem1)?.toFixed(1) ?? '',
        computeSemesterAvg(s.sem2)?.toFixed(1) ?? '',
        computeSubjectAvg(s, 'full')?.toFixed(1) ?? '',
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hailemeskel-grade10-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV report downloaded');
  };

  return (
    <ModalSheet
      title="Grade 10 Report Card"
      subtitle={`${state.milestones.schoolName} · ${formatDualDateLine(new Date())}`}
      onClose={onClose}
    >
      <div className="space-y-3">
        <div className="glass-vibrant p-4 text-white grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-[10px] text-white/80">Overall</p>
            <p className="text-[20px] font-bold tabular-nums">{fullAvg.toFixed(1)}%</p>
          </div>
          <div className="border-x border-white/20">
            <p className="text-[10px] text-white/80">Natural</p>
            <p className="text-[20px] font-bold tabular-nums">{natAvg.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-[10px] text-white/80">Attendance</p>
            <p className="text-[20px] font-bold tabular-nums">{att.pct}%</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/85 dark:bg-white/6 border border-white/80 dark:border-white/12 overflow-hidden">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-300">
                <th className="text-left py-2 px-3 font-semibold">Subject</th>
                <th className="text-right py-2 px-2 font-semibold">S1</th>
                <th className="text-right py-2 px-2 font-semibold">S2</th>
                <th className="text-right py-2 px-3 font-semibold">Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/6">
              {state.subjects.map((s) => {
                const s1 = computeSemesterAvg(s.sem1);
                const s2 = computeSemesterAvg(s.sem2);
                const full = computeSubjectAvg(s, 'full');
                return (
                  <tr key={s.id} className="text-slate-800 dark:text-slate-100">
                    <td className="py-2 px-3 font-semibold">{s.name}</td>
                    <td className="py-2 px-2 text-right tabular-nums">
                      {s1 !== null ? s1.toFixed(0) : '—'}
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums">
                      {s2 !== null ? s2.toFixed(0) : '—'}
                    </td>
                    <td
                      className={`py-2 px-3 text-right font-bold tabular-nums ${
                        full !== null && full < 75 ? 'text-rose-500' : 'text-[var(--accent)]'
                      }`}
                    >
                      {full !== null ? `${full.toFixed(1)}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-300 text-center">
          Social Science Avg: <strong>{socAvg.toFixed(1)}%</strong> · Student:{' '}
          <strong>{state.profile.name}</strong>
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] rounded-2xl text-white text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            <Printer className="w-4 h-4" /> Print PDF
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[44px] rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>
    </ModalSheet>
  );
};

/* 2. 3D Glass Trophy Room Modal */
export const TrophyRoomModal: React.FC<{ state: AppState; onClose: () => void }> = ({
  state,
  onClose,
}) => {
  const trophies = evaluateTrophies(state);
  const unlockedCount = trophies.filter((t) => t.unlocked).length;

  return (
    <ModalSheet
      title="Trophy Room"
      subtitle={`${unlockedCount} of ${trophies.length} crystal badges unlocked`}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {trophies.map((badge) => (
          <div
            key={badge.id}
            className={`rounded-2xl p-3.5 border flex items-center gap-3.5 ${
              badge.unlocked
                ? 'bg-white/85 dark:bg-white/10 border-white shadow-[0_8px_24px_-8px_rgba(29,97,255,0.22)]'
                : 'bg-slate-900/4 dark:bg-white/4 border-slate-200/60 dark:border-white/10 opacity-75'
            }`}
          >
            <TrophyBadge3D accent={badge.accent} unlocked={badge.unlocked} size={52} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[13px] font-bold text-slate-900 dark:text-slate-50 truncate">
                  {badge.title}
                </h4>
                <span className="text-[10px] font-bold tabular-nums text-[var(--accent)] shrink-0">
                  {badge.unlocked ? 'UNLOCKED' : `${badge.progress}%`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5 leading-snug">
                {badge.subtitle}
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${badge.progress}%`, background: badge.accent }}
                />
              </div>
              <p className="text-[9px] text-slate-400 mt-1 tabular-nums">
                {badge.metricLabel}
                {state.unlockedBadgeDates[badge.id]
                  ? ` · Earned ${state.unlockedBadgeDates[badge.id]}`
                  : ''}
              </p>
            </div>
          </div>
        ))}
      </div>
    </ModalSheet>
  );
};

/* 3. School Entry, Transfer & Archive Switcher Modal */
export const MilestonesModal: React.FC<{
  state: AppState;
  onUpdateMilestones: (patch: Partial<AppState['milestones']>) => void;
  onChangeShift: (shift: ShiftMode) => void;
  onArchiveSchool: (newSchoolName: string, academicYear: string) => void;
  onClose: () => void;
}> = ({ state, onUpdateMilestones, onChangeShift, onArchiveSchool, onClose }) => {
  const [newCheck, setNewCheck] = useState('');
  const [nextSchool, setNextSchool] = useState('');
  const [arcYear, setArcYear] = useState('2019 E.C.');
  const m = state.milestones;

  const entryDays = daysUntil(m.schoolEntryDate);
  const transferDays = daysUntil(m.schoolChangeDate);

  return (
    <ModalSheet
      title="School Entry & Transfer"
      subtitle="Track milestones, shifts, and archived school records"
      onClose={onClose}
    >
      <div className="space-y-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="glass-vibrant p-3.5 text-white">
            <p className="text-[10px] font-ethiopic text-white/85">የምገባበት ቀን</p>
            <p className="text-[11px] font-semibold">School Entry</p>
            <p className="text-[22px] font-bold tabular-nums font-display mt-1">
              {entryDays >= 0 ? `${entryDays}d` : 'Started'}
            </p>
            <p className="text-[9px] font-ethiopic text-white/80 mt-0.5">
              {formatEthiopianAmharic(m.schoolEntryDate)}
            </p>
          </div>
          <div className="glass-smoked p-3.5 text-white">
            <p className="text-[10px] font-ethiopic text-white/75">ትምህርት ቤት የምቀየርበት</p>
            <p className="text-[11px] font-semibold">School Transfer</p>
            <p className="text-[22px] font-bold tabular-nums font-display mt-1">
              {transferDays >= 0 ? `${transferDays}d` : 'Done'}
            </p>
            <p className="text-[9px] font-ethiopic text-white/75 mt-0.5">
              {formatEthiopianAmharic(m.schoolChangeDate)}
            </p>
          </div>
        </div>

        {/* Shift Switcher */}
        <div className="rounded-2xl bg-white/75 dark:bg-white/8 p-3 border border-white/80 dark:border-white/12">
          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-2">
            School Shift Mode
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(['morning', 'afternoon', 'fullday'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeShift(s)}
                className={`min-h-[38px] rounded-xl text-[11px] font-bold capitalize cursor-pointer ${
                  state.profile.shift === s
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s === 'fullday' ? 'Full Day' : s}
              </button>
            ))}
          </div>
        </div>

        {/* Transition Checklist */}
        <div className="rounded-2xl bg-white/75 dark:bg-white/8 p-3 border border-white/80 dark:border-white/12 space-y-2">
          <p className="text-[12px] font-bold text-slate-900 dark:text-slate-50">
            Transition Checklist
          </p>
          {m.checklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onUpdateMilestones({
                  checklist: m.checklist.map((c) =>
                    c.id === item.id ? { ...c, done: !c.done } : c
                  ),
                })
              }
              className="w-full flex items-center gap-2.5 text-left py-1 cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                  item.done
                    ? 'bg-emerald-500 text-white'
                    : 'border border-slate-300 dark:border-slate-500'
                }`}
              >
                {item.done && <Check className="w-3.5 h-3.5" />}
              </span>
              <span
                className={`text-[12px] ${
                  item.done
                    ? 'line-through text-slate-400'
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {item.label}
              </span>
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCheck.trim()) return;
              onUpdateMilestones({
                checklist: [
                  ...m.checklist,
                  { id: `cl-${Date.now()}`, label: newCheck.trim(), done: false },
                ],
              });
              setNewCheck('');
            }}
            className="flex gap-2 pt-1"
          >
            <input
              type="text"
              value={newCheck}
              onChange={(e) => setNewCheck(e.target.value)}
              placeholder="Add checklist item..."
              className="flex-1 h-9 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            />
            <button
              type="submit"
              className="px-3 h-9 rounded-xl text-white text-[12px] font-bold cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              Add
            </button>
          </form>
        </div>

        {/* School Archive Switcher */}
        <div className="rounded-2xl bg-white/75 dark:bg-white/8 p-3 border border-white/80 dark:border-white/12 space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Archive className="w-4 h-4 text-[var(--accent)]" />
            <p className="text-[12px] font-bold text-slate-900 dark:text-slate-50">
              School Archive Switcher
            </p>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-300">
            Active: <strong>{m.schoolName}</strong>
          </p>
          <div className="grid grid-cols-[1fr_92px] gap-2">
            <input
              type="text"
              value={nextSchool}
              onChange={(e) => setNextSchool(e.target.value)}
              placeholder="New school name..."
              className="h-9 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            />
            <input
              type="text"
              value={arcYear}
              onChange={(e) => setArcYear(e.target.value)}
              className="h-9 rounded-xl px-2 text-center bg-white dark:bg-slate-900 text-[11px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onArchiveSchool(nextSchool || m.schoolName, arcYear);
              setNextSchool('');
            }}
            className="w-full min-h-[38px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <School className="w-3.5 h-3.5" /> Save Read-Only Archive
          </button>

          {state.archives.map((arc) => (
            <div
              key={arc.id}
              className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-2.5 flex items-center justify-between"
            >
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-slate-800 dark:text-slate-100 truncate">
                  {arc.schoolName}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {arc.academicYear} · {arc.attendancePct}% att
                </p>
              </div>
              <span className="text-[13px] font-bold tabular-nums text-[var(--accent)] shrink-0">
                {arc.overallAvg.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </ModalSheet>
  );
};

/* 4. Settings Modal */
export const SettingsModal: React.FC<{
  state: AppState;
  onUpdateProfile: (patch: Partial<AppState['profile']>) => void;
  onUpdateMilestones: (patch: Partial<AppState['milestones']>) => void;
  onExportJSON: () => void;
  onImportJSON: (raw: string) => boolean;
  onLoadDemo: () => void;
  onClearAll: () => void;
  onClose: () => void;
}> = ({
  state,
  onUpdateProfile,
  onUpdateMilestones,
  onExportJSON,
  onImportJSON,
  onLoadDemo,
  onClearAll,
  onClose,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <ModalSheet title="Settings & Backup" subtitle="Personalize your offline Study OS" onClose={onClose}>
      <div className="space-y-3.5">
        {/* PWA Install Prompt */}
        {!isInstalled && (isInstallable || isIOS) && (
          <div className="glass-vibrant p-3.5 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Smartphone className="w-5 h-5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[12px] font-bold">Install StudyOS App</p>
                <p className="text-[10px] text-white/85">
                  {isIOS
                    ? 'Tap Share → Add to Home Screen'
                    : 'Fast offline Chrome standalone launch'}
                </p>
              </div>
            </div>
            {isInstallable && (
              <button
                type="button"
                onClick={install}
                className="px-3.5 py-2 rounded-xl bg-white text-slate-900 text-[11px] font-bold shrink-0 cursor-pointer"
              >
                Install
              </button>
            )}
          </div>
        )}

        {/* Profile */}
        <div className="rounded-2xl bg-white/75 dark:bg-white/8 p-3.5 space-y-2.5 border border-white/80 dark:border-white/12">
          <p className="text-[12px] font-bold text-slate-900 dark:text-slate-50">Profile</p>
          <div className="grid grid-cols-[1fr_84px] gap-2">
            <label className="text-[10px] font-medium text-slate-500 dark:text-slate-300">
              Student Name
              <input
                type="text"
                value={state.profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                className="mt-1 w-full h-9 rounded-xl px-3 bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
              />
            </label>
            <label className="text-[10px] font-medium text-slate-500 dark:text-slate-300">
              Target %
              <input
                type="number"
                min={50}
                max={100}
                value={state.profile.targetPct}
                onChange={(e) =>
                  onUpdateProfile({
                    targetPct: Math.max(50, Math.min(100, Number(e.target.value) || 90)),
                  })
                }
                className="mt-1 w-full h-9 rounded-xl px-2 text-center font-bold tabular-nums bg-white dark:bg-slate-900 text-[12px] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['morning', 'afternoon', 'fullday'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onUpdateProfile({ shift: s })}
                className={`min-h-[36px] rounded-xl text-[11px] font-bold capitalize cursor-pointer ${
                  state.profile.shift === s
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s === 'fullday' ? 'Full Day' : s}
              </button>
            ))}
          </div>
        </div>

        {/* Key Dates */}
        <div className="rounded-2xl bg-white/75 dark:bg-white/8 p-3.5 space-y-2.5 border border-white/80 dark:border-white/12">
          <p className="text-[12px] font-bold text-slate-900 dark:text-slate-50">
            Academic Dates
          </p>
          <div className="space-y-2">
            {[
              {
                label: 'National Exam Date',
                val: state.milestones.nationalExamDate,
                key: 'nationalExamDate' as const,
              },
              {
                label: 'School Entry Date (የምገባበት ቀን)',
                val: state.milestones.schoolEntryDate,
                key: 'schoolEntryDate' as const,
              },
              {
                label: 'School Transfer Date (የምቀየርበት ቀን)',
                val: state.milestones.schoolChangeDate,
                key: 'schoolChangeDate' as const,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-200"
              >
                <span className="font-medium truncate">{item.label}</span>
                <input
                  type="date"
                  value={item.val}
                  onChange={(e) => onUpdateMilestones({ [item.key]: e.target.value })}
                  className="h-9 rounded-xl px-2.5 bg-white dark:bg-slate-900 text-[11px] tabular-nums text-slate-900 dark:text-white border border-slate-200 dark:border-white/15 shrink-0"
                />
              </label>
            ))}
          </div>
        </div>

        {/* PIN & Sound */}
        <div className="rounded-2xl bg-white/75 dark:bg-white/8 p-3.5 space-y-3 border border-white/80 dark:border-white/12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-[12px] font-bold text-slate-900 dark:text-slate-50">
                4-Digit PIN Lock
              </span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateProfile({ pinEnabled: !state.profile.pinEnabled })}
              className={`w-12 h-7 rounded-full transition-colors p-0.5 cursor-pointer ${
                state.profile.pinEnabled ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-slate-600'
              }`}
              aria-label="Toggle PIN lock"
            >
              <span
                className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  state.profile.pinEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          {state.profile.pinEnabled && (
            <label className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
              <span>Passcode (4 digits)</span>
              <input
                type="text"
                maxLength={4}
                inputMode="numeric"
                value={state.profile.pinCode}
                onChange={(e) =>
                  onUpdateProfile({ pinCode: e.target.value.replace(/\D/g, '').slice(0, 4) })
                }
                className="w-20 h-9 rounded-xl text-center font-mono-num font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-white/15"
              />
            </label>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-slate-200/70 dark:border-white/10">
            <span className="text-[12px] font-bold text-slate-900 dark:text-slate-50">
              UI Glass Tap Sounds
            </span>
            <button
              type="button"
              onClick={() => onUpdateProfile({ uiSounds: !state.profile.uiSounds })}
              className={`w-12 h-7 rounded-full transition-colors p-0.5 cursor-pointer ${
                state.profile.uiSounds ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-slate-600'
              }`}
              aria-label="Toggle UI sound"
            >
              <span
                className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  state.profile.uiSounds ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Backup / Data Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJSON}
            className="min-h-[42px] rounded-2xl bg-white/85 dark:bg-white/10 text-slate-900 dark:text-white text-[12px] font-bold flex items-center justify-center gap-1.5 border border-white/80 dark:border-white/15 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[42px] rounded-2xl bg-white/85 dark:bg-white/10 text-slate-900 dark:text-white text-[12px] font-bold flex items-center justify-center gap-1.5 border border-white/80 dark:border-white/15 cursor-pointer"
          >
            <Upload className="w-4 h-4" /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') onImportJSON(reader.result);
              };
              reader.readAsText(file);
            }}
          />
          <button
            type="button"
            onClick={() => {
              onLoadDemo();
              onClose();
            }}
            className="min-h-[42px] rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Load Demo
          </button>
          <button
            type="button"
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true);
                return;
              }
              onClearAll();
              setConfirmClear(false);
              onClose();
            }}
            className={`min-h-[42px] rounded-2xl text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              confirmClear
                ? 'bg-rose-500 text-white'
                : 'bg-rose-500/12 text-rose-600 dark:text-rose-300'
            }`}
          >
            <Trash2 className="w-4 h-4" /> {confirmClear ? 'Confirm Clear' : 'Clear Data'}
          </button>
        </div>
      </div>
    </ModalSheet>
  );
};
