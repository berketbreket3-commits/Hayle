import React from 'react';
import type { SubjectId } from '../types/study';

interface IconProps {
  subjectId: SubjectId;
  size?: number;
  className?: string;
}

export const SubjectIcon3D: React.FC<IconProps> = ({ subjectId, size = 40, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');

  const renderGlyph = () => {
    switch (subjectId) {
      case 'mathematics':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="50%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
              <linearGradient id={`h-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#BFDBFE" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <rect x="5" y="5" width="38" height="19" rx="11" fill={`url(#h-${uid})`} />
            <path d="M16 14.5H32L24 24L32 33.5H16" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="14" cy="11" r="2.2" fill="#FFFFFF" fillOpacity="0.7" />
          </>
        );
      case 'english':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="55%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#312E81" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="13" rx="14" ry="8" fill="#FFFFFF" fillOpacity="0.28" />
            <path d="M13 15C17 13.8 21 15 24 17.5V33C21 30.8 17 29.8 13 31Z" fill="#FFFFFF" fillOpacity="0.95" />
            <path d="M35 15C31 13.8 27 15 24 17.5V33C27 30.8 31 29.8 35 31Z" fill="#E0E7FF" fillOpacity="0.92" />
            <path d="M24 17.5V33" stroke="#4F46E5" strokeWidth="1.4" />
          </>
        );
      case 'amharic':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBBF24" />
                <stop offset="55%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.34" />
            <text x="24" y="31.5" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700" fontFamily="'Noto Sans Ethiopic', sans-serif">
              ሀ
            </text>
          </>
        );
      case 'afaan-oromo':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="55%" stopColor="#059669" />
                <stop offset="100%" stopColor="#064E3B" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            {/* Stylized glowing Odaa tree emblem */}
            <path d="M24 14C17.5 14 12.5 17.8 12.5 22.8C12.5 25.4 15.3 26.8 19.5 26.8H28.5C32.7 26.8 35.5 25.4 35.5 22.8C35.5 17.8 30.5 14 24 14Z" fill="#FFFFFF" fillOpacity="0.92" />
            <path d="M22.2 26.5L21.5 34H26.5L25.8 26.5Z" fill="#D1FAE5" />
          </>
        );
      case 'physics':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="55%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#0C4A6E" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.32" />
            <ellipse cx="24" cy="24" rx="11.5" ry="4.5" transform="rotate(35 24 24)" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
            <ellipse cx="24" cy="24" rx="11.5" ry="4.5" transform="rotate(-35 24 24)" fill="none" stroke="#E0F2FE" strokeWidth="2.1" />
            <circle cx="24" cy="24" r="3.4" fill="#FFFFFF" />
            <circle cx="32.5" cy="19" r="1.8" fill="#BAE6FD" />
          </>
        );
      case 'chemistry':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="55%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#4C1D95" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.32" />
            <path d="M20 13H28M21.5 13V20.5L15 31.8C14.2 33.1 15.1 34.7 16.6 34.7H31.4C32.9 34.7 33.8 33.1 33 31.8L26.5 20.5V13" fill="#FFFFFF" fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17.5 28H30.5L32.4 31.5C32.8 32.3 32.2 33.2 31.3 33.2H16.7C15.8 33.2 15.2 32.3 15.6 31.5Z" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="22.5" cy="24.5" r="1.5" fill="#F3E8FF" />
            <circle cx="26.5" cy="22" r="1.1" fill="#FFFFFF" />
          </>
        );
      case 'biology':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4ADE80" />
                <stop offset="55%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            <path d="M14 33C14 21 22 14 34 14C34 26 27 33 14 33Z" fill="#FFFFFF" fillOpacity="0.92" />
            <path d="M14.5 32.5C19 27.5 24 23 30 18.5" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            <path d="M21 26L26 26.5M23.5 22.5L23.5 18.5" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
          </>
        );
      case 'geography':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2DD4BF" />
                <stop offset="55%" stopColor="#0D9488" />
                <stop offset="100%" stopColor="#134E4A" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            <circle cx="24" cy="24" r="10.5" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
            <ellipse cx="24" cy="24" rx="4.8" ry="10.5" fill="none" stroke="#CCFBF1" strokeWidth="1.8" />
            <path d="M14 24H34M16 18.5H32M16 29.5H32" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          </>
        );
      case 'history':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#78350F" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            {/* Iconic carved obelisk / pillar */}
            <path d="M24 11L28 16L29.5 34H18.5L20 16Z" fill="#FFFFFF" fillOpacity="0.95" />
            <path d="M15.5 34H32.5" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M24 16V30M21.5 22H26.5M21 26.5H27" stroke="#B45309" strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
      case 'citizenship':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="55%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            <path d="M24 13L33 17V24C33 29.4 29 33.4 24 35.2C19 33.4 15 29.4 15 24V17Z" fill="#FFFFFF" fillOpacity="0.93" />
            <path d="M20 24L22.8 26.8L28.5 21" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'economics':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="55%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            <rect x="14" y="25" width="4.5" height="9" rx="2" fill="#FFE4E6" />
            <rect x="21.75" y="20" width="4.5" height="14" rx="2" fill="#FFFFFF" />
            <rect x="29.5" y="15" width="4.5" height="19" rx="2" fill="#FFFFFF" />
            <path d="M14.5 21L21 15.5L25.5 18L33 11.5" fill="none" stroke="#FFE4E6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'it':
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="55%" stopColor="#0891B2" />
                <stop offset="100%" stopColor="#164E63" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.3" />
            <rect x="13" y="15" width="22" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M19 20.5L16 23L19 25.5M29 20.5L32 23L29 25.5M25.5 19.5L22.5 26.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18 34.5H30" stroke="#CFFAFE" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'hpe':
      default:
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="55%" stopColor="#EA580C" />
                <stop offset="100%" stopColor="#9A3412" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="13" fill={`url(#g-${uid})`} />
            <ellipse cx="20" cy="12" rx="15" ry="7" fill="#FFFFFF" fillOpacity="0.32" />
            <path d="M24 33C17.5 28.4 13.5 24.3 13.5 19.6C13.5 16.5 15.9 14.2 18.8 14.2C20.9 14.2 22.8 15.4 24 17.2C25.2 15.4 27.1 14.2 29.2 14.2C32.1 14.2 34.5 16.5 34.5 19.6C34.5 24.3 30.5 28.4 24 33Z" fill="#FFFFFF" fillOpacity="0.95" />
            <path d="M18.5 22.5H21.2L22.6 19.5L25.2 25.2L26.8 22.5H29.5" fill="none" stroke="#EA580C" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`shrink-0 drop-shadow-[0_6px_12px_rgba(15,23,42,0.18)] ${className}`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </svg>
  );
};

export const TrophyBadge3D: React.FC<{ accent: string; unlocked: boolean; size?: number }> = ({
  accent,
  unlocked,
  size = 56,
}) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`tb-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={unlocked ? '#FFFFFF' : '#94A3B8'} stopOpacity="0.95" />
          <stop offset="45%" stopColor={unlocked ? accent : '#64748B'} />
          <stop offset="100%" stopColor={unlocked ? '#0F172A' : '#334155'} stopOpacity="0.88" />
        </linearGradient>
        <radialGradient id={`th-${uid}`} cx="32%" cy="28%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={unlocked ? 0.72 : 0.22} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        fill={`url(#tb-${uid})`}
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="1.5"
      />
      <polygon
        points="32,4 56,18 32,32 8,18"
        fill={`url(#th-${uid})`}
      />
      <polygon
        points="32,16 42,26 32,48 22,26"
        fill="#FFFFFF"
        fillOpacity={unlocked ? 0.85 : 0.25}
      />
      <polygon
        points="32,16 42,26 32,30"
        fill="#FFFFFF"
        fillOpacity={unlocked ? 0.96 : 0.35}
      />
      {unlocked && <circle cx="24" cy="20" r="2.2" fill="#FFFFFF" />}
    </svg>
  );
};
