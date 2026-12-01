"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type Device = "mobile" | "desktop";
const WIDTH: Record<Device, number> = { mobile: 390, desktop: 1280 };

/**
 * Renders children at a real device width and scales them to fit. Templates use
 * container queries, so the mobile frame shows the actual mobile layout.
 */
export function PreviewFrame({
  device,
  children,
  height = 720,
}: {
  device: Device;
  children: ReactNode;
  height?: number;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      setAvailable(o.clientWidth);
      setContentHeight(i.scrollHeight);
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  const width = WIDTH[device];
  const scale = available ? Math.min(1, available / width) : 0;
  const frameWidth = width * scale;

  return (
    <div ref={outer} className="w-full">
      <div
        className={`mx-auto overflow-hidden border border-ink/15 bg-white shadow-[0_30px_60px_-35px_rgb(26_26_23/0.5)] ${device === "mobile" ? "rounded-[2rem] border-[6px] border-ink" : "rounded-xl"}`}
        style={{ width: frameWidth || "100%", height: Math.min(height, device === "mobile" ? 760 * scale : height) }}
      >
        <div className="h-full overflow-y-auto overscroll-contain" tabIndex={0} aria-label="Anteprima del sito">
          <div style={{ height: contentHeight * scale }} className="relative">
            <div
              ref={inner}
              className="absolute top-0 left-0 origin-top-left"
              style={{ width, transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DeviceToggle({ device, onChange }: { device: Device; onChange: (d: Device) => void }) {
  return (
    <div
      role="group"
      aria-label="Dispositivo"
      className="inline-flex rounded-full border border-ink/15 bg-white p-0.5 text-sm"
    >
      {(["mobile", "desktop"] as const).map((d) => (
        <button
          key={d}
          type="button"
          aria-pressed={device === d}
          onClick={() => onChange(d)}
          className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${device === d ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
        >
          {d === "mobile" ? "Telefono" : "Computer"}
        </button>
      ))}
    </div>
  );
}
