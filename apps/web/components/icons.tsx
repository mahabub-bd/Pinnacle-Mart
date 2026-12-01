import type { ReactElement, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 24, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

function SolidSvg({ children, ...props }: IconProps) {
  return (
    <Svg {...props} fill="currentColor" stroke="none">
      {children}
    </Svg>
  );
}

export const ArrowRight = (p: IconProps) => (
  <Svg {...p} className={['arrow', p.className].filter(Boolean).join(' ')}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </Svg>
);

export const ArrowUpRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </Svg>
);

export const ArrowLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 12H5" />
    <path d="m11 6-6 6 6 6" />
  </Svg>
);

export const Check = (p: IconProps) => (
  <Svg {...p}>
    <path d="m4 12.5 5 5L20 6.5" />
  </Svg>
);

export const CheckCircle = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.6 2.6L16.5 9" />
  </Svg>
);

export const Plus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const Search = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Svg>
);

export const Pencil = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z" />
    <path d="m14.5 7.5 3 3" />
  </Svg>
);

export const Trash = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h16" />
    <path d="M9 7V4h6v3" />
    <path d="M6 7l1 13h10l1-13" />
    <path d="M10 11v5M14 11v5" />
  </Svg>
);

export const Archive = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 4h18v5H3z" />
    <path d="M5 9v10h14V9M10 13h4" />
  </Svg>
);

export const Close = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

export const Menu = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </Svg>
);

export const Sun = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Svg>
);

export const Moon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
  </Svg>
);

export const ChevronLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="m14 6-6 6 6 6" />
  </Svg>
);

export const ChevronRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="m10 6 6 6-6 6" />
  </Svg>
);

export const Mail = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="m3.5 6.5 8.5 6 8.5-6" />
  </Svg>
);

export const Phone = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.5 3.5 9 8l-1.8 1.8a12 12 0 0 0 5.2 5.2L14 13.2l4.5 2.5v3.3a1.5 1.5 0 0 1-1.7 1.5C9.5 19.7 4.3 14.5 3.5 7.2A1.5 1.5 0 0 1 5 5.5z" />
  </Svg>
);

export const MapPin = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Svg>
);

export const X = (p: IconProps) => (
  <SolidSvg {...p}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </SolidSvg>
);

export const Facebook = (p: IconProps) => (
  <SolidSvg {...p}>
    <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.5-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12z" />
  </SolidSvg>
);

export const LinkedIn = (p: IconProps) => (
  <SolidSvg {...p}>
    <path d="M20.45 2H3.55A1.55 1.55 0 0 0 2 3.55v16.9A1.55 1.55 0 0 0 3.55 22h16.9A1.55 1.55 0 0 0 22 20.45V3.55A1.55 1.55 0 0 0 20.45 2zM7.9 18.7H4.98V9.3h2.92v9.4zM6.44 8.06a1.69 1.69 0 1 1 0-3.38 1.69 1.69 0 0 1 0 3.38zM18.7 18.7h-2.91v-4.57c0-1.09-.02-2.5-1.53-2.5-1.53 0-1.77 1.19-1.77 2.42v4.65H9.58V9.3h2.8v1.28h.04c.39-.74 1.34-1.53 2.76-1.53 2.95 0 3.5 1.94 3.5 4.46v5.19z" />
  </SolidSvg>
);

export const YouTube = (p: IconProps) => (
  <SolidSvg {...p}>
    <path
      fillRule="evenodd"
      d="M21.58 7.18a2.6 2.6 0 0 0-1.83-1.84C18.2 5 12 5 12 5S5.8 5 4.25 5.34A2.6 2.6 0 0 0 2.42 7.18 27.6 27.6 0 0 0 2 12c0 1.64.14 3.28.42 4.82a2.6 2.6 0 0 0 1.83 1.84C5.8 19 12 19 12 19s6.2 0 7.75-.34a2.6 2.6 0 0 0 1.83-1.84c.28-1.54.42-3.18.42-4.82s-.14-3.28-.42-4.82ZM10 15.2V8.8L15.5 12 10 15.2z"
    />
  </SolidSvg>
);

export const LogOut = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
    <path d="M10 8 6 12l4 4M6 12h10" />
  </Svg>
);

export const Dashboard = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="8" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="3" y="15" width="7" height="6" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
  </Svg>
);

export const Inbox = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 13h5l1.5 3h5L16 13h5" />
    <path d="M4.5 5.5h15l1.5 7.5v5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18v-5z" />
  </Svg>
);

export const Layers = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12 3 9 5-9 5-9-5z" />
    <path d="m3 13 9 5 9-5" />
    <path d="m3 17.5 9 5 9-5" />
  </Svg>
);

export const Folder = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z" />
  </Svg>
);

export const FileText = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4M9 12h6M9 16h6" />
  </Svg>
);

export const Users = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20a6 6 0 0 1 12 0" />
    <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M17 14.5a6 6 0 0 1 4 5.5" />
  </Svg>
);

export const Quote = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.4}>
    <path d="M9 6H5.5A2.5 2.5 0 0 0 3 8.5V12h6V8.5A2.5 2.5 0 0 0 6.5 6" />
    <path d="M21 6h-3.5A2.5 2.5 0 0 0 15 8.5V12h6V8.5A2.5 2.5 0 0 0 18.5 6" />
    <path d="M9 12v3.5A2.5 2.5 0 0 1 6.5 18H6M21 12v3.5A2.5 2.5 0 0 1 18.5 18H18" />
  </Svg>
);

export const Settings = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4 15a1.7 1.7 0 0 0-1.6-1H2a2 2 0 1 1 0-4h.2A1.7 1.7 0 0 0 4 8.9a1.7 1.7 0 0 0-.5-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3v-.2a2 2 0 1 1 4 0V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.4 1.9V9a1.7 1.7 0 0 0 1.6 1H23a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1z" />
  </Svg>
);

export const Eye = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
    <circle cx="12" cy="12" r="2.6" />
  </Svg>
);

export const Code = (p: IconProps) => (
  <Svg {...p}>
    <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />
  </Svg>
);

export const Cloud = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7 18a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6-1.3A3.8 3.8 0 0 1 17 18z" />
  </Svg>
);

export const Database = (p: IconProps) => (
  <Svg {...p}>
    <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
    <path d="M4.5 5.5v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6" />
    <path d="M4.5 11.5v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6" />
  </Svg>
);

export const Spark = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3v4M12 17v4M4.2 7.5l3.5 2M16.3 14.5l3.5 2M4.2 16.5l3.5-2M16.3 9.5l3.5-2" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const Shield = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3 5 6v6c0 4.4 3 7.5 7 9 4-1.5 7-4.6 7-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);

export const Alert = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.5 22 20H2z" />
    <path d="M12 9v5M12 17.2v.1" />
  </Svg>
);

export const Loader = (p: IconProps) => (
  <Svg {...p} className={['spin', p.className].filter(Boolean).join(' ')}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </Svg>
);

export const External = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14 4h6v6" />
    <path d="M20 4 10 14" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Svg>
);

export const Sliders = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Svg>
);

export const ChevronDown = (p: IconProps) => (
  <Svg {...p}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);

export const Globe = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14.5 14.5 0 0 1 0 18a14.5 14.5 0 0 1 0-18z" />
  </Svg>
);

export const Building = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" />
    <path d="M15 9h3a2 2 0 0 1 2 2v10" />
    <path d="M2 21h20" />
    <path d="M8 7h3M8 11h3M8 15h3" />
  </Svg>
);

export const Server = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="4" width="18" height="7" rx="1.5" />
    <rect x="3" y="13" width="18" height="7" rx="1.5" />
    <path d="M7 7.5h.01M7 16.5h.01" />
    <path d="M11 7.5h6M11 16.5h6" />
  </Svg>
);

/* Solid service glyphs — shared by the cards and the header mega-menu. */
export const SolidCode = (p: IconProps) => (
  <SolidSvg {...p}>
    <path d="M9 4 L2 12 L9 20 L6.8 17.6 L3.5 12 L6.8 6.4 Z" />
    <path d="M15 4 L22 12 L15 20 L17.2 17.6 L20.5 12 L17.2 6.4 Z" />
  </SolidSvg>
);

export const SolidCloud = (p: IconProps) => (
  <SolidSvg {...p}>
    <circle cx="8.5" cy="14" r="4.5" />
    <circle cx="15.5" cy="11" r="5.5" />
    <rect x="5" y="13" width="14" height="6" rx="3" />
  </SolidSvg>
);

export const SolidData = (p: IconProps) => (
  <SolidSvg {...p}>
    <ellipse cx="12" cy="6" rx="8" ry="3" />
    <path d="M4 10.2 C4 11.9 7.6 13.2 12 13.2 S20 11.9 20 10.2 L20 12.3 C20 14 16.4 15.3 12 15.3 S4 14 4 12.3 Z" />
    <path d="M4 16.2 C4 17.9 7.6 19.2 12 19.2 S20 17.9 20 16.2 L20 18.3 C20 20 16.4 21.3 12 21.3 S4 20 4 18.3 Z" />
  </SolidSvg>
);

export const SolidLayers = (p: IconProps) => (
  <SolidSvg {...p}>
    <path d="M12 3 L21 8 L12 13 L3 8 Z" />
    <path d="M3 11 L12 16 L21 11 L19.2 12.1 L12 15.9 L4.8 12.1 Z" />
    <path d="M3 16 L12 21 L21 16 L19.2 17.1 L12 20.9 L4.8 17.1 Z" />
  </SolidSvg>
);

export const SolidShield = (p: IconProps) => (
  <SolidSvg {...p}>
    <path
      fillRule="evenodd"
      d="M12 2 4 5.2v5.9c0 4.9 3.3 9 8 10.9 4.7-1.9 8-6 8-10.9V5.2zm-1.4 13.7-3.5-3.5 1.7-1.7 1.8 1.8 4.6-4.6 1.7 1.7z"
    />
  </SolidSvg>
);

export const SolidSpark = (p: IconProps) => (
  <SolidSvg {...p}>
    <path d="M12 2 L14.2 8.4 L20.5 11 L14.2 13.6 L12 20 L9.8 13.6 L3.5 11 L9.8 8.4 Z" />
    <path d="M19 15 L20 17.8 L22.8 18.8 L20 19.8 L19 22.6 L18 19.8 L15.2 18.8 L18 17.8 Z" />
  </SolidSvg>
);

export const SolidGlobe = (p: IconProps) => (
  <SolidSvg {...p}>
    <path
      fillRule="evenodd"
      d="M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20Zm-8.7 6.3h17.4v1.8H3.3zm0 7.6h17.4v1.8H3.3zM11.2 10.1h1.6v3.8h-1.6z"
    />
  </SolidSvg>
);

export const SolidMail = (p: IconProps) => (
  <SolidSvg {...p}>
    <path
      fillRule="evenodd"
      d="M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm.5 2.2 8.5 6 8.5-6H3.5Z"
    />
  </SolidSvg>
);

export const SolidServer = (p: IconProps) => (
  <SolidSvg {...p}>
    <path
      fillRule="evenodd"
      d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 4.2h1.8v1.8H6zm5-.2h7v2h-7zM6 14.2h1.8v1.8H6zm5-.2h7v2h-7z"
    />
  </SolidSvg>
);

export const serviceIcons: Record<string, (p: IconProps) => ReactElement> = {
  code: SolidCode,
  cloud: SolidCloud,
  data: SolidData,
  layers: SolidLayers,
  shield: SolidShield,
  spark: SolidSpark,
  globe: SolidGlobe,
  mail: SolidMail,
  server: SolidServer,
};

export const Wallet = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2" />
    <path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H5a2 2 0 0 1-2-2Z" />
    <path d="M16 13.5h.01" />
  </Svg>
);
