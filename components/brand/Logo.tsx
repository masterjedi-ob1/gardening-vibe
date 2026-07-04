import { cn } from '@/lib/utils';

/** GardZen lotus-leaf mark — three leaves rising from a still line. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-8 w-8', className)}
      aria-hidden="true"
    >
      <path
        d="M16 25C16 17 12 12 5 10c0 8 4 13 11 15Z"
        fill="currentColor"
        opacity="0.55"
      />
      <path
        d="M16 25c0-8 4-13 11-15 0 8-4 13-11 15Z"
        fill="currentColor"
        opacity="0.75"
      />
      <path
        d="M16 24c-2.5-6.5-2.5-12 0-18 2.5 6 2.5 11.5 0 18Z"
        fill="currentColor"
      />
      <path
        d="M6 28.5h20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export function Wordmark({
  className,
  withTagline = false,
}: {
  className?: string;
  withTagline?: boolean;
}) {
  return (
    <span className={cn('flex flex-col', className)}>
      <span className="font-serif italic text-2xl leading-none tracking-tight text-forest">
        GardZen
      </span>
      {withTagline && (
        <span className="text-[11px] tracking-[0.08em] text-ink/50 mt-1.5">
          Cultivating Stillness
        </span>
      )}
    </span>
  );
}

export function Logo({
  className,
  withTagline = false,
}: {
  className?: string;
  withTagline?: boolean;
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="text-forest" />
      <Wordmark withTagline={withTagline} />
    </span>
  );
}
