import { useId } from "react";
import { cn } from "@/lib/utils";

export interface TonalWaveDividerProps {
  /** Invert the wave vertically when bridging downward from a surface */
  flip?: boolean;
  /** Surface palette preset matching either the Hero-to-Content or Contact-to-Footer transition */
  variant?: "hero" | "footer";
  className?: string;
}

const WAVE_GEOMETRY = {
  hero: {
    back: "M0,48 C190,114 395,12 660,54 C930,96 1185,18 1440,62 L1440,160 L0,160 Z",
    mid: "M0,84 C275,26 530,126 835,76 C1095,34 1280,96 1440,70 L1440,160 L0,160 Z",
    frontCrest:
      "M0,118 C225,78 475,138 765,102 C1045,68 1265,122 1440,94",
    frontFill:
      "M0,118 C225,78 475,138 765,102 C1045,68 1265,122 1440,94 L1440,164 L0,164 Z",
  },
  footer: {
    back: "M0,62 C230,14 480,104 780,52 C1060,4 1265,86 1440,46 L1440,160 L0,160 Z",
    mid: "M0,92 C290,132 560,42 870,88 C1130,126 1300,60 1440,82 L1440,160 L0,160 Z",
    frontCrest:
      "M0,114 C250,80 545,140 855,100 C1110,68 1295,116 1440,94",
    frontFill:
      "M0,114 C250,80 545,140 855,100 C1110,68 1295,116 1440,94 L1440,160 L0,160 Z",
  },
} as const;

export function TonalWaveDivider({
  flip = false,
  variant = "hero",
  className,
}: TonalWaveDividerProps) {
  const uid = useId().replace(/:/g, "");
  const rimGradientId = `wave-rim-${uid}`;
  const footerDarkGradId = `wave-footer-dark-${uid}`;
  const geo = WAVE_GEOMETRY[variant];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none w-full overflow-hidden leading-none",
        flip && "-scale-y-100",
        className
      )}
    >
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        focusable="false"
        className="block w-full h-[72px] sm:h-[96px] md:h-[118px] lg:h-[136px]"
      >
        <defs>
          {/* Razor-thin emerald crest highlight fading cleanly to transparent at both edges */}
          <linearGradient id={rimGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0" />
            <stop offset="18%" stopColor="rgb(16, 185, 129)" stopOpacity="0.14" />
            <stop offset="52%" stopColor="rgb(16, 185, 129)" stopOpacity="0.14" />
            <stop offset="82%" stopColor="rgb(16, 185, 129)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="rgb(16, 185, 129)" stopOpacity="0" />
          </linearGradient>

          {/* Elevated #131a24 crest smoothly settling into the footer base tone */}
          <linearGradient id={footerDarkGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#131a24" stopOpacity="1" />
            <stop offset="72%" stopColor="#131a24" stopOpacity="1" />
            <stop offset="100%" stopColor="#0f131b" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Back layer: #0c1017 at 0.55 opacity in dark mode */}
        <path
          d={geo.back}
          className="fill-slate-300/35 dark:fill-[#0c1017]/55 transition-colors duration-500"
        />

        {/* Mid layer: #101620 at 0.80 opacity in dark mode */}
        <path
          d={geo.mid}
          className="fill-slate-200/55 dark:fill-[#101620]/80 transition-colors duration-500"
        />

        {/* Front layer: crisp #131a24 silhouette for footer, seamless bg-background for hero */}
        {variant === "footer" ? (
          <>
            <path
              d={geo.frontFill}
              className="fill-slate-100/80 dark:hidden transition-colors duration-500"
            />
            <path
              d={geo.frontFill}
              fill={`url(#${footerDarkGradId})`}
              className="hidden dark:block"
            />
          </>
        ) : (
          <path
            d={geo.frontFill}
            className="fill-background transition-colors duration-500"
          />
        )}

        {/* Razor-thin 1px subtle top-rim highlight along the front wave crest */}
        <path
          d={geo.frontCrest}
          fill="none"
          stroke={`url(#${rimGradientId})`}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
