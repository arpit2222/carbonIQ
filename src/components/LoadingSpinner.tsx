export function LoadingSpinner() {
  return (
    <div className="inline-flex items-center gap-2 text-emerald-300">
      <div className="h-3 w-3 animate-pulse rounded-full bg-emerald-400" />
      <div className="h-3 w-3 animate-pulse rounded-full bg-emerald-300 [animation-delay:120ms]" />
      <div className="h-3 w-3 animate-pulse rounded-full bg-emerald-200 [animation-delay:240ms]" />
    </div>
  );
}
