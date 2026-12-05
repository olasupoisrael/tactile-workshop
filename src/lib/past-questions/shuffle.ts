// src/lib/past-questions/shuffle.ts
// Authors write the correct answer first; this moves it to a stable,
// id-based position so the answer is not always option A.
import type { BankItem } from "./types";

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffleOptions<T extends BankItem>(q: T): T {
  const order = [0, 1, 2, 3].sort((a, b) => hashString(`${q.id}:${a}`) - hashString(`${q.id}:${b}`));
  const options = order.map((i) => q.options[i]) as unknown as T["options"];
  const answerIndex = order.indexOf(q.answerIndex) as T["answerIndex"];
  return { ...q, options, answerIndex };
}
