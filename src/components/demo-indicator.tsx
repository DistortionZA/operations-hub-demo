export function DemoIndicator({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-control border border-line bg-raised font-medium text-muted ${
        compact ? "px-2 py-1 text-[10px]" : "px-2.5 py-1.5 text-xs"
      }`}
    >
      <span className="size-1.5 rounded-full bg-info" aria-hidden="true" />
      Demo data
    </div>
  );
}

