import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Lock } from 'lucide-react';

interface PinLockScreenProps {
  studentName: string;
  expectedPin: string;
  onUnlock: () => void;
  onTap: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  studentName,
  expectedPin,
  onUnlock,
  onTap,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);

  const handlePress = (val: string) => {
    onTap();
    if (digits.length >= 4) return;
    const next = digits + val;
    setDigits(next);
    setError(false);

    if (next.length === 4) {
      if (next === expectedPin) {
        window.setTimeout(onUnlock, 120);
      } else {
        setError(true);
        window.setTimeout(() => {
          setDigits('');
          setError(false);
        }, 520);
      }
    }
  };

  const handleBackspace = () => {
    onTap();
    setDigits((d) => d.slice(0, -1));
    setError(false);
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 bg-[var(--canvas)]">
      <motion.div
        animate={error ? { x: [-10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[330px] glass-crystal p-7 flex flex-col items-center"
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-[0_10px_24px_var(--accent-glow)] mb-4"
          style={{
            background: 'linear-gradient(135deg, var(--accent-soft), var(--accent-strong))',
          }}
        >
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-[20px] font-bold text-slate-900 dark:text-slate-50 font-display">
          {studentName}’s Study OS
        </h2>
        <p className="text-[12px] text-slate-500 dark:text-slate-300 mt-1">
          {error ? 'Wrong PIN. Try again.' : 'Enter your 4-digit passcode'}
        </p>

        {/* PIN Indicators */}
        <div className="flex items-center gap-4 my-6">
          {[0, 1, 2, 3].map((i) => {
            const filled = i < digits.length;
            return (
              <div
                key={i}
                className={`w-4 h-4 rounded-full transition-all duration-150 ${
                  error
                    ? 'bg-rose-500 scale-110'
                    : filled
                    ? 'bg-[var(--accent)] scale-110 shadow-[0_0_12px_var(--accent-glow)]'
                    : 'bg-slate-900/12 dark:bg-white/20'
                }`}
              />
            );
          })}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handlePress(k)}
              className="h-14 rounded-2xl glass-crystal-sm text-[20px] font-semibold tabular-nums text-slate-900 dark:text-slate-50 active:scale-95 transition-transform cursor-pointer"
            >
              {k}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handlePress('0')}
            className="h-14 rounded-2xl glass-crystal-sm text-[20px] font-semibold tabular-nums text-slate-900 dark:text-slate-50 active:scale-95 transition-transform cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-14 rounded-2xl glass-crystal-sm flex items-center justify-center text-slate-700 dark:text-slate-200 active:scale-95 transition-transform cursor-pointer"
            aria-label="Delete digit"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
