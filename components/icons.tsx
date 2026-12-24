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
/** The gear from Fin's first header. */
export const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g fill="#fff">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
        <rect key={turn} x="9.9" y="0.9" width="4.2" height="5.4" rx="1.3" transform={`rotate(${turn} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="7.6" />
    </g>
    <circle cx="12" cy="12" r="2.9" fill="#2b2622" />
  </svg>
)
/** An open book: the stories. */
export const BookIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 5.6C9.6 3.9 6.3 3.3 3.2 3.7 2.5 3.8 2 4.4 2 5v12.6c0 .8.7 1.4 1.5 1.3 2.9-.3 5.8.3 7.7 1.7.5.3 1.1.3 1.6 0 1.9-1.4 4.8-2 7.7-1.7.8.1 1.5-.5 1.5-1.3V5c0-.6-.5-1.2-1.2-1.3-3.1-.4-6.4.2-8.8 1.9z"
      fill="#fff"
    />
    <path d="M12 7.2v10.6" stroke="#2b2622" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)
/** A globe in nine parts, in the same solid white: back to the map. */
export const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#fff" />
    <path
      d="M12 2c-5.5 5-5.5 15 0 20M12 2c5.5 5 5.5 15 0 20M2.5 7.5c5 2.4 14 2.4 19 0M2.5 16.5c5-2.4 14-2.4 19 0"
      fill="none"
      stroke="#2b2622"
      strokeWidth="1.4"
    />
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
