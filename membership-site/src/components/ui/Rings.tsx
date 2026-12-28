// Concentric rings and a centre dot. While `glowing`, rings pulse gently on the
// audio beat (inner → outer ripple). At rest they sit at `restOpacity`. Optional
// `children` replace the centre dot (play/pause in the player). The children
// layer fills the ring field so a control can use the whole zone as its hit target.
export const DEFAULT_RING_SIZES = [34, 55, 76, 97];
/**
 * Player: five rings. Diameters measured from an ~18% centre ball so the
 * ball→ring1 gap matches the ring→ring progression (tightening outward):
 * +22, +18, +16, +14, +12 → 40, 58, 74, 88, 100.
 */
export const PLAYER_RING_SIZES = [40, 58, 74, 88, 100];
/** Centre play disc as % of the ring field (keep in sync with PLAYER_RING_SIZES). */
export const PLAYER_BALL_PERCENT = 18;
const DEFAULT_BEAT_SEC = 1;

export default function Rings({
  color,
  glowing = false,
  restOpacity,
  beatSec = DEFAULT_BEAT_SEC,
  sizes = DEFAULT_RING_SIZES,
  shimmer = false,
  halo = false,
  className = '',
  children,
}: {
  color: string;
  glowing?: boolean;
  restOpacity: number;
  /** Seconds per beat; matches SessionEngine pulse (pulse.m4a / 2). */
  beatSec?: number;
  /** Ring diameters as % of the field. */
  sizes?: readonly number[];
  /** At rest, brighten each ring in turn, inner to outer. */
  shimmer?: boolean;
  /** Soft light behind the rings. */
  halo?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const period = Math.max(0.4, Math.min(3, beatSec || DEFAULT_BEAT_SEC));

  return (
    <div
      className={`relative aspect-square w-full ${glowing ? 'sc-rings-glowing' : ''} ${className}`}
      style={{ color, ['--sc-beat' as string]: `${period}s`, ['--sc-rest' as string]: restOpacity }}
    >
      {halo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-18%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(140,160,230,.28) 0%, transparent 62%)', opacity: 0.55 }}
        />
      )}
      <div aria-hidden="true">
        {sizes.map((size, i) => (
          <div
            key={size}
            className="sc-ring absolute left-1/2 top-1/2 box-border -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: `${size}%`,
              height: `${size}%`,
              border: '1.5px solid currentColor',
              opacity: restOpacity,
              transition: 'opacity 1.4s ease',
              animationName: glowing ? 'scPulseBeat' : shimmer ? 'scRingShimmer' : 'none',
              animationDuration: glowing ? `${period}s` : shimmer ? '7s' : undefined,
              animationTimingFunction: glowing || shimmer ? 'ease-in-out' : undefined,
              animationIterationCount: glowing || shimmer ? 'infinite' : undefined,
              animationDelay: glowing ? `${i * period * 0.12}s` : shimmer ? `${i * 0.55}s` : '0s',
            }}
          />
        ))}
        {!children && (
          <div
            className="sc-ring-dot absolute left-1/2 top-1/2 h-[9%] w-[9%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: 'currentColor',
              opacity: glowing ? 1 : 0.75,
              transition: 'opacity 1.4s ease',
              animationName: glowing ? 'scPulseDot' : 'none',
              animationDuration: glowing ? `${period}s` : undefined,
              animationTimingFunction: glowing ? 'ease-in-out' : undefined,
              animationIterationCount: glowing ? 'infinite' : undefined,
            }}
          />
        )}
      </div>
      {children && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">{children}</div>
      )}
    </div>
  );
}
