import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/ref";
import { opt } from "@/lib/img";

/* ------------------------------------------------------------------ icons */

export function ChevronRight({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M8 14L12 10L8 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronDown({ className = "" }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function PlayIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="#fff" className={className} aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.86l11.2-6.86a1 1 0 0 0 0-1.72L9.52 4.28A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

export function QuoteIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 12c-7.2 2.6-11 8-11 15.4C9 33 12.4 36 16.6 36c3.8 0 6.6-2.8 6.6-6.4 0-3.6-2.6-6.2-6-6.2-.6 0-1.2.1-1.6.2.6-3.4 3-6.2 6.6-8L20 12Zm17 0c-7.2 2.6-11 8-11 15.4 0 5.6 3.4 8.6 7.6 8.6 3.8 0 6.6-2.8 6.6-6.4 0-3.6-2.6-6.2-6-6.2-.6 0-1.2.1-1.6.2.6-3.4 3-6.2 6.6-8L37 12Z"
        fill="#39B295"
      />
    </svg>
  );
}

const socialPaths: Record<string, string> = {
  Facebook:
    "M13.5 21v-7.2h2.4l.4-2.9h-2.8V9.1c0-.8.2-1.4 1.4-1.4h1.5V5.1c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.9h2.5V21h3Z",
  LinkedIn:
    "M6.9 8.6a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM5.4 19V10h3v9h-3Zm4.9-9h2.9v1.2c.4-.8 1.4-1.5 2.9-1.5 3.1 0 3.6 2 3.6 4.6V19h-3v-4.2c0-1 0-2.300-1.400-2.300s-1.600 1.100-1.600 2.200V19h-3V10Z",
  X: "M17.300 4.500h2.800l-6.100 7 7.200 9.500h-5.600l-4.400-5.800-5 5.800H3.400l6.500-7.500L3 4.500h5.800l4 5.300 4.500-5.300Zm-1 14.800h1.500L7.900 6.100H6.200l10.100 13.200Z",
  YouTube:
    "M21.600 8.200c-.2-.900-.900-1.600-1.800-1.800C18.200 6 12 6 12 6s-6.200 0-7.800.4c-.9.2-1.600.9-1.800 1.800C2 9.800 2 12 2 12s0 2.200.4 3.800c.2.900.9 1.600 1.800 1.800C5.800 18 12 18 12 18s6.200 0 7.800-.4c.9-.2 1.600-.9 1.800-1.800.4-1.600.4-3.800.4-3.800s0-2.200-.4-3.800ZM10 14.600V9.400l5.200 2.600-5.200 2.600Z",
};

export function SocialIcon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="#fff" className={className} aria-hidden="true">
      <path d={socialPaths[name] ?? ""} />
    </svg>
  );
}

/* ---------------------------------------------------------------- buttons */

const btnBase =
  "flex w-fit flex-row items-center gap-2 rounded-full border border-red-600 px-6 py-[13px] text-sm font-semibold leading-[22px] transition-all duration-300 hover:bg-red-900 hover:stroke-white hover:text-white md:px-6 md:py-[15px] md:text-base md:leading-[24px]";

export const btnOutline = `${btnBase} stroke-red-600 text-red-600`;
export const btnSolid = `${btnBase} border-none bg-red-600 stroke-white text-white`;

export function ButtonLink({
  href,
  children,
  variant = "outline",
  className = "",
  arrow = true,
}: {
  href: string;
  children: ReactNode;
  variant?: "outline" | "solid";
  className?: string;
  arrow?: boolean;
}) {
  return (
    <Link href={href} className={`${variant === "solid" ? btnSolid : btnOutline} ${className}`}>
      <span>{children}</span>
      {arrow ? <ChevronRight /> : null}
    </Link>
  );
}

/* ------------------------------------------------------------------ titles */

export const h2Class =
  "font-poppins text-[30px] font-bold capitalize leading-[40px] tracking-[1%] text-gray-800 md:text-5xl md:leading-[60px]";

export function SectionTitle({
  children,
  className = "",
  light = false,
}: {
  children: ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <div data-aos="fade-up">
      <h2
        className={`font-poppins text-[30px] font-bold capitalize leading-[40px] tracking-[1%] md:text-5xl md:leading-[60px] ${
          light ? "text-white" : "text-gray-800"
        } ${className}`}
      >
        {children}
      </h2>
    </div>
  );
}

/* ------------------------------------------------------------ page banner */

export function PageBanner({
  title,
  image = site.defaultBanner,
  crumbs,
}: {
  title: string;
  image?: string;
  crumbs: { label: string; href?: string }[];
}) {
  return (
    <section className="relative h-[254px] w-full md:h-[368px] hxl:h-[441px]">
      <div className="z-0 flex h-full w-full bg-green-900/90 pt-[68px] hxl:pt-[141px]">
        <div className="relative flex h-[186px] grow flex-col items-center justify-center md:h-[312px] hxl:h-[300px]">
          <div data-aos="fade-right" className="site-container absolute top-[10px] md:top-[15px]">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-row flex-nowrap gap-1.5 text-xs font-normal capitalize leading-[28px] text-white md:text-sm md:leading-[22px]">
                <li className="flex shrink-0 items-center gap-1.5 transition-all duration-300 hover:underline">
                  <Link href="/">Home</Link>
                  <ChevronRight className="h-4 w-4 stroke-white" />
                </li>
                {crumbs.map((crumb, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li
                      key={crumb.label}
                      className={`flex items-center gap-1.5 transition-all duration-300 ${
                        last ? "min-w-0 text-white/80" : "shrink-0 text-inherit hover:underline"
                      }`}
                    >
                      {crumb.href && !last ? (
                        <Link href={crumb.href}>{crumb.label}</Link>
                      ) : (
                        <span className="block truncate">{crumb.label}</span>
                      )}
                      {!last ? <ChevronRight className="h-4 w-4 stroke-white" /> : null}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
          <div className="site-container">
            <h1
              data-aos="fade-up"
              className="text-center text-4xl font-semibold capitalize leading-[44px] text-white md:text-[70px] md:leading-[90px]"
            >
              {title}
            </h1>
          </div>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        src={opt(image, 1920)}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
    </section>
  );
}

/* --------------------------------------------------------------- CTA band */

export function CtaBand({
  title = "Feel free to reach out if you need, any further information.",
  label = "Let's Get Started",
  href = "/contact-us",
}: {
  title?: string;
  label?: string;
  href?: string;
}) {
  return (
    <section className="relative">
      <div className="relative flex flex-col items-center justify-center gap-[30px] bg-green-800/90 px-[15px] py-[50px] text-center md:py-[100px]">
        <h2
          data-aos="fade-up"
          className="max-w-[600px] text-[26px] font-semibold leading-[34px] text-surface md:text-[32px] md:font-bold md:leading-[42px]"
        >
          {title}
        </h2>
        <div data-aos="fade-up">
          <ButtonLink href={href} variant="solid">
            {label}
          </ButtonLink>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        loading="lazy"
        src={opt("https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/cta-banner.jpg", 1920)}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
    </section>
  );
}
