// Schlankes Inline-SVG-Icon-Set (Stroke-Stil) — ersetzt die Emojis der Legacy-App.

interface IconProps {
  size?: number;
  className?: string;
}

function base(size: number | undefined, children: React.ReactNode, props?: object) {
  return (
    <svg
      width={size ?? 18}
      height={size ?? 18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconLogo = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M3 17l5-5 4 3 6-7" />
      <path d="M14 8h4v4" />
      <path d="M3 21h18" />
    </>
  ));

export const IconHome = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </>
  ));

export const IconShield = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.2 7.7-8 9-4.8-1.3-8-4.5-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4.5" />
    </>
  ));

export const IconBolt = ({ size }: IconProps) =>
  base(size, <path d="M13 2L5 13.5h6L11 22l8-11.5h-6L13 2z" />);

export const IconSun = ({ size }: IconProps) =>
  base(size, (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ));

export const IconMoon = ({ size }: IconProps) =>
  base(size, <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />);

export const IconChart = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path d="M7 14l4-4 3 3 5-6" />
    </>
  ));

export const IconBriefcase = ({ size }: IconProps) =>
  base(size, (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M3 12.5h18" />
    </>
  ));

export const IconFlow = ({ size }: IconProps) =>
  base(size, (
    <>
      <circle cx="5" cy="6" r="2.2" />
      <circle cx="5" cy="18" r="2.2" />
      <circle cx="19" cy="12" r="2.2" />
      <path d="M7.2 6.6C12 8 12 10.5 16.8 11.6" />
      <path d="M7.2 17.4C12 16 12 13.5 16.8 12.4" />
    </>
  ));

export const IconGlobe = ({ size }: IconProps) =>
  base(size, (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14.5 14.5 0 0 1 0 18a14.5 14.5 0 0 1 0-18" />
    </>
  ));

export const IconWallet = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M20 7H5a2 2 0 0 1 0-4h13v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1" />
      <circle cx="16.5" cy="14" r="1" fill="currentColor" stroke="none" />
    </>
  ));

export const IconBank = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M3 9l9-6 9 6" />
      <path d="M4 9h16v2H4z" />
      <path d="M6 11v6M10 11v6M14 11v6M18 11v6" />
      <path d="M3 19h18" />
    </>
  ));

export const IconCoins = ({ size }: IconProps) =>
  base(size, (
    <>
      <ellipse cx="9" cy="7" rx="6" ry="3" />
      <path d="M3 7v5c0 1.66 2.69 3 6 3s6-1.34 6-3V7" />
      <path d="M3 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
      <path d="M18 9.5c1.85.42 3 1.4 3 2.5v5c0 1.4-1.9 2.6-4.5 2.93" />
    </>
  ));

export const IconTarget = ({ size }: IconProps) =>
  base(size, (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </>
  ));

export const IconCalendar = ({ size }: IconProps) =>
  base(size, (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ));

export const IconPlus = ({ size }: IconProps) =>
  base(size, <path d="M12 5v14M5 12h14" />);

export const IconX = ({ size }: IconProps) =>
  base(size, <path d="M6 6l12 12M18 6L6 18" />);

export const IconArrowRight = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </>
  ));

export const IconTransfer = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M7 17L17 7" />
      <path d="M9 7h8v8" />
    </>
  ));

export const IconInfo = ({ size }: IconProps) =>
  base(size, (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.5" fill="currentColor" stroke="none" />
    </>
  ));

export const IconCheck = ({ size }: IconProps) =>
  base(size, <path d="M4 12.5l5 5L20 6.5" />);

export const IconLeaf = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M5 19c0-8 4-13 14-14-1 10-6 14-14 14z" />
      <path d="M5 19c3-5 7-8 10-9" />
    </>
  ));

export const IconBarChart = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M5 20V12" />
      <path d="M12 20V6" />
      <path d="M19 20v-4" />
    </>
  ));

export const IconCar = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M3 13l2-5.5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5L21 13" />
      <path d="M3 13h18v4a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1z" />
      <path d="M7 16h.01M17 16h.01" />
    </>
  ));

export const IconRocket = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5" />
      <path d="M9 13.5C9 8 12 4 18 3c1 6-3 9-8.5 9z" />
      <path d="M9 13.5L9 18l3-1.5" />
      <path d="M10.5 12L6 12l1.5-3" />
      <circle cx="14.5" cy="7.5" r="1.2" />
    </>
  ));

export const IconLink = ({ size }: IconProps) =>
  base(size, (
    <>
      <path d="M9 12a3 3 0 0 1 3-3h3a3 3 0 0 1 0 6h-1.5" />
      <path d="M15 12a3 3 0 0 1-3 3H9a3 3 0 0 1 0-6h1.5" />
    </>
  ));

/** Flaggen-Ersatz: Länderkürzel-Badge oder Symbol für Aggregate. */
export function FlagBadge({ code }: { code: string }) {
  if (code === "globe")
    return (
      <span className="flag-badge" aria-hidden>
        <IconGlobe size={11} />
      </span>
    );
  if (code === "chart")
    return (
      <span className="flag-badge" aria-hidden>
        <IconBarChart size={11} />
      </span>
    );
  return <span className="flag-badge">{code}</span>;
}
