// Ícones SVG inline (stroke currentColor) — coerentes com o handoff de design.
type P = { size?: number };
const S = (p: P) => p.size ?? 20;

export const IconShield = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M12 21s-7-4.5-7-10a7 7 0 0 1 14 0c0 5.5-7 10-7 10Z" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="11" r="2.4" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
export const IconPanel = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3 9h18" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
export const IconTruck = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M3 13l2-6h11l3 4h2v3" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="7" cy="17" r="2" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="17" cy="17" r="2" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
export const IconHeat = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M4 18v-5m5 5V8m5 10v-7m5 7V6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);
export const IconHouse = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M3 21V8l9-5 9 5v13" stroke="currentColor" strokeWidth="1.6" />
    <path d="M9 21v-6h6v6" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
export const IconPartners = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4 10h16M9 6V4h6v2" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
export const IconPeople = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
    <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);
export const IconList = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.7" />
    <path d="M9 9h6M9 13h6M9 17h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);
export const IconFlow = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M4 7h11m0 0-3-3m3 3-3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 17H9m0 0 3-3m-3 3 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const IconAdmin = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
    <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1l-.4-2.6h-4l-.4 2.6a7 7 0 0 0-1.7 1l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5a7 7 0 0 0 .1-1Z" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);
export const IconLogout = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M15 12H4m0 0 4-4m-4 4 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 4h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);
export const IconDownload = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);
export const IconPlus = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
export const IconEye = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
export const IconEyeOff = (p: P) => (
  <svg width={S(p)} height={S(p)} viewBox="0 0 24 24" fill="none">
    <path d="M10.6 6.2A9.9 9.9 0 0 1 12 6c6.5 0 10 6 10 6a15.6 15.6 0 0 1-3 3.4M6.4 6.8A15.7 15.7 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.3-1M3 3l18 18M9.6 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
