export function JobCardSkeleton({ count = 3 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i} aria-hidden="true">
          <div className="skeleton skeleton-icon" />
          <div className="skeleton skeleton-line lg" />
          <div className="skeleton skeleton-line sm" />
          <div className="skeleton skeleton-line" />
        </div>
      ))}
    </>
  )
}
