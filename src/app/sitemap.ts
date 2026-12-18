// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/config/site";
import { LESSONS, lessonHref } from "@/lib/lessons";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date("2026-11-20T00:00:00.000Z");

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/daily", changeFrequency: "daily", priority: 0.95 },
    { path: "/pods", changeFrequency: "weekly", priority: 0.85 },
    { path: "/worksheet", changeFrequency: "weekly", priority: 0.9 },
    { path: "/diagnostic", changeFrequency: "monthly", priority: 0.9 },
    { path: "/motor-park", changeFrequency: "weekly", priority: 0.85 },
    { path: "/market", changeFrequency: "weekly", priority: 0.85 },
    { path: "/football", changeFrequency: "weekly", priority: 0.85 },
    { path: "/workshop", changeFrequency: "weekly", priority: 0.85 },
    { path: "/solar-lab", changeFrequency: "weekly", priority: 0.85 },
    { path: "/tailor", changeFrequency: "weekly", priority: 0.85 },
    { path: "/clinic", changeFrequency: "weekly", priority: 0.85 },
    { path: "/exam-hall", changeFrequency: "weekly", priority: 0.85 },
    { path: "/past-questions", changeFrequency: "weekly", priority: 0.85 },
    { path: "/swipe", changeFrequency: "weekly", priority: 0.8 },
    ...LESSONS.map((l) => ({ path: lessonHref(l), changeFrequency: "monthly" as const, priority: 0.8 })),
    { path: "/help", changeFrequency: "monthly", priority: 0.8 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/algebra-scale", changeFrequency: "monthly", priority: 0.8 },
    { path: "/classroom", changeFrequency: "monthly", priority: 0.8 },
    { path: "/drill", changeFrequency: "monthly", priority: 0.8 },
    { path: "/pupil", changeFrequency: "monthly", priority: 0.75 },
    { path: "/report", changeFrequency: "monthly", priority: 0.75 },
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route.path === "/" ? "" : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
