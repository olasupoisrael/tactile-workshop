// src/lib/curriculum/market.gen.ts
// Mama Ngozi — Market: Naira change, tray fractions, % profit/discount,
// simple interest, bulk ratios, compound value & VAT across P1-3 to SSS 1-3.

import type { ClassBand } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type Rng } from "./types";

export function generateMarketProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
): GeneratedProblem[] {
  const hostId = "mama-ngozi";
  const worldId = "market";

  const makeP1Fraction = (): GeneratedProblem => {
    const total = rng.pick([6, 8, 10] as const);
    const cols = total === 6 ? 3 : total === 8 ? 4 : 5;
    const numerator = rng.int(1, total - 1);
    return {
      instanceId: `mk-frac-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-tray-frac",
      nerdcTag: "NERDC P1-3 Fractions of a Group",
      topicLabel: { en: "Pack puff-puff fraction", pcm: "Share puff-puff tray" },
      prompt: {
        en: `Tray holds ${total} puff-puff. Tap ${numerator}/${total} of the tray.`,
        pcm: `Tray get ${total} puff-puff. Tap ${numerator}/${total} inside tray.`,
      },
      hint: {
        en: `Out of ${total} equal spaces, fill ${numerator}.`,
        pcm: `Out of ${total} space, mark ${numerator}.`,
      },
      workingSteps: {
        en: [
          `Denominator ${total} = total puff-puff.`,
          `Numerator ${numerator} = tap ${numerator} pieces.`,
        ],
        pcm: [
          `Bottom number ${total} mean all spaces.`,
          `Top number ${numerator} mean mark ${numerator} pieces.`,
        ],
      },
      rightReaction: {
        en: `Fresh and neatly packed: ${numerator}/${total} ready.`,
        pcm: `Hot puff-puff ready: ${numerator}/${total} complete.`,
      },
      wrongReaction: {
        en: `Count carefully. Shade only ${numerator} out of ${total}.`,
        pcm: `Count well. Mark only ${numerator} from ${total}.`,
      },
      interaction: {
        kind: "fraction-tray",
        totalCells: total,
        targetShaded: numerator,
        columns: cols,
        itemLabel: { en: "puff-puff", pcm: "puff-puff" },
      },
      displayAnswer: `${numerator}/${total}`,
    };
  };

  const makeP1Change = (): GeneratedProblem => {
    const notePaid = rng.pick([500, 1000] as const);
    const cost = notePaid === 500 ? rng.pick([150, 200, 250, 350]) : rng.pick([300, 450, 550, 650, 750]);
    const change = notePaid - cost;
    return {
      instanceId: `mk-change-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-change-notes",
      nerdcTag: "NERDC P1-3 Naira Change",
      topicLabel: { en: "Count Naira change", pcm: "Balance customer change" },
      prompt: {
        en: `Garri costs ₦${cost}. Buyer gives ₦${notePaid}. Build the change.`,
        pcm: `Garri na ₦${cost}. Buyer drop ₦${notePaid}. Give exact change.`,
      },
      hint: {
        en: `Subtract ₦${cost} from ₦${notePaid}.`,
        pcm: `Comot ₦${cost} from ₦${notePaid}.`,
      },
      workingSteps: {
        en: [
          `Money given = ₦${notePaid}.`,
          `Change = ₦${notePaid} − ₦${cost} = ₦${change}.`,
        ],
        pcm: [
          `Customer pay ₦${notePaid}.`,
          `Change = ₦${notePaid} − ₦${cost} = ₦${change}.`,
        ],
      },
      rightReaction: {
        en: `₦${change} exact. Buyer leaves smiling.`,
        pcm: `₦${change} balance sharp. Customer go happy.`,
      },
      wrongReaction: {
        en: `Check your notes: ₦${cost} plus your change must equal ₦${notePaid}.`,
        pcm: `Count am well: ₦${cost} plus your change suppose reach ₦${notePaid}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Garri bowl", pcm: "Garri" }, value: `₦${cost}`, accent: "laterite" },
          { label: { en: "Paid note", pcm: "Money paid" }, value: `₦${notePaid}`, accent: "danfo" },
        ],
      },
      interaction: {
        kind: "naira-tray",
        targetNaira: change,
        denominations: [50, 100, 200, 500],
      },
      displayAnswer: `₦${change}`,
    };
  };

  const makeP4Discount = (): GeneratedProblem => {
    const pct = rng.pick([10, 20, 25] as const);
    const mult = rng.int(4, 12);
    const listPrice = pct === 25 ? mult * 400 : mult * 500;
    const discount = (listPrice * pct) / 100;
    const salePrice = listPrice - discount;
    return {
      instanceId: `mk-disc-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-discount-pct",
      nerdcTag: "NERDC P4-6 Percentage Discount",
      topicLabel: { en: "Market discount", pcm: "Discount price" },
      prompt: {
        en: `Bag of beans is ₦${listPrice}. Mama takes ${pct}% off. Find new price.`,
        pcm: `Bag of beans na ₦${listPrice}. Mama comot ${pct}% off. Wetin be new price?`,
      },
      hint: {
        en: `Find ${pct}% of ₦${listPrice} first, then subtract it.`,
        pcm: `Find ${pct}% of ₦${listPrice} first, then comot am.`,
      },
      workingSteps: {
        en: [
          `${pct}% of ₦${listPrice} = ₦${discount} off.`,
          `New price = ₦${listPrice} − ₦${discount} = ₦${salePrice}.`,
        ],
        pcm: [
          `${pct}% of ₦${listPrice} = ₦${discount}.`,
          `New price = ₦${listPrice} − ₦${discount} = ₦${salePrice}.`,
        ],
      },
      rightReaction: {
        en: `₦${salePrice} sold! You know real market percentages.`,
        pcm: `₦${salePrice} correct! Nobody fit cheat you for stall.`,
      },
      wrongReaction: {
        en: `Find ${pct}/100 of ₦${listPrice}, then subtract from ₦${listPrice}.`,
        pcm: `Find ${pct}% first, then subtract from ₦${listPrice}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Tag price", pcm: "Old price" }, value: `₦${listPrice}`, accent: "ankara" },
          { label: { en: "Discount", pcm: "Off" }, value: `${pct}%`, accent: "leaf" },
        ],
      },
      interaction: { kind: "keypad", answer: String(salePrice), unit: "₦" },
      displayAnswer: `₦${salePrice}`,
    };
  };

  const makeP4Profit = (): GeneratedProblem => {
    const cp = rng.pick([400, 500, 800, 1000] as const);
    const profitPct = rng.pick([10, 20, 25] as const);
    const profit = (cp * profitPct) / 100;
    const sp = cp + profit;
    const onSelling = Math.round((profit / sp) * 100);
    const { options, correctId } = buildChoices(
      rng,
      { en: `${profitPct}%`, pcm: `${profitPct}%` },
      [
        { en: `${profitPct + 10}%`, pcm: `${profitPct + 10}%` },
        { en: `${profitPct - 5}%`, pcm: `${profitPct - 5}%` },
        { en: `${onSelling === profitPct - 5 ? profitPct + 5 : onSelling}%`, pcm: `${onSelling === profitPct - 5 ? profitPct + 5 : onSelling}%` },
      ],
    );
    return {
      instanceId: `mk-prof-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-profit-pct",
      nerdcTag: "NERDC P4-6 Percentage Profit",
      topicLabel: { en: "Profit percentage", pcm: "Gain percentage" },
      prompt: {
        en: `Crate cost ₦${cp} and sold for ₦${sp}. What is the percentage profit?`,
        pcm: `Crate cost ₦${cp}, Mama sell am ₦${sp}. Find gain percentage.`,
      },
      hint: {
        en: `% profit = (Profit ÷ Cost price) × 100.`,
        pcm: `Divide gain by cost price, multiply by 100.`,
      },
      workingSteps: {
        en: [
          `Profit = ₦${sp} − ₦${cp} = ₦${profit}.`,
          `(₦${profit} / ₦${cp}) × 100 = ${profitPct}%.`,
        ],
        pcm: [
          `Gain = ₦${sp} − ₦${cp} = ₦${profit}.`,
          `(₦${profit} / ₦${cp}) × 100 = ${profitPct}%.`,
        ],
      },
      rightReaction: {
        en: `${profitPct}% gain on cost. Books balance nicely.`,
        pcm: `${profitPct}% gain confirm! Market book clean.`,
      },
      wrongReaction: {
        en: `Always divide profit by cost price ₦${cp}, not selling price.`,
        pcm: `Always divide gain by cost price ₦${cp}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Cost", pcm: "Cost" }, value: `₦${cp}`, accent: "adire" },
          { label: { en: "Sold", pcm: "Sold" }, value: `₦${sp}`, accent: "leaf" },
        ],
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `${profitPct}%`,
    };
  };

  const makeJssInterest = (): GeneratedProblem => {
    const p = rng.pick([2000, 3000, 4000, 5000] as const);
    const r = rng.pick([4, 5, 6] as const);
    const t = rng.pick([2, 3] as const);
    const interest = (p * r * t) / 100;
    return {
      instanceId: `mk-si-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-simple-interest",
      nerdcTag: "NERDC JSS Simple Interest",
      topicLabel: { en: "Co-op simple interest", pcm: "Ajo simple interest" },
      prompt: {
        en: `Mama saves ₦${p} at ${r}% simple interest per year for ${t} years. Find interest.`,
        pcm: `Mama save ₦${p} for ${r}% yearly simple interest over ${t} years. Find interest.`,
      },
      hint: {
        en: `Use SI = (P × R × T) / 100.`,
        pcm: `Use SI = (P × R × T) divide by 100.`,
      },
      workingSteps: {
        en: [
          `P = ₦${p}, R = ${r}, T = ${t}.`,
          `SI = (${p} × ${r} × ${t}) / 100 = ₦${interest}.`,
        ],
        pcm: [
          `P = ₦${p}, R = ${r}, T = ${t}.`,
          `SI = (${p} × ${r} × ${t}) / 100 = ₦${interest}.`,
        ],
      },
      rightReaction: {
        en: `₦${interest} extra interest. Co-op ledger checked.`,
        pcm: `₦${interest} interest sharp! Ajo ledger balanced.`,
      },
      wrongReaction: {
        en: `Multiply ₦${p} × ${r} × ${t}, then divide by 100.`,
        pcm: `Multiply ₦${p} × ${r} × ${t}, divide answer by 100.`,
      },
      interaction: { kind: "keypad", answer: String(interest), unit: "₦" },
      displayAnswer: `₦${interest}`,
    };
  };

  const makeJssRatio = (): GeneratedProblem => {
    const a = rng.int(2, 3);
    const b = a + rng.int(1, 3);
    const parts = a + b;
    const unitShare = rng.pick([200, 300, 500] as const);
    const total = parts * unitShare;
    const bigShare = b * unitShare;
    const smallShare = a * unitShare;
    const { options, correctId } = buildChoices(
      rng,
      { en: `₦${bigShare}`, pcm: `₦${bigShare}` },
      [
        { en: `₦${smallShare}`, pcm: `₦${smallShare}` },
        { en: `₦${bigShare - Math.round(unitShare / 2)}`, pcm: `₦${bigShare - Math.round(unitShare / 2)}` },
        { en: `₦${bigShare + unitShare}`, pcm: `₦${bigShare + unitShare}` },
      ],
    );
    return {
      instanceId: `mk-ratio-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-ratio-share",
      nerdcTag: "NERDC JSS Sharing in a Ratio",
      topicLabel: { en: "Profit ratio share", pcm: "Share market gain" },
      prompt: {
        en: `Ngozi and Titi share ₦${total} profit in ratio ${a}:${b}. Find the larger share.`,
        pcm: `Ngozi and Titi share ₦${total} gain in ratio ${a}:${b}. Find bigger share.`,
      },
      hint: {
        en: `Add ratio parts (${a} + ${b} = ${parts}) to find 1 part.`,
        pcm: `Add ratio parts (${a} + ${b} = ${parts}) first.`,
      },
      workingSteps: {
        en: [
          `Total parts = ${a} + ${b} = ${parts}. One part = ₦${total}/${parts} = ₦${unitShare}.`,
          `Larger share = ${b} × ₦${unitShare} = ₦${bigShare}.`,
        ],
        pcm: [
          `All parts = ${parts}. One part = ₦${unitShare}.`,
          `Bigger share = ${b} × ₦${unitShare} = ₦${bigShare}.`,
        ],
      },
      rightReaction: {
        en: `₦${bigShare} vs ₦${smallShare}. Every Naira accounted for.`,
        pcm: `₦${bigShare} confirm. No quarrel for stall.`,
      },
      wrongReaction: {
        en: `Divide ₦${total} by total parts ${parts}, then multiply by ${b}.`,
        pcm: `Divide ₦${total} by ${parts} parts first, then × ${b}.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `₦${bigShare}`,
    };
  };

  const makeSssCompound = (): GeneratedProblem => {
    const principal = rng.pick([1000, 2000, 5000] as const);
    const rate = 10;
    const yr1 = principal * 1.1;
    const yr2 = Math.round(yr1 * 1.1);
    const simpleWrong = principal + principal * 0.2;
    const { options, correctId } = buildChoices(
      rng,
      { en: `₦${yr2}`, pcm: `₦${yr2}` },
      [
        { en: `₦${simpleWrong}`, pcm: `₦${simpleWrong}` },
        { en: `₦${yr1}`, pcm: `₦${yr1}` },
        { en: `₦${yr2 + 100}`, pcm: `₦${yr2 + 100}` },
      ],
    );
    return {
      instanceId: `mk-comp-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-compound-pct",
      nerdcTag: "NERDC SSS Compound Growth",
      topicLabel: { en: "2-year compound stock", pcm: "Compound profit 2yr" },
      prompt: {
        en: `₦${principal} stock grows ${rate}% per year compounded for 2 years. Final value?`,
        pcm: `₦${principal} goods grow ${rate}% compound every year for 2 years. Final value?`,
      },
      hint: {
        en: `Add 10% after Year 1, then take 10% of the new Year 1 total.`,
        pcm: `Year 2 interest work on top of Year 1 total.`,
      },
      workingSteps: {
        en: [
          `End of Year 1 = ₦${principal} × 1.1 = ₦${yr1}.`,
          `End of Year 2 = ₦${yr1} × 1.1 = ₦${yr2}.`,
        ],
        pcm: [
          `Year 1 total = ₦${principal} × 1.1 = ₦${yr1}.`,
          `Year 2 total = ₦${yr1} × 1.1 = ₦${yr2}.`,
        ],
      },
      rightReaction: {
        en: `₦${yr2} beats simple interest (₦${simpleWrong}). Compound growth works.`,
        pcm: `₦${yr2} sharp! Compound pass simple interest.`,
      },
      wrongReaction: {
        en: `Remember Year 2 earns 10% on Year 1's ₦${yr1}, not ₦${principal}.`,
        pcm: `Year 2 add 10% on top ₦${yr1}, no just ₦${principal}.`,
      },
      interaction: { kind: "choice", options, correctId },
      displayAnswer: `₦${yr2}`,
    };
  };

  const makeSssVat = (): GeneratedProblem => {
    const base = rng.pick([400, 800, 1200, 2000] as const);
    const vat = Math.round(base * 0.075);
    const total = base + vat;
    return {
      instanceId: `mk-vat-${rng.int(1000, 9999)}`,
      worldId,
      hostId,
      band,
      topicId: "mk-vat-reverse",
      nerdcTag: "NERDC SSS Commercial Arithmetic — VAT",
      topicLabel: { en: "7.5% Nigerian VAT", pcm: "7.5% VAT receipt" },
      prompt: {
        en: `Wholesale carton costs ₦${base} before Nigeria's 7.5% VAT. Find total bill.`,
        pcm: `Carton price na ₦${base} before 7.5% Nigeria VAT. Find total bill.`,
      },
      hint: {
        en: `7.5% = 7.5/100 (or 5% + 2.5% of ₦${base}). Add VAT to ₦${base}.`,
        pcm: `Find 5% + 2.5% of ₦${base}, then add join ₦${base}.`,
      },
      workingSteps: {
        en: [
          `5% of ₦${base} = ₦${base * 0.05}; 2.5% = ₦${base * 0.025}. VAT = ₦${vat}.`,
          `Total bill = ₦${base} + ₦${vat} = ₦${total}.`,
        ],
        pcm: [
          `5% na ₦${base * 0.05}, 2.5% na ₦${base * 0.025}. VAT = ₦${vat}.`,
          `Total bill = ₦${base} + ₦${vat} = ₦${total}.`,
        ],
      },
      rightReaction: {
        en: `₦${total} invoice stamped cleanly.`,
        pcm: `₦${total} receipt clean! You ready for WAEC commercial maths.`,
      },
      wrongReaction: {
        en: `Calculate 0.075 × ₦${base} and add it to ₦${base}.`,
        pcm: `Find 7.5% of ₦${base} first, then add join ₦${base}.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "₦" },
      displayAnswer: `₦${total}`,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: { "mk-tray-frac": makeP1Fraction, "mk-change-notes": makeP1Change },
    p4_6: { "mk-discount-pct": makeP4Discount, "mk-profit-pct": makeP4Profit },
    jss: { "mk-simple-interest": makeJssInterest, "mk-ratio-share": makeJssRatio },
    sss: { "mk-compound-pct": makeSssCompound, "mk-vat-reverse": makeSssVat },
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }
  const fns = Object.values(builders);
  return Array.from({ length: 5 }, (_, idx) => fns[idx % fns.length]!());
}
