"use client";

import { useEffect, useRef, useState } from "react";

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

  return <span className="site-button__pixels" ref={layer} aria-hidden="true">
    {Array.from({ length: grid.columns * grid.rows }, (_, index) => {
      const column = index % grid.columns;
      const row = Math.floor(index / grid.columns);
      const jitter = ((column * 37 + row * 71 + column * row * 13) % 121) / 1000;
      return <span key={`${column}-${row}`} style={{
        left: column * pixelSize,
        top: row * pixelSize,
        transitionDelay: `${column * .012 + jitter}s`,
      }} />;
    })}
  </span>;
}
