/**
 * Loading skeletons for the admin.
 *
 * Every admin route has a `loading.tsx`, so clicking a link in the sidebar
 * shows the shape of the page immediately instead of a frozen screen while the
 * server queries the database. The skeleton mirrors the real layout — title,
 * stat cards, then a list — so the page does not jump when the data arrives.
 */

export function SkeletonLine({ w = "60%", h = 14 }: { w?: string | number; h?: number }) {
  return <span className="wp-skel" style={{ display: "block", width: w, height: h, borderRadius: 6 }} />;
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="wp-stat-grid">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="wp-skel-card">
          <SkeletonLine w="42%" h={12} />
          <div style={{ height: 10 }} />
          <SkeletonLine w="30%" h={26} />
          <div style={{ height: 10 }} />
          <SkeletonLine w="66%" h={11} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 6, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="wp-skel-table">
      <div className="wp-skel-row wp-skel-head">
        {Array.from({ length: cols }).map((_, index) => (
          <SkeletonLine key={index} w={index === 0 ? "70%" : "50%"} h={12} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, row) => (
        <div className="wp-skel-row" key={row} style={{ animationDelay: `${row * 60}ms` }}>
          {Array.from({ length: cols }).map((_, col) => (
            <SkeletonLine key={col} w={col === 0 ? `${72 - row * 4}%` : `${40 + ((row + col) % 3) * 12}%`} h={13} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** The standard admin page shape: header, stats, then a table. */
export function AdminPageSkeleton({ stats = 4, rows = 6, cols = 4 }: { stats?: number; rows?: number; cols?: number }) {
  return (
    <div className="wp-skel-page" aria-busy="true" aria-live="polite">
      <div className="wp-skel-header">
        <div style={{ flex: 1 }}>
          <SkeletonLine w={220} h={26} />
          <div style={{ height: 10 }} />
          <SkeletonLine w={420} h={13} />
        </div>
        <div className="wp-skel-actions">
          <SkeletonLine w={110} h={34} />
          <SkeletonLine w={130} h={34} />
        </div>
      </div>
      {stats > 0 ? <SkeletonStats count={stats} /> : null}
      <div className="wp-skel-card wp-skel-panel">
        <SkeletonRows rows={rows} cols={cols} />
      </div>
      <span className="screen-reader-text">Loading…</span>
    </div>
  );
}

/** A two-column form shape, for the editors. */
export function AdminFormSkeleton() {
  return (
    <div className="wp-skel-page" aria-busy="true" aria-live="polite">
      <div className="wp-skel-header">
        <div style={{ flex: 1 }}>
          <SkeletonLine w={200} h={26} />
          <div style={{ height: 10 }} />
          <SkeletonLine w={380} h={13} />
        </div>
      </div>
      <div className="wp-skel-two-col">
        <div className="wp-skel-card wp-skel-panel">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} style={{ marginBottom: 18 }}>
              <SkeletonLine w={120} h={12} />
              <div style={{ height: 8 }} />
              <SkeletonLine w="100%" h={38} />
            </div>
          ))}
        </div>
        <div className="wp-skel-card wp-skel-panel">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} style={{ marginBottom: 18 }}>
              <SkeletonLine w={140} h={12} />
              <div style={{ height: 8 }} />
              <SkeletonLine w="100%" h={70} />
            </div>
          ))}
        </div>
      </div>
      <span className="screen-reader-text">Loading…</span>
    </div>
  );
}
