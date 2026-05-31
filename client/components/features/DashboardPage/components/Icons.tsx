interface IconProps {
  className?: string;
}

export const ParkingIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 20V4h7a5 5 0 0 1 0 10h-4v6H8Z" />
  </svg>
);

export const CheckIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12.5 11.3 15 16 9.8" />
    <circle cx="12" cy="12" r="9" strokeWidth={2} />
  </svg>
);

export const CarIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13h14l-1.7-5.1A2.8 2.8 0 0 0 14.6 6H9.4a2.8 2.8 0 0 0-2.7 1.9L5 13Z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13v5h2v-2h10v2h2v-5M8 13h.01M16 13h.01" />
  </svg>
);

export const RevenueIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16v10H4V7Z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11h.01M16 13h.01M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
  </svg>
);

export const ClockIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="8" strokeWidth={2} />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l2.5 1.5" />
  </svg>
);
