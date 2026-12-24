/**
 * “On this page” — a small jump list for long pages.
 *
 * Plain anchors to the sections below, so it works without JavaScript, can be
 * tabbed through, and every section has its own shareable address.
 */
export function OnThisPage({ items, className = "" }: { items: { id: string; label: string }[]; className?: string }) {
  if (items.length < 2) return null;
  return (
    <nav className={`saf-onpage ${className}`.trim()} aria-label="On this page">
      <span className="saf-onpage-label">On this page</span>
      {items.map((item) => (
        <a key={item.id} href={`#${item.id}`}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
