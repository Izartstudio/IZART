"use client";

import { useReportWebVitals } from "next/web-vitals";

type Metric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];

function report(metric: Metric) {
  if (!["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) return;
  console.info("[Izart Web Vitals]", JSON.stringify({
    name: metric.name,
    value: Math.round(metric.value * 100) / 100,
    unit: metric.name === "CLS" ? "score" : "ms",
    rating: metric.rating,
  }));
}

export function LocalWebVitals() {
  useReportWebVitals(report);
  return null;
}
