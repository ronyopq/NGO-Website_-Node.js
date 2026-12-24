import type { ReactNode } from "react";

/**
 * WordPress-style admin icons (Dashicons-like 20×20 glyphs).
 *
 * Inline SVGs keep the admin self-contained — no icon font, no network request,
 * and they inherit `currentColor` so they tint correctly in the dark scheme and
 * on the blue "current" menu item.
 */

export type WpIconName =
  | "dashboard"
  | "post"
  | "comments"
  | "appearance"
  | "users"
  | "shield"
  | "backup"
  | "chart"
  | "tools"
  | "settings"
  | "home"
  | "plus"
  | "search"
  | "bell"
  | "collapse"
  | "visit"
  | "logout"
  | "edit"
  | "trash"
  | "view"
  | "star"
  | "external"
  | "screen"
  | "help"
  | "admin-home"
  | "performance"
  | "media"
  | "flag"
  | "welcome"
  | "menu"
  | "palette"
  | "link"
  | "image"
  | "restore"
  | "duplicate"
  | "drag";

const paths: Record<WpIconName, ReactNode> = {
  dashboard: (
    <g>
      <rect x="2" y="2" width="7" height="7" rx="1" />
      <rect x="11" y="2" width="7" height="7" rx="1" />
      <rect x="2" y="11" width="7" height="7" rx="1" />
      <rect x="11" y="11" width="7" height="7" rx="1" />
    </g>
  ),
  post: (
    <g>
      <path d="M4 2h9l3 3v13H4z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M6.5 7h7M6.5 10h7M6.5 13h4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  comments: (
    <g>
      <path d="M2 4.5A2.5 2.5 0 0 1 4.5 2h11A2.5 2.5 0 0 1 18 4.5v7A2.5 2.5 0 0 1 15.5 14H8l-4 3.5V14H4.5A2.5 2.5 0 0 1 2 11.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  ),
  appearance: (
    <g>
      <path d="M3 17.5c2 0 3-.8 3.6-2.3l1-2.6-1.9-1.9-2.6 1C1.6 12.3.8 13.3.8 15.3c0 1.1 1 2.2 2.2 2.2z" fill="currentColor" />
      <path d="M7 11 14.4 3.6a1.8 1.8 0 0 1 2.5 2.5L9.5 13.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  users: (
    <g>
      <circle cx="7" cy="6" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M1.8 16.5c0-2.9 2.3-4.8 5.2-4.8s5.2 1.9 5.2 4.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13.5 4.2a3 3 0 0 1 0 5.6M15 11.9c2 .6 3.2 2.2 3.2 4.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  shield: (
    <g>
      <path d="M10 1.8 3 4.4v5c0 4.3 2.8 7.6 7 8.8 4.2-1.2 7-4.5 7-8.8v-5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m7 9.8 2.2 2.2L13.4 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  backup: (
    <g>
      <ellipse cx="10" cy="4.6" rx="7" ry="2.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 4.6v10.8c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 10c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </g>
  ),
  chart: (
    <g>
      <path d="M2 17h16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="3" y="9" width="3.4" height="6" rx="0.6" />
      <rect x="8.3" y="5" width="3.4" height="10" rx="0.6" />
      <rect x="13.6" y="7" width="3.4" height="8" rx="0.6" />
    </g>
  ),
  tools: (
    <g>
      <path d="M12.6 2.2a4.6 4.6 0 0 0-4.3 6.2l-6 6a1.8 1.8 0 0 0 2.5 2.5l6-6a4.6 4.6 0 0 0 5.6-5.9l-2.4 2.4-2.2-2.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  ),
  settings: (
    <g>
      <circle cx="10" cy="10" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16.2 12.2a1.4 1.4 0 0 0 .3 1.6l.1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.4 1.4 0 0 0-1.6-.3 1.4 1.4 0 0 0-.9 1.3v.2a1.7 1.7 0 1 1-3.4 0v-.1a1.4 1.4 0 0 0-.9-1.3 1.4 1.4 0 0 0-1.6.3l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.4 1.4 0 0 0 .3-1.6 1.4 1.4 0 0 0-1.3-.9h-.2a1.7 1.7 0 1 1 0-3.4h.1a1.4 1.4 0 0 0 1.3-.9 1.4 1.4 0 0 0-.3-1.6l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.4 1.4 0 0 0 1.6.3h.1a1.4 1.4 0 0 0 .9-1.3v-.2a1.7 1.7 0 1 1 3.4 0v.1a1.4 1.4 0 0 0 .9 1.3 1.4 1.4 0 0 0 1.6-.3l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.4 1.4 0 0 0-.3 1.6v.1a1.4 1.4 0 0 0 1.3.9h.2a1.7 1.7 0 1 1 0 3.4h-.1a1.4 1.4 0 0 0-1.3.9z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </g>
  ),
  home: (
    <path d="M2.5 9.2 10 2.6l7.5 6.6v7.4a1 1 0 0 1-1 1h-3.6v-5.4H7.1v5.4H3.5a1 1 0 0 1-1-1z" fill="currentColor" />
  ),
  "admin-home": (
    <path d="M2.5 9.2 10 2.6l7.5 6.6v7.4a1 1 0 0 1-1 1h-3.6v-5.4H7.1v5.4H3.5a1 1 0 0 1-1-1z" fill="currentColor" />
  ),
  plus: <path d="M10 3.5v13M3.5 10h13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  search: (
    <g>
      <circle cx="8.6" cy="8.6" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m12.8 12.8 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  bell: (
    <g>
      <path d="M10 2.4a4.8 4.8 0 0 0-4.8 4.8c0 4.4-1.6 5.6-1.6 5.6h12.8s-1.6-1.2-1.6-5.6A4.8 4.8 0 0 0 10 2.4z" fill="currentColor" />
      <path d="M8.2 15.2a1.9 1.9 0 0 0 3.6 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  collapse: (
    <g>
      <circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="m11.6 6.6-3.4 3.4 3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  visit: (
    <g>
      <circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2.4 10h15.2M10 2.4c2 2.2 3 4.8 3 7.6s-1 5.4-3 7.6c-2-2.2-3-4.8-3-7.6s1-5.4 3-7.6z" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </g>
  ),
  logout: (
    <g>
      <path d="M7.5 17H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M13 6.5 16.5 10 13 13.5M16 10H7.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  edit: (
    <path d="M13.4 2.9 17 6.5 6.9 16.6l-4.2 1 1-4.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  ),
  trash: (
    <g>
      <path d="M3.4 5.4h13.2M8 5.4V3.2h4v2.2M5 5.4l.8 11a1 1 0 0 0 1 .9h6.4a1 1 0 0 0 1-.9l.8-11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  view: (
    <g>
      <path d="M1.8 10S4.9 4.6 10 4.6 18.2 10 18.2 10 15.1 15.4 10 15.4 1.8 10 1.8 10z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="10" cy="10" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </g>
  ),
  star: (
    <path d="m10 2.4 2.3 4.8 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L2.5 7.9l5.2-.7z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  ),
  external: (
    <g>
      <path d="M11.4 3h5.6v5.6M17 3l-7.4 7.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 12v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </g>
  ),
  screen: (
    <g>
      <rect x="2.4" y="3.4" width="15.2" height="10.2" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6.6 17h6.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  help: (
    <g>
      <circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 7.8a2 2 0 1 1 2.6 1.9c-.4.2-.6.6-.6 1v.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="14" r="0.9" fill="currentColor" />
    </g>
  ),
  performance: (
    <g>
      <path d="M3.2 14.4a8 8 0 1 1 13.6 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 11.6 13.4 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="12.4" r="1.4" fill="currentColor" />
    </g>
  ),
  media: (
    <g>
      <rect x="2.4" y="3.4" width="15.2" height="13.2" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="7" cy="7.6" r="1.5" fill="currentColor" />
      <path d="m3.4 14.6 4.2-4 3 2.8 2.6-2.4 3.4 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  ),
  flag: (
    <path d="M4 17.6V3m0 .8h9.6l-1.4 3 1.4 3H4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  welcome: (
    <g>
      <circle cx="10" cy="6.6" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.6 17c0-3.3 2.9-5.4 6.4-5.4s6.4 2.1 6.4 5.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  menu: <path d="M3.5 6.5h13M3.5 10h13M3.5 13.5h13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  palette: (
    <path
      d="M10 3a7 7 0 100 14 2 2 0 002-2 1.6 1.6 0 011.6-1.6H15a3 3 0 003-3c0-4-3.6-7.4-8-7.4zM6 9h.01M9 6h.01M13 7h.01"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  link: (
    <path d="M8.5 11.5a3 3 0 004.2 0l2.3-2.3a3 3 0 10-4.2-4.2l-1 1M11.5 8.5a3 3 0 00-4.2 0L5 10.8a3 3 0 104.2 4.2l1-1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  ),
  image: (
    <path d="M3 5.5A1.5 1.5 0 014.5 4h11A1.5 1.5 0 0117 5.5v9A1.5 1.5 0 0115.5 16h-11A1.5 1.5 0 013 14.5v-9zM3 13l4-3.5 3.5 3L13 10l4 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  restore: <path d="M4 10a6 6 0 106-6H6m0 0L8 2M6 4l2 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  duplicate: (
    <path d="M7 7V4.5A1.5 1.5 0 018.5 3h7A1.5 1.5 0 0117 4.5v7A1.5 1.5 0 0115.5 13H13M4 8.5A1.5 1.5 0 015.5 7h6A1.5 1.5 0 0113 8.5v6A1.5 1.5 0 0111.5 16h-6A1.5 1.5 0 014 14.5v-6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  drag: <path d="M8 6h.01M12 6h.01M8 10h.01M12 10h.01M8 14h.01M12 14h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />,
};

export function WpIcon({ name, size = 20, className = "" }: { name: WpIconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block" }}
    >
      {paths[name]}
    </svg>
  );
}
