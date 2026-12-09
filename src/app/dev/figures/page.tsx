// src/app/dev/figures/page.tsx
// Development-only sheet of the flat question diagrams, chapter by chapter,
// for visual checks. /dev/figures?level=ss2&ch=10,11,12,13
import { notFound } from "next/navigation";
import { FigureView } from "@/components/geometry/FigureView";
import { SYLLABI } from "@/lib/class-practice/syllabus";
import { createRng } from "@/lib/curriculum/types";

export default async function DevFiguresPage({ searchParams }: PageProps<"/dev/figures">) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const level = typeof sp.level === "string" ? sp.level : "ss2";
  const chs = (typeof sp.ch === "string" ? sp.ch : "10,11,12,13").split(",").map(Number);
  const seeds = Number(typeof sp.seeds === "string" ? sp.seeds : 1);
  const syl = SYLLABI.find((s) => s.level === level && s.track === "core");
  const items =
    syl?.chapters
      .filter((c) => chs.includes(c.n))
      .flatMap((c) =>
        c.sections.flatMap((sec) =>
          sec.makers.flatMap((make, mi) =>
            Array.from({ length: seeds }, (_, k) => {
              const q = make(createRng((k + 1) * 7919 + mi));
              return { key: `${c.n}-${sec.title}-${mi}-${k}`, label: `Ch ${c.n} · ${sec.title}`, q };
            }),
          ),
        ),
      ) ?? [];
  return (
    <main className="mx-auto max-w-6xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
      {items.map(({ key, label, q }, i) => (
        <div key={key} className="flex flex-col gap-1" data-testid={`dev-fig-${i}`}>
          <p className="font-mono text-[10px]">{label}</p>
          {q.figure ? <FigureView figure={q.figure} testId={`dev-figure-${i}`} /> : <p className="text-xs">no figure</p>}
          <p className="text-xs">{q.prompt}</p>
        </div>
      ))}
    </main>
  );
}
