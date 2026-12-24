import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="currentColor" />
      <path
        d="M34 13c-9.5.4-17 4.9-18.6 13.4-.5 2.7.2 5.1 1.5 6.9 3-6 7.4-9.8 12.8-12.1-4.1 2.9-7.7 6.3-10.2 12.3 5 1.2 10.3-.4 13.2-4.6C35.9 24.3 35.3 18 34 13Z"
        fill="#d7ee8a"
      />
      <path
        d="M14 36c1.2-4.2 3-7.6 5.5-10.4"
        stroke="#0a1f15"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconArrowUpRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function IconChevronDown(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function IconClose(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

export function IconGlobe(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9h17M3.5 15h17M12 3c2.5 2.6 3.7 5.6 3.7 9S14.5 18.4 12 21c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

export function IconLeaf(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20 4c-8 0-14 3.6-14 11a6 6 0 0 0 .6 2.6C9 12.8 12.4 10 17 8.7c-4 2.3-7.4 5.4-9.1 11.3" />
      <path d="M20 4c.6 6.5-2.6 14.4-10.5 15.6" />
    </svg>
  );
}

export function IconSprout(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21v-7.5" />
      <path d="M12 13.5c0-4 2.6-6.5 7.5-6.5 0 4.3-3 6.5-7.5 6.5Z" />
      <path d="M12 15.5c0-3.2-2-5.2-6-5.2 0 3.4 2.4 5.2 6 5.2Z" />
      <path d="M7.5 21h9" />
    </svg>
  );
}

export function IconSparkle(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9L12 3.5Z" />
      <path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
    </svg>
  );
}

export function IconScale(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 4v16M7 20h10M4 8h16M4 8l-2.5 5.5a3.5 3.5 0 0 0 5 0L4 8ZM20 8l-2.5 5.5a3.5 3.5 0 0 0 5 0L20 8Z" />
    </svg>
  );
}

export function IconUsers(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.2 2.7-5.3 6-5.3s6 2.1 6 5.3" />
      <path d="M16 5.4a3.2 3.2 0 0 1 0 6.2M18 20c0-2.4-1-4.2-2.6-5.2" />
    </svg>
  );
}

export function IconHandshake(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 12l3-3 4 1 2-2 2 2 4-1 3 3-4 5-3-1-2 2-2-2-3 1-4-5Z" />
      <path d="M9 10l3 3 3-3" />
    </svg>
  );
}

export function IconShield(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3l7 2.5V12c0 4.3-2.8 7.5-7 9-4.2-1.5-7-4.7-7-9V5.5L12 3Z" />
      <path d="m9 12 2.2 2.2L15 10.5" />
    </svg>
  );
}

export function IconHeart(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 20s-7-4.3-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.7 12 20 12 20Z" />
    </svg>
  );
}

export function IconDrop(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5c3.3 3.6 6 6.6 6 10a6 6 0 0 1-12 0c0-3.4 2.7-6.4 6-10Z" />
    </svg>
  );
}

export function IconChart(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 20V6M4 20h16M8 17V11M12.5 17V8M17 17v-4" />
    </svg>
  );
}

export function IconMail(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function IconPin(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function IconPhone(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3c0 1.1-.9 2-2 2C10.5 19 5 13.5 4.5 5.5c0-1.1.9-2 2-2Z" />
    </svg>
  );
}

export function IconQuote(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M9.4 5.5C6.3 7 4.6 9.7 4.6 13c0 3.3 1.9 5.5 4.6 5.5 2.3 0 4-1.6 4-3.8 0-2.1-1.5-3.6-3.5-3.6-.4 0-.8 0-1.1.2.3-1.9 1.7-3.5 3.6-4.4l-2.8-1.4Zm9.2 0C15.5 7 13.8 9.7 13.8 13c0 3.3 1.9 5.5 4.6 5.5 2.3 0 4-1.6 4-3.8 0-2.1-1.5-3.6-3.5-3.6-.4 0-.8 0-1.1.2.3-1.9 1.7-3.5 3.6-4.4l-2.8-1.4Z" />
    </svg>
  );
}

export const valueIcons = {
  passion: IconHeart,
  innovation: IconSparkle,
  integrity: IconShield,
  respect: IconUsers,
  collaboration: IconHandshake,
  reliability: IconScale,
} as const;

export type ValueIconName = keyof typeof valueIcons;
