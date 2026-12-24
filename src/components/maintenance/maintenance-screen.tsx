import Link from "next/link";
import { APP_VERSION } from "@/lib/version";
import { SocialIcon } from "@/components/ui";
import { Countdown, RetryButton } from "@/components/maintenance/countdown";

export type MaintenanceScreenProps = {
  siteName: string;
  logo: string;
  title: string;
  message: string;
  eyebrow: string;
  autoDisableAt: string;
  hasDeadline: boolean;
  showCountdown: boolean;
  showContact: boolean;
  contactLabel: string;
  contactEmail: string;
  showSocial: boolean;
  social: { label: string; href: string }[];
  showLogo: boolean;
  showProgress: boolean;
  backgroundImage: string;
  accent: string;
  footnote: string;
};

/**
 * The screen visitors see while the website is being worked on.
 *
 * Deliberately calm rather than alarming: a soft branded backdrop, one clear
 * sentence, a live countdown when a reopening time is set, and a way to get in
 * touch. Nothing here needs JavaScript except the countdown, which degrades to
 * a plain date when scripts are off.
 */
export function MaintenanceScreen(props: MaintenanceScreenProps) {
  const accent = props.accent || "#971512";
  const deadline = props.autoDisableAt ? new Date(props.autoDisableAt) : null;
  const validDeadline = props.hasDeadline && deadline && !Number.isNaN(deadline.getTime());

  return (
    <div className="saf-maint" style={{ ["--maint-accent" as string]: accent }}>
      {/* backdrop */}
      <div className="saf-maint-bg" aria-hidden="true">
        {props.backgroundImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" src={props.backgroundImage} className="saf-maint-photo" />
        ) : null}
        <span className="saf-maint-orb saf-maint-orb-a" />
        <span className="saf-maint-orb saf-maint-orb-b" />
        <span className="saf-maint-orb saf-maint-orb-c" />
        <span className="saf-maint-grid" />
      </div>

      <main className="saf-maint-card" role="main">
        {props.showLogo && props.logo ? (
          <Link href="/" className="saf-maint-logo" aria-label={props.siteName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={props.siteName} src={props.logo} />
          </Link>
        ) : (
          <p className="saf-maint-brand">{props.siteName}</p>
        )}

        <span className="saf-maint-badge">
          <span className="saf-maint-dot" aria-hidden="true" />
          {props.eyebrow}
        </span>

        <h1 className="saf-maint-title">{props.title}</h1>
        <p className="saf-maint-message">{props.message}</p>

        {props.showProgress ? (
          <div className="saf-maint-progress" role="presentation">
            <span />
          </div>
        ) : null}

        {props.showCountdown && validDeadline && deadline ? (
          <Countdown target={deadline.toISOString()} />
        ) : null}

        {props.showContact && props.contactEmail ? (
          <p className="saf-maint-contact">
            {props.contactLabel}{" "}
            <a href={`mailto:${props.contactEmail}`}>{props.contactEmail}</a>
          </p>
        ) : null}

        {props.showSocial && props.social.length > 0 ? (
          <div className="saf-maint-social">
            {props.social.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer" aria-label={item.label}>
                <SocialIcon name={item.label} className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        ) : null}

        {props.footnote ? <p className="saf-maint-footnote">{props.footnote}</p> : null}

        <div className="saf-maint-actions">
          <RetryButton />
          <Link href="/admin/login" className="saf-maint-btn">
            Administrator sign in
          </Link>
        </div>
      </main>

      <footer className="saf-maint-footer">
        <span>
          © {new Date().getFullYear()} {props.siteName}
        </span>
        <span aria-hidden="true">·</span>
        <span>v{APP_VERSION}</span>
      </footer>
    </div>
  );
}
