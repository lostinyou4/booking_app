/** Shown while a page's data loads (Next.js streams it first, then swaps in the page): a white ring with a gap,
 *  turning on the site's dark green. It fades in after a moment, so quick loads do not flash. */
export default function Loading() {
  return (
    <div className="page-loading" role="status">
      <svg viewBox="0 0 50 50" aria-hidden="true">
        <circle cx="25" cy="25" r="20" />
      </svg>
      <span>불러오는 중</span>
    </div>
  );
}
