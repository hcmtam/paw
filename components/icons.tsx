type Line = { d: string; size?: number }
const Stroke = ({ d, size = 12 }: Line) => (
  <svg
    viewBox={`0 0 ${size} ${size}`}
    fill="none"
    stroke="currentColor"
    strokeWidth={size === 12 ? 2 : 1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
)
export const ChevronDown = () => <Stroke d="M2 4l4 4 4-4" />
export const ChevronLeft = () => <Stroke d="M7.5 2L3.5 6l4 4" />
export const ChevronRight = () => <Stroke d="M4.5 2l4 4-4 4" />
export const ExternalIcon = () => <Stroke size={16} d="M6.5 3.5h-3v9h9v-3M9.5 2.5h4v4M13.5 2.5l-6 6" />

// Play and info match Fin's toolbar
export const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.5 3.8c0-1 1.1-1.6 1.9-1.1l12.4 8.2c.8.5.8 1.7 0 2.2L8.4 21.3c-.8.5-1.9-.1-1.9-1.1z" fill="#fff" />
  </svg>
)
export const InfoIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#fff" />
    <rect x="10.4" y="10" width="3.2" height="8" rx="1.6" fill="#2b2622" />
    <circle cx="12" cy="6.9" r="1.9" fill="#2b2622" />
  </svg>
)
export const PawIcon = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="19" fill="#fff" />
    <g fill="#0a121c">
      <ellipse cx="20" cy="24" rx="6" ry="4.8" />
      <ellipse cx="12.4" cy="18.4" rx="2.1" ry="2.9" />
      <ellipse cx="17" cy="13.4" rx="2.2" ry="3.2" />
      <ellipse cx="23" cy="13.4" rx="2.2" ry="3.2" />
      <ellipse cx="27.6" cy="18.4" rx="2.1" ry="2.9" />
    </g>
  </svg>
)
