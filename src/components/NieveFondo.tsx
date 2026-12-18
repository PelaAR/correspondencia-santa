import type { CSSProperties } from "react";

interface Copo {
  left: string;
  size: number;
  opacity: number;
  duration: string;
  delay: string;
  sway: string;
  soloEscritorio?: boolean;
}

const COPOS: Copo[] = [
  { left: "4%", size: 5, opacity: 0.65, duration: "13s", delay: "-2s", sway: "14px" },
  { left: "11%", size: 4, opacity: 0.5, duration: "17s", delay: "-9s", sway: "-12px" },
  { left: "18%", size: 6, opacity: 0.7, duration: "14s", delay: "-5s", sway: "18px", soloEscritorio: true },
  { left: "24%", size: 4, opacity: 0.55, duration: "16s", delay: "-11s", sway: "-15px" },
  { left: "31%", size: 5, opacity: 0.6, duration: "12s", delay: "-3s", sway: "12px", soloEscritorio: true },
  { left: "37%", size: 7, opacity: 0.55, duration: "19s", delay: "-7s", sway: "-18px" },
  { left: "43%", size: 4, opacity: 0.45, duration: "15s", delay: "-13s", sway: "10px", soloEscritorio: true },
  { left: "49%", size: 5, opacity: 0.65, duration: "13.5s", delay: "-4s", sway: "16px" },
  { left: "55%", size: 6, opacity: 0.55, duration: "18s", delay: "-10s", sway: "-14px", soloEscritorio: true },
  { left: "61%", size: 4, opacity: 0.5, duration: "14.5s", delay: "-1s", sway: "12px" },
  { left: "67%", size: 5, opacity: 0.65, duration: "16.5s", delay: "-8s", sway: "-16px", soloEscritorio: true },
  { left: "73%", size: 6, opacity: 0.6, duration: "12.5s", delay: "-6s", sway: "15px" },
  { left: "79%", size: 4, opacity: 0.45, duration: "17.5s", delay: "-14s", sway: "-10px", soloEscritorio: true },
  { left: "85%", size: 5, opacity: 0.65, duration: "14s", delay: "-3.5s", sway: "14px" },
  { left: "91%", size: 6, opacity: 0.55, duration: "15.5s", delay: "-11.5s", sway: "-16px" },
  { left: "96%", size: 4, opacity: 0.5, duration: "13s", delay: "-7.5s", sway: "10px", soloEscritorio: true },
  { left: "8%", size: 6, opacity: 0.45, duration: "20s", delay: "-15s", sway: "20px", soloEscritorio: true },
  { left: "28%", size: 3.5, opacity: 0.5, duration: "11.5s", delay: "-4.5s", sway: "-10px" },
  { left: "52%", size: 3.5, opacity: 0.45, duration: "12s", delay: "-9.5s", sway: "12px" },
  { left: "70%", size: 7, opacity: 0.45, duration: "21s", delay: "-16s", sway: "-18px", soloEscritorio: true },
  { left: "88%", size: 3.5, opacity: 0.5, duration: "11.8s", delay: "-2.5s", sway: "11px" },
  { left: "15%", size: 5, opacity: 0.5, duration: "16s", delay: "-12s", sway: "-13px", soloEscritorio: true },
  { left: "64%", size: 5, opacity: 0.5, duration: "15s", delay: "-5.5s", sway: "14px", soloEscritorio: true },
  { left: "40%", size: 4, opacity: 0.5, duration: "14s", delay: "-8.5s", sway: "-12px" },
];

export function NieveFondo() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {COPOS.map((copo, idx) => {
        const estilo = {
          left: copo.left,
          width: `${copo.size}px`,
          height: `${copo.size}px`,
          opacity: copo.opacity,
          animationDuration: copo.duration,
          animationDelay: copo.delay,
          "--sway": copo.sway,
        } as CSSProperties;

        return (
          <span
            key={idx}
            style={estilo}
            className={`snowflake ${copo.soloEscritorio ? "hidden sm:block" : ""}`}
          />
        );
      })}
    </div>
  );
}
