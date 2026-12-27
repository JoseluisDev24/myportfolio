interface HeadphonesIconProps {
  isPlaying: boolean;
  className?: string;
}

export default function HeadphonesIcon({ isPlaying, className }: HeadphonesIconProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3.5 14v-2.5a8.5 8.5 0 0 1 17 0V14" />
      <rect x="2" y="14" width="3.5" height="6.5" rx="1.5" />
      <rect x="18.5" y="14" width="3.5" height="6.5" rx="1.5" />
      {/* Quietas y bajas en silencio; se mueven cuando hay música. */}
      <g className="sound-bars" data-playing={isPlaying}>
        <path d="M9 12v6" />
        <path d="M12 10v10" />
        <path d="M15 12v6" />
      </g>
    </svg>
  );
}
