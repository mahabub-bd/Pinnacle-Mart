export function TableSkeleton({ label, rows = 6 }: { label: string; rows?: number }) {
  return (
    <div className="panel" aria-busy="true" aria-label={label}>
      <div className="panel__body">
        {Array.from({ length: rows }, (_, index) => (
          <div className="skeleton skeleton-row" key={index} />
        ))}
      </div>
    </div>
  );
}
