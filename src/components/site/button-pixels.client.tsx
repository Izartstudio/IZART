"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const pixelSize = 10;

export function ButtonPixels() {
  const layer = useRef<HTMLSpanElement>(null);
  const [grid, setGrid] = useState({ columns: 0, rows: 0 });

  useEffect(() => {
    const node = layer.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(([{ contentRect }]) => {
      const columns = Math.ceil(contentRect.width / pixelSize);
      const rows = Math.ceil(contentRect.height / pixelSize);
      setGrid(current => current.columns === columns && current.rows === rows ? current : { columns, rows });
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const link = layer.current?.closest<HTMLAnchorElement>("a.site-button--pixel[href]");
    if (!link) return;

    let timer: number | undefined;
    let replaying = false;
    const animateBeforeNavigation = (event: MouseEvent) => {
      if (replaying || event.defaultPrevented || event.detail === 0 || event.button !== 0 ||
        event.metaKey || event.altKey || event.ctrlKey || event.shiftKey ||
        (link.target && link.target !== "_self") || link.hasAttribute("download") ||
        !window.matchMedia("(max-width: 767px) and (pointer: coarse) and (prefers-reduced-motion: no-preference)").matches) return;

      event.preventDefault();
      event.stopPropagation();
      if (timer !== undefined) return;

      link.dataset.tapAnimating = "";
      // Wait for the last pixel and the label's delayed color transition.
      const duration = Math.max(500, (grid.columns - 1) * 12 + 120 + 80);
      timer = window.setTimeout(() => {
        replaying = true;
        link.click();
        replaying = false;
        timer = undefined;
        delete link.dataset.tapAnimating;
      }, duration);
    };

    link.addEventListener("click", animateBeforeNavigation);
    return () => {
      link.removeEventListener("click", animateBeforeNavigation);
      window.clearTimeout(timer);
      delete link.dataset.tapAnimating;
    };
  }, [grid.columns]);

  return <span className="site-button__pixels" ref={layer} aria-hidden="true">
    {Array.from({ length: grid.columns * grid.rows }, (_, index) => {
      const column = index % grid.columns;
      const row = Math.floor(index / grid.columns);
      const jitter = ((column * 37 + row * 71 + column * row * 13) % 121) / 1000;
      return <span key={`${column}-${row}`} style={{
        left: column * pixelSize,
        top: row * pixelSize,
        "--pixel-delay": `${column * .012 + jitter}s`,
        transitionDelay: "var(--pixel-delay)",
      } as CSSProperties} />;
    })}
  </span>;
}
