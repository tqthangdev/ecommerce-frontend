export default function Loading() {
  return (
    <div
      className="flex min-h-[300px] items-center justify-center"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <span
        aria-hidden="true"
        className="h-10 w-10 animate-spin rounded-full border-4 border-surface-selected border-t-primary"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
