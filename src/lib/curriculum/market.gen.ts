// src/lib/curriculum/market.gen.ts
// Mama Ngozi — Market: Naira change, tray fractions, equal sharing, % profit/loss/discount,
// simple/compound interest, commission, VAT, indices, logarithms & surds across P1-3 to SSS 1-3.

import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import { buildChoices, type GeneratedProblem, type MathTrack, type Rng } from "./types";

export function generateMarketProblems(
  band: ClassBand,
  rng: Rng,
  requestedTopicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  const hostId = "mama-ngozi";
  const worldId = "market";
  let seq = 0;
  const nextId = (tag: string) => `${tag}-${rng.int(1000, 9999)}-${++seq}`;

  const makeP1Fraction = (): GeneratedProblem => {
    const total = rng.pick([6, 8, 10] as const);
    const cols = total === 6 ? 3 : total === 8 ? 4 : 5;
    const numerator = rng.int(1, total - 1);
    const snack = rng.pick([
      { en: "cupcake", plural: "cupcakes", pcm: "cupcake" },
      { en: "juice pack", plural: "juice packs", pcm: "juice pack" },
      { en: "puff-puff", plural: "puff-puff", pcm: "puff-puff" },
      { en: "apple", plural: "apples", pcm: "apple" },
    ] as const);
    return {
      instanceId: nextId("mk-frac"),
      worldId,
      hostId,
      band,
      topicId: "mk-tray-frac",
      nerdcTag: "NERDC P1-3 Fractions of a Group",
      topicLabel: { en: "Snack box fraction", pcm: "Share snack box" },
      prompt: {
        en: `Box holds ${total} ${snack.plural}. Tap ${numerator}/${total} of the box.`,
        pcm: `Box get ${total} ${snack.pcm}. Tap ${numerator}/${total} inside box.`,
      },
      hint: {
        en: `Out of ${total} equal spaces, fill ${numerator}.`,
        pcm: `Out of ${total} space, mark ${numerator}.`,
      },
      workingSteps: {
        en: [
          `Denominator ${total} = total ${snack.plural}.`,
          `Numerator ${numerator} = tap ${numerator} pieces.`,
        ],
        pcm: [
          `Bottom number ${total} mean all spaces.`,
          `Top number ${numerator} mean mark ${numerator} pieces.`,
        ],
      },
      rightReaction: {
        en: `Neatly packed: ${numerator}/${total} ready.`,
        pcm: `Sharp pack: ${numerator}/${total} complete.`,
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
        itemLabel: { en: snack.en, pcm: snack.pcm },
      },
      displayAnswer: `${numerator}/${total}`,
    };
  };

  const makeP1Change = (): GeneratedProblem => {
    const notePaid = rng.pick([500, 1000] as const);
    const cost =
      notePaid === 500
        ? rng.pick([150, 200, 250, 350] as const)
        : rng.pick([300, 450, 550, 650, 750] as const);
    const change = notePaid - cost;
    const item = rng.pick([
      { en: "A juice carton", short: "Juice carton", pcm: "Juice carton" },
      { en: "A loaf of bread", short: "Bread loaf", pcm: "Bread" },
      { en: "A notebook", short: "Notebook", pcm: "Notebook" },
      { en: "A bowl of garri", short: "Garri bowl", pcm: "Garri" },
    ] as const);
    return {
      instanceId: nextId("mk-change"),
      worldId,
      hostId,
      band,
      topicId: "mk-change-notes",
      nerdcTag: "NERDC P1-3 Naira Change",
      topicLabel: { en: "Shopping change", pcm: "Balance change" },
      prompt: {
        en: `${item.en} costs ₦${cost}. Buyer gives ₦${notePaid}. Build the change.`,
        pcm: `${item.pcm} costs ₦${cost}. Buyer drop ₦${notePaid}. Give exact change.`,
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
        en: `₦${change} exact. Receipt and change match!`,
        pcm: `₦${change} balance sharp. Customer happy!`,
      },
      wrongReaction: {
        en: `Check your notes: ₦${cost} plus your change equals ₦${notePaid}.`,
        pcm: `Count am well: ₦${cost} plus change must reach ₦${notePaid}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: item.short, pcm: item.pcm }, value: `₦${cost}`, accent: "laterite" },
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

  const makeP1ShareEqual = (): GeneratedProblem => {
    const bags = rng.pick([2, 3, 4, 5] as const);
    const each = rng.int(3, 8);
    const total = bags * each;
    const item = rng.pick(["oranges", "mangoes", "apples", "buns"] as const);
    return {
      instanceId: nextId("mk-share"),
      worldId,
      hostId,
      band,
      topicId: "mk-share-equal",
      nerdcTag: "NERDC P1-3 Equal Sharing & Division",
      topicLabel: { en: "Equal basket share", pcm: "Share basket equal" },
      prompt: {
        en: `Share ${total} ${item} equally into ${bags} bags. How many per bag?`,
        pcm: `Share ${total} ${item} equal inside ${bags} bag. How many per bag?`,
      },
      hint: {
        en: `Divide ${total} by ${bags}.`,
        pcm: `Share ${total} give ${bags} bags.`,
      },
      workingSteps: {
        en: [
          `Total ${item} = ${total}.`,
          `${total} ÷ ${bags} = ${each} per bag.`,
        ],
        pcm: [
          `All ${item} = ${total}.`,
          `${total} ÷ ${bags} = ${each} inside one bag.`,
        ],
      },
      rightReaction: {
        en: `${each} per bag. Every customer gets an equal share.`,
        pcm: `${each} per bag sharp! Nobody complain.`,
      },
      wrongReaction: {
        en: `Split ${total} into ${bags} equal groups.`,
        pcm: `Divide ${total} equal inside ${bags} bag.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Total", pcm: "All items" }, value: `${total}`, accent: "danfo" },
          { label: { en: "Bags", pcm: "Bags" }, value: `${bags}`, accent: "leaf" },
        ],
      },
      interaction: { kind: "keypad", answer: String(each) },
      displayAnswer: `${each}`,
    };
  };

  const makeP1DoubleHalf = (): GeneratedProblem => {
    const isDouble = rng.int(0, 1) === 0;
    const base = rng.pick([100, 150, 200, 250, 300] as const);
    const ans = isDouble ? base * 2 : base;
    const shown = isDouble ? base : base * 2;
    const dblItem = rng.pick([
      { oneEn: "One milk tin", twoEn: "2 tins", onePcm: "One milk tin", twoPcm: "2 tins", tag1: "1 Tin", tag2: "2 Tins" },
      { oneEn: "One cereal pack", twoEn: "2 packs", onePcm: "One cereal pack", twoPcm: "2 packs", tag1: "1 Pack", tag2: "2 Packs" },
      { oneEn: "One cup of garri", twoEn: "2 cups", onePcm: "One cup garri", twoPcm: "2 cups", tag1: "1 Cup", tag2: "2 Cups" },
    ] as const);
    const halfItem = rng.pick([
      { en: "A bakery cake", pcm: "Bakery cake", tag1: "Full Cake", tag2: "Half Cake" },
      { en: "A watermelon", pcm: "Watermelon", tag1: "Full Melon", tag2: "Half Melon" },
      { en: "A full yam tuber", pcm: "Full yam", tag1: "Full Yam", tag2: "Half Yam" },
    ] as const);
    return {
      instanceId: nextId("mk-dblh"),
      worldId,
      hostId,
      band,
      topicId: "mk-double-half",
      nerdcTag: "NERDC P1-3 Doubling & Halving",
      topicLabel: { en: "Double or half price", pcm: "Double & half price" },
      prompt: isDouble
        ? {
            en: `${dblItem.oneEn} costs ₦${shown}. How much do ${dblItem.twoEn} cost?`,
            pcm: `${dblItem.onePcm} na ₦${shown}. How much ${dblItem.twoPcm} go cost?`,
          }
        : {
            en: `${halfItem.en} costs ₦${shown}. What is half of that price?`,
            pcm: `${halfItem.pcm} na ₦${shown}. Wetin be half of the price?`,
          },
      hint: isDouble
        ? {
            en: `Double means add ₦${shown} + ₦${shown}.`,
            pcm: `Double mean add ₦${shown} join ₦${shown}.`,
          }
        : {
            en: `Half means split ₦${shown} into 2 equal parts.`,
            pcm: `Half mean divide ₦${shown} by 2.`,
          },
      workingSteps: isDouble
        ? {
            en: [`Double ₦${shown}:`, `₦${shown} + ₦${shown} = ₦${ans}.`],
            pcm: [`Double ₦${shown}:`, `₦${shown} × 2 = ₦${ans}.`],
          }
        : {
            en: [`Half of ₦${shown}:`, `₦${shown} ÷ 2 = ₦${ans}.`],
            pcm: [`Half of ₦${shown}:`, `₦${shown} ÷ 2 = ₦${ans}.`],
          },
      rightReaction: {
        en: `₦${ans} sharp! Fast shopping mental maths.`,
        pcm: `₦${ans} correct! Your head sharp.`,
      },
      wrongReaction: isDouble
        ? {
            en: `Multiply ₦${shown} by 2.`,
            pcm: `Add ₦${shown} two times.`,
          }
        : {
            en: `Divide ₦${shown} by 2.`,
            pcm: `Share ₦${shown} into 2 equal part.`,
          },
      diagram: {
        kind: "market-crate",
        items: [
          {
            label: { en: isDouble ? dblItem.tag1 : halfItem.tag1, pcm: isDouble ? dblItem.tag1 : halfItem.tag1 },
            value: `₦${shown}`,
            accent: "laterite",
          },
          {
            label: { en: isDouble ? dblItem.tag2 : halfItem.tag2, pcm: isDouble ? dblItem.tag2 : halfItem.tag2 },
            value: "?",
            accent: "danfo",
          },
        ],
      },
      interaction: { kind: "keypad", answer: String(ans), unit: "₦" },
      displayAnswer: `₦${ans}`,
    };
  };

  const makeP4Discount = (): GeneratedProblem => {
    const pct = rng.pick([10, 20, 25] as const);
    const mult = rng.int(4, 12);
    const listPrice = pct === 25 ? mult * 400 : mult * 500;
    const discount = (listPrice * pct) / 100;
    const salePrice = listPrice - discount;
    const item = rng.pick([
      { en: "Supermarket cereal pack", pcm: "Supermarket cereal" },
      { en: "Mall school backpack", pcm: "Mall school bag" },
      { en: "Bookstore maths kit", pcm: "Bookshop maths kit" },
      { en: "Bag of beans", pcm: "Bag of beans" },
    ] as const);
    return {
      instanceId: nextId("mk-disc"),
      worldId,
      hostId,
      band,
      topicId: "mk-discount-pct",
      nerdcTag: "NERDC P4-6 Percentage Discount",
      topicLabel: { en: "Sale % discount", pcm: "Discount price" },
      prompt: {
        en: `${item.en} is ₦${listPrice}. Shop takes ${pct}% off. What is the new price?`,
        pcm: `${item.pcm} na ₦${listPrice}. Shop comot ${pct}% off. Wetin be new price?`,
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
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `${profitPct}%`, pcm: `${profitPct}%` },
      [
        { en: `${profitPct + 10}%`, pcm: `${profitPct + 10}%` },
        { en: `${Math.max(5, profitPct - 5)}%`, pcm: `${Math.max(5, profitPct - 5)}%` },
        { en: `${onSelling}%`, pcm: `${onSelling}%` },
        { en: `${profitPct + 15}%`, pcm: `${profitPct + 15}%` },
        { en: `${profitPct + 5}%`, pcm: `${profitPct + 5}%` },
      ],
    );
    return {
      instanceId: nextId("mk-prof"),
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
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `${profitPct}%`,
    };
  };

  const makeP4FracAdd = (): GeneratedProblem => {
    const cases = [
      { a: "1/4", b: "2/4", ans: "3/4", w: ["3/8", "1/4", "1/2"], step: "1/4 + 2/4 = 3/4." },
      { a: "1/2", b: "1/4", ans: "3/4", w: ["2/6", "1/4", "2/3"], step: "2/4 + 1/4 = 3/4." },
      { a: "2/5", b: "1/5", ans: "3/5", w: ["3/10", "2/5", "4/5"], step: "2/5 + 1/5 = 3/5." },
      { a: "1/3", b: "1/6", ans: "1/2", w: ["2/9", "1/6", "5/6"], step: "2/6 + 1/6 = 3/6 = 1/2." },
      { a: "1/4", b: "3/8", ans: "5/8", w: ["4/12", "3/8", "7/8"], step: "2/8 + 3/8 = 5/8." },
      { a: "2/3", b: "1/6", ans: "5/6", w: ["3/9", "2/3", "1/2"], step: "4/6 + 1/6 = 5/6." },
    ] as const;
    const c = rng.pick(cases);
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: c.ans, pcm: c.ans },
      c.w.map((v) => ({ en: v, pcm: v })),
    );
    return {
      instanceId: nextId("mk-fadd"),
      worldId,
      hostId,
      band,
      topicId: "mk-frac-add",
      nerdcTag: "NERDC P4-6 Adding Fractions",
      topicLabel: { en: "Add rice fractions", pcm: "Add grain fraction" },
      prompt: {
        en: `Mama mixes ${c.a} bag of beans with ${c.b} bag of rice. What is the total fraction of a bag?`,
        pcm: `Mama join ${c.a} bag beans with ${c.b} bag rice. Wetin be the total fraction of a bag?`,
      },
      hint: {
        en: `Give both fractions a common bottom number (denominator) before adding tops.`,
        pcm: `Make bottom number match first before you add top numbers.`,
      },
      workingSteps: {
        en: [`Match denominators:`, c.step],
        pcm: [`Match bottom number:`, c.step],
      },
      rightReaction: {
        en: `${c.ans} bag measured cleanly on the stall scale.`,
        pcm: `${c.ans} bag exact! Fraction measurement sharp.`,
      },
      wrongReaction: {
        en: `Never add denominators directly; match bottom numbers first.`,
        pcm: `No just add bottom numbers! Make dem match first.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Beans", pcm: "Beans" }, value: c.a, accent: "laterite" },
          { label: { en: "Rice", pcm: "Rice" }, value: c.b, accent: "danfo" },
        ],
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: c.ans,
    };
  };

  const makeP4BulkPrice = (): GeneratedProblem => {
    const n = rng.pick([3, 4, 5] as const);
    const unit = rng.pick([150, 200, 250, 300] as const);
    const m = rng.pick([6, 7, 8, 9] as const);
    const bulkCost = n * unit;
    const targetCost = m * unit;
    return {
      instanceId: nextId("mk-bulk"),
      worldId,
      hostId,
      band,
      topicId: "mk-bulk-price",
      nerdcTag: "NERDC P4-6 Unitary Method & Bulk Cost",
      topicLabel: { en: "Bulk tin pricing", pcm: "Bulk tin cost" },
      prompt: {
        en: `${n} tins of tomato paste cost ₦${bulkCost}. How much for ${m} tins?`,
        pcm: `${n} tin tomato cost ₦${bulkCost}. How much ${m} tin go cost?`,
      },
      hint: {
        en: `Find cost of 1 tin first (₦${bulkCost} ÷ ${n}), then multiply by ${m}.`,
        pcm: `Find price of 1 tin first, then multiply by ${m}.`,
      },
      workingSteps: {
        en: [
          `1 tin = ₦${bulkCost} ÷ ${n} = ₦${unit}.`,
          `${m} tins = ${m} × ₦${unit} = ₦${targetCost}.`,
        ],
        pcm: [
          `One tin = ₦${bulkCost} ÷ ${n} = ₦${unit}.`,
          `${m} tin = ${m} × ₦${unit} = ₦${targetCost}.`,
        ],
      },
      rightReaction: {
        en: `₦${targetCost} exact. Unitary pricing saves market errors.`,
        pcm: `₦${targetCost} confirm! Nobody fit overcharge you.`,
      },
      wrongReaction: {
        en: `Divide ₦${bulkCost} by ${n} to get 1 tin price first.`,
        pcm: `Divide ₦${bulkCost} by ${n} find 1 tin first.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: `${n} Tins`, pcm: `${n} Tins` }, value: `₦${bulkCost}`, accent: "adire" },
          { label: { en: `${m} Tins`, pcm: `${m} Tins` }, value: "?", accent: "danfo" },
        ],
      },
      interaction: { kind: "keypad", answer: String(targetCost), unit: "₦" },
      displayAnswer: `₦${targetCost}`,
    };
  };

  const makeJssInterest = (): GeneratedProblem => {
    const p = rng.pick([2000, 3000, 4000, 5000] as const);
    const r = rng.pick([4, 5, 6] as const);
    const t = rng.pick([2, 3] as const);
    const interest = (p * r * t) / 100;
    const saver = rng.pick(["Tunde", "Amina", "Mama", "Chidi"] as const);
    return {
      instanceId: nextId("mk-si"),
      worldId,
      hostId,
      band,
      topicId: "mk-simple-interest",
      nerdcTag: "NERDC JSS Simple Interest",
      topicLabel: { en: "Savings simple interest", pcm: "Savings simple interest" },
      prompt: {
        en: `${saver} saves ₦${p} at ${r}% simple interest per year for ${t} years. Find the simple interest.`,
        pcm: `${saver} save ₦${p} for ${r}% yearly simple interest over ${t} years. Find the simple interest.`,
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
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `₦${bigShare}`, pcm: `₦${bigShare}` },
      [
        { en: `₦${smallShare}`, pcm: `₦${smallShare}` },
        { en: `₦${Math.round(total / 2)}`, pcm: `₦${Math.round(total / 2)}` },
        { en: `₦${bigShare + unitShare}`, pcm: `₦${bigShare + unitShare}` },
        { en: `₦${bigShare + 2 * unitShare}`, pcm: `₦${bigShare + 2 * unitShare}` },
        { en: `₦${total}`, pcm: `₦${total}` },
      ],
    );
    return {
      instanceId: nextId("mk-ratio"),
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
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `₦${bigShare}`,
    };
  };

  const makeJssLossPct = (): GeneratedProblem => {
    const cp = rng.pick([500, 800, 1000, 1200, 2000] as const);
    const lossPct = rng.pick([10, 15, 20, 25] as const);
    const loss = (cp * lossPct) / 100;
    const sp = cp - loss;
    return {
      instanceId: nextId("mk-loss"),
      worldId,
      hostId,
      band,
      topicId: "mk-loss-pct",
      nerdcTag: "NERDC JSS Percentage Loss",
      topicLabel: { en: "Percentage loss", pcm: "Market loss %" },
      prompt: {
        en: `Mama bought a plantain crate for ₦${cp} and cleared it at ₦${sp}. What is the percentage loss?`,
        pcm: `Mama buy plantain crate ₦${cp}, sell am quick at ₦${sp}. Wetin be the percentage loss?`,
      },
      hint: {
        en: `% loss = (Loss ÷ Cost price) × 100.`,
        pcm: `Divide loss by cost price ₦${cp}, multiply by 100.`,
      },
      workingSteps: {
        en: [
          `Loss = ₦${cp} − ₦${sp} = ₦${loss}.`,
          `% loss = (₦${loss} / ₦${cp}) × 100 = ${lossPct}%.`,
        ],
        pcm: [
          `Loss = ₦${cp} − ₦${sp} = ₦${loss}.`,
          `% loss = (₦${loss} / ₦${cp}) × 100 = ${lossPct}%.`,
        ],
      },
      rightReaction: {
        en: `${lossPct}% loss recorded accurately in the stock book.`,
        pcm: `${lossPct}% loss confirm! Ledger clear.`,
      },
      wrongReaction: {
        en: `Divide the ₦${loss} loss by the original cost ₦${cp}.`,
        pcm: `Divide ₦${loss} loss by cost price ₦${cp}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Bought", pcm: "Cost" }, value: `₦${cp}`, accent: "adire" },
          { label: { en: "Cleared", pcm: "Sold" }, value: `₦${sp}`, accent: "laterite" },
        ],
      },
      interaction: { kind: "keypad", answer: String(lossPct), unit: "%" },
      displayAnswer: `${lossPct}%`,
    };
  };

  const makeJssDirectVar = (): GeneratedProblem => {
    const k = rng.pick([400, 500, 600, 750] as const);
    const m1 = rng.pick([2, 3, 4] as const);
    const m2 = rng.pick([5, 6, 7, 8] as const);
    const c1 = k * m1;
    const c2 = k * m2;
    return {
      instanceId: nextId("mk-dvar"),
      worldId,
      hostId,
      band,
      topicId: "mk-direct-var",
      nerdcTag: "NERDC JSS Direct Variation",
      topicLabel: { en: "Direct variation C = kM", pcm: "Direct variation price" },
      prompt: {
        en: `Cost C varies directly with mass M. When M = ${m1} kg, C = ₦${c1}. Find C when M = ${m2} kg.`,
        pcm: `Price C follow mass M directly. For M = ${m1} kg, C = ₦${c1}. Find C for ${m2} kg.`,
      },
      hint: {
        en: `Find constant k = C / M first, then compute C = k × ${m2}.`,
        pcm: `Find k = ${c1} / ${m1} first, then times ${m2}.`,
      },
      workingSteps: {
        en: [
          `C = kM -> k = ${c1} / ${m1} = ₦${k} per kg.`,
          `For M = ${m2} kg: C = ${k} × ${m2} = ₦${c2}.`,
        ],
        pcm: [
          `k = ${c1} / ${m1} = ₦${k}.`,
          `For ${m2} kg: C = ${k} × ${m2} = ₦${c2}.`,
        ],
      },
      rightReaction: {
        en: `₦${c2} with constant k = ₦${k}/kg. Direct variation mastered.`,
        pcm: `₦${c2} sharp! Direct variation k = ₦${k} confirm.`,
      },
      wrongReaction: {
        en: `Divide ₦${c1} by ${m1} to get constant k, then multiply by ${m2}.`,
        pcm: `Find k = ${c1} ÷ ${m1} first, then multiply by ${m2}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: `${m1} kg`, pcm: `${m1} kg` }, value: `₦${c1}`, accent: "leaf" },
          { label: { en: `${m2} kg`, pcm: `${m2} kg` }, value: "?", accent: "danfo" },
        ],
      },
      interaction: { kind: "keypad", answer: String(c2), unit: "₦" },
      displayAnswer: `₦${c2}`,
    };
  };

  const makeSssCompound = (): GeneratedProblem => {
    const isDepreciation = rng.int(0, 1) === 1;
    const principal = rng.pick([1000, 2000, 5000] as const);
    const rate = rng.pick([10, 20] as const);
    const factor = isDepreciation ? 1 - rate / 100 : 1 + rate / 100;
    const yr1 = Math.round(principal * factor);
    const yr2 = Math.round(yr1 * factor);
    const simpleWrong = isDepreciation
      ? Math.round(principal * (1 - (2 * rate) / 100))
      : Math.round(principal * (1 + (2 * rate) / 100));
    const { options: opts, correctId } = buildChoices(
      rng,
      { en: `₦${yr2}`, pcm: `₦${yr2}` },
      [
        { en: `₦${simpleWrong}`, pcm: `₦${simpleWrong}` },
        { en: `₦${yr1}`, pcm: `₦${yr1}` },
        { en: `₦${yr2 + 100}`, pcm: `₦${yr2 + 100}` },
        { en: `₦${yr2 + 200}`, pcm: `₦${yr2 + 200}` },
        { en: `₦${yr2 + 400}`, pcm: `₦${yr2 + 400}` },
      ],
    );
    return {
      instanceId: nextId("mk-comp"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "mk-compound-pct",
      nerdcTag: isDepreciation
        ? "NERDC SSS Compound Depreciation"
        : "NERDC SSS Compound Growth",
      topicLabel: { en: "2-year compound stock", pcm: "Compound profit 2yr" },
      prompt: isDepreciation
        ? {
            en: `A ₦${principal} generator depreciates ${rate}% per year for 2 years. What is its value after 2 years?`,
            pcm: `₦${principal} generator value drop ${rate}% every year for 2 years. Wetin be the value after 2 years?`,
          }
        : {
            en: `₦${principal} stock grows ${rate}% per year compounded for 2 years. What is the final value?`,
            pcm: `₦${principal} goods grow ${rate}% compound every year for 2 years. Wetin be the final value?`,
          },
      hint: isDepreciation
        ? {
            en: `Multiply by (1 − ${rate}/100) = ${factor} twice, once per year.`,
            pcm: `Take ${rate}% off Year 1 value first, then ${rate}% off new value.`,
          }
        : {
            en: `Add ${rate}% after Year 1, then take ${rate}% of the new Year 1 total.`,
            pcm: `Year 2 interest work on top of Year 1 total.`,
          },
      workingSteps: {
        en: [
          `End of Year 1 = ₦${principal} × ${factor} = ₦${yr1}.`,
          `End of Year 2 = ₦${yr1} × ${factor} = ₦${yr2}.`,
        ],
        pcm: [
          `Year 1 total = ₦${principal} × ${factor} = ₦${yr1}.`,
          `Year 2 total = ₦${yr1} × ${factor} = ₦${yr2}.`,
        ],
      },
      rightReaction: isDepreciation
        ? {
            en: `₦${yr2} depreciated value (above linear drop ₦${simpleWrong}).`,
            pcm: `₦${yr2} sharp! Year 2 drop dey on top Year 1 price.`,
          }
        : {
            en: `₦${yr2} beats simple interest (₦${simpleWrong}). Compound growth works.`,
            pcm: `₦${yr2} sharp! Compound pass simple interest.`,
          },
      wrongReaction: {
        en: `Remember Year 2 applies ${rate}% to Year 1's ₦${yr1}, not ₦${principal}.`,
        pcm: `Year 2 use ${rate}% on top ₦${yr1}, no just ₦${principal}.`,
      },
      interaction: { kind: "choice", options: opts, correctId },
      displayAnswer: `₦${yr2}`,
    };
  };

  const makeSssVat = (): GeneratedProblem => {
    const base = rng.pick([400, 800, 1200, 2000] as const);
    const vat = Math.round(base * 0.075);
    const total = base + vat;
    const isReverse = rng.int(0, 1) === 1;
    if (isReverse) {
      return {
        instanceId: nextId("mk-vatr"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "mk-vat-reverse",
        nerdcTag: "NERDC SSS Commercial Arithmetic — Reverse VAT",
        topicLabel: { en: "7.5% Nigerian VAT", pcm: "7.5% VAT receipt" },
        prompt: {
          en: `Invoice total is ₦${total}, which includes Nigeria's 7.5% VAT. Find price before VAT.`,
          pcm: `Receipt total na ₦${total} with 7.5% VAT inside. Find price before VAT.`,
        },
        hint: {
          en: `₦${total} equals 107.5% = (43/40) × base. Multiply ₦${total} × 40 ÷ 43.`,
          pcm: `₦${total} na 43/40 of base. Do (₦${total} ÷ 43) × 40.`,
        },
        workingSteps: {
          en: [
            `107.5% = 43/40, so (43/40) × Base = ₦${total}.`,
            `Base = (₦${total} ÷ 43) × 40 = ₦${base}.`,
          ],
          pcm: [
            `107.5% = 43/40 of Base = ₦${total}.`,
            `Base = (₦${total} ÷ 43) × 40 = ₦${base}.`,
          ],
        },
        rightReaction: {
          en: `₦${base} pre-tax verified. Zero VAT confusion.`,
          pcm: `₦${base} before VAT confirm! Ledger clean.`,
        },
        wrongReaction: {
          en: `Do not take 7.5% of ₦${total}; divide ₦${total} by 1.075.`,
          pcm: `No find 7.5% of ₦${total}; divide ₦${total} by 1.075.`,
        },
        interaction: { kind: "keypad", answer: String(base), unit: "₦" },
        displayAnswer: `₦${base}`,
      };
    }
    return {
      instanceId: nextId("mk-vat"),
      worldId,
      hostId,
      band,
      track: "core",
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
        pcm: `₦${total} receipt clean! Ready for WAEC commercial maths.`,
      },
      wrongReaction: {
        en: `Calculate 0.075 × ₦${base} and add it to ₦${base}.`,
        pcm: `Find 7.5% of ₦${base} first, then add join ₦${base}.`,
      },
      interaction: { kind: "keypad", answer: String(total), unit: "₦" },
      displayAnswer: `₦${total}`,
    };
  };

  const makeSssCommission = (): GeneratedProblem => {
    const rate = rng.pick([5, 8, 10, 12] as const);
    const sales = rng.pick([20000, 25000, 40000, 50000] as const);
    const basePay = rng.pick([2000, 3000, 5000] as const);
    const comm = (sales * rate) / 100;
    const total = basePay + comm;
    return {
      instanceId: nextId("mk-comm"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "mk-commission-pct",
      nerdcTag: "NERDC SSS Commission & Earnings",
      topicLabel: { en: "Sales commission", pcm: "Agent commission pay" },
      prompt: {
        en: `An agent earns ₦${basePay} base pay plus ${rate}% commission on ₦${sales} sales. What is the agent's total pay?`,
        pcm: `Agent collect ₦${basePay} base plus ${rate}% commission on ₦${sales} sales. Wetin be the total pay?`,
      },
      hint: {
        en: `Find ${rate}% of ₦${sales} first, then add ₦${basePay}.`,
        pcm: `Calculate ${rate}% of ₦${sales} first, add join ₦${basePay}.`,
      },
      workingSteps: {
        en: [
          `Commission = (${rate}/100) × ₦${sales} = ₦${comm}.`,
          `Total pay = ₦${basePay} + ₦${comm} = ₦${total}.`,
        ],
        pcm: [
          `Commission = ${rate}% × ₦${sales} = ₦${comm}.`,
          `Total pay = ₦${basePay} + ₦${comm} = ₦${total}.`,
        ],
      },
      rightReaction: {
        en: `₦${total} settled on the dot.`,
        pcm: `₦${total} confirm! Agent account balanced.`,
      },
      wrongReaction: {
        en: `Compute (${rate} × ${sales}) / 100, then add base pay ₦${basePay}.`,
        pcm: `Find ${rate}% of ₦${sales} then add ₦${basePay}.`,
      },
      diagram: {
        kind: "market-crate",
        items: [
          { label: { en: "Sales", pcm: "Sales" }, value: `₦${sales}`, accent: "adire" },
          { label: { en: "Rate + Base", pcm: "Rate + Base" }, value: `${rate}% + ₦${basePay}`, accent: "danfo" },
        ],
      },
      interaction: { kind: "keypad", answer: String(total), unit: "₦" },
      displayAnswer: `₦${total}`,
    };
  };

  const makeSssIndicesLog = (): GeneratedProblem => {
    const mode = rng.int(0, 3);

    if (mode === 0) {
      const cases = [
        {
          expr: "8^(2/3)",
          ans: "4",
          frac: false,
          s1: "Rewrite 8 as 2³: (2³)^(2/3) = 2².",
          s2: "Evaluate 2² = 4.",
          s1Pcm: "Change 8 to 2³: (2³)^(2/3) = 2².",
          s2Pcm: "2² = 4.",
        },
        {
          expr: "16^(3/4)",
          ans: "8",
          frac: false,
          s1: "Rewrite 16 as 2⁴: (2⁴)^(3/4) = 2³.",
          s2: "Evaluate 2³ = 8.",
          s1Pcm: "Change 16 to 2⁴: (2⁴)^(3/4) = 2³.",
          s2Pcm: "2³ = 8.",
        },
        {
          expr: "27^(2/3)",
          ans: "9",
          frac: false,
          s1: "Rewrite 27 as 3³: (3³)^(2/3) = 3².",
          s2: "Evaluate 3² = 9.",
          s1Pcm: "Change 27 to 3³: (3³)^(2/3) = 3².",
          s2Pcm: "3² = 9.",
        },
        {
          expr: "8^(−2/3)",
          ans: "1/4",
          frac: true,
          s1: "Negative index flips: 8^(−2/3) = 1 / 8^(2/3).",
          s2: "Since (∛8)² = 2² = 4, answer = 1/4.",
          s1Pcm: "Minus power flip am: 1 / 8^(2/3).",
          s2Pcm: "Cube root na 2, square am give 4 -> 1/4.",
        },
        {
          expr: "27^(−2/3)",
          ans: "1/9",
          frac: true,
          s1: "Negative index flips: 27^(−2/3) = 1 / (3³)^(2/3).",
          s2: "Equals 1 / 3² = 1/9.",
          s1Pcm: "Minus power flip am: 1 / 27^(2/3).",
          s2Pcm: "Cube root na 3, 3² na 9 -> 1/9.",
        },
        {
          expr: "(9/16)^(−1/2)",
          ans: "4/3",
          frac: true,
          s1: "Negative power inverts fraction: (16/9)^(1/2).",
          s2: "Take square root: √16 / √9 = 4/3.",
          s1Pcm: "Minus power turn fraction upside down: (16/9)^(1/2).",
          s2Pcm: "√16 / √9 = 4/3.",
        },
      ] as const;
      const c = rng.pick(cases);
      return {
        instanceId: nextId("mk-log"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mk-indices-log",
        nerdcTag: "NERDC Further Maths — Laws of Indices",
        topicLabel: { en: "Indices & logarithms", pcm: "Further: Indices & Logs" },
        prompt: {
          en: `Evaluate ${c.expr} without a calculator.`,
          pcm: `Find exact value of ${c.expr} without calculator.`,
        },
        hint: {
          en: `Use a^(m/n) = (ⁿ√a)^m, and a^(−k) = 1 / a^k.`,
          pcm: `Use law a^(m/n) = (ⁿ√a)^m; minus power go turn fraction.`,
        },
        workingSteps: {
          en: [c.s1, c.s2],
          pcm: [c.s1Pcm, c.s2Pcm],
        },
        rightReaction: {
          en: `Exact value ${c.ans}! Clean fractional index work.`,
          pcm: `${c.ans} sharp! Index law confirm.`,
        },
        wrongReaction: {
          en: `Take the denominator root first, apply numerator power, then flip if negative.`,
          pcm: `Do bottom root first, then top power, flip am if minus dey.`,
        },
        interaction: c.frac
          ? { kind: "keypad", answer: c.ans, allowFraction: true }
          : { kind: "keypad", answer: c.ans },
        displayAnswer: c.ans,
      };
    }

    if (mode === 1) {
      const cases = [
        {
          expr: "log₂(4) + log₂(8)",
          ans: 5,
          s1: "Combine sum: log₂(4 × 8) = log₂(32).",
          s2: "Since 2⁵ = 32, value = 5.",
          s1Pcm: "Join plus to times: log₂(4 × 8) = log₂(32).",
          s2Pcm: "2⁵ = 32, so answer na 5.",
        },
        {
          expr: "log₃(54) − log₃(2)",
          ans: 3,
          s1: "Combine difference: log₃(54 / 2) = log₃(27).",
          s2: "Since 3³ = 27, value = 3.",
          s1Pcm: "Minus turn divide: log₃(54 / 2) = log₃(27).",
          s2Pcm: "3³ = 27, so answer na 3.",
        },
        {
          expr: "log₅(25) + log₅(5)",
          ans: 3,
          s1: "Combine sum: log₅(25 × 5) = log₅(125).",
          s2: "Since 5³ = 125, value = 3.",
          s1Pcm: "Plus turn times: log₅(25 × 5) = log₅(125).",
          s2Pcm: "5³ = 125, so answer na 3.",
        },
        {
          expr: "2log₂(6) − log₂(9)",
          ans: 2,
          s1: "Move power up: log₂(6²) − log₂(9) = log₂(36 / 9).",
          s2: "log₂(4) = log₂(2²) = 2.",
          s1Pcm: "Put 2 as power: log₂(36 / 9) = log₂(4).",
          s2Pcm: "2² = 4, so answer na 2.",
        },
        {
          expr: "log₁₀(25) + log₁₀(4)",
          ans: 2,
          s1: "Combine sum: log₁₀(25 × 4) = log₁₀(100).",
          s2: "Since 10² = 100, value = 2.",
          s1Pcm: "Plus turn times: log₁₀(25 × 4) = log₁₀(100).",
          s2Pcm: "10² = 100, so answer na 2.",
        },
        {
          expr: "½log₂(16) + log₂(4)",
          ans: 4,
          s1: "Combine powers: log₂(√16) + log₂(4) = log₂(4 × 4).",
          s2: "log₂(16) = log₂(2⁴) = 4.",
          s1Pcm: "½ power na root: log₂(4) + log₂(4) = log₂(16).",
          s2Pcm: "2⁴ = 16, so answer na 4.",
        },
      ] as const;
      const c = rng.pick(cases);
      return {
        instanceId: nextId("mk-log"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mk-indices-log",
        nerdcTag: "NERDC Further Maths — Laws of Logarithms",
        topicLabel: { en: "Indices & logarithms", pcm: "Further: Indices & Logs" },
        prompt: {
          en: `Evaluate ${c.expr} without a calculator.`,
          pcm: `Find exact value of ${c.expr} without calculator.`,
        },
        hint: {
          en: `Use n·log(A) = log(Aⁿ), log(A)+log(B) = log(AB), and log(A)−log(B) = log(A/B).`,
          pcm: `Move coefficient up as power, then plus turn times, minus turn divide.`,
        },
        workingSteps: {
          en: [c.s1, c.s2],
          pcm: [c.s1Pcm, c.s2Pcm],
        },
        rightReaction: {
          en: `Exact value ${c.ans}! Logarithm laws mastered.`,
          pcm: `${c.ans} sharp! Log law confirm.`,
        },
        wrongReaction: {
          en: `Do not add numbers outside logs; apply product and quotient log laws.`,
          pcm: `Use log plus/minus rules join inside first.`,
        },
        interaction: { kind: "keypad", answer: String(c.ans) },
        displayAnswer: String(c.ans),
      };
    }

    if (mode === 2) {
      // Indicial equations (WAEC Paper 1 style)
      const cases = [
        {
          eq: "2^(2x − 1) = 32",
          ans: "3",
          frac: false,
          s1: "Express 32 as 2⁵, so 2^(2x − 1) = 2⁵.",
          s2: "Equate powers: 2x − 1 = 5 => x = 3.",
          s1Pcm: "Write 32 as 2⁵: 2^(2x − 1) = 2⁵.",
          s2Pcm: "Match powers: 2x − 1 = 5 => x = 3.",
        },
        {
          eq: "4^(2x − 1) = 8^(x + 1)",
          ans: "5",
          frac: false,
          s1: "Rewrite both sides base 2: 2^(4x − 2) = 2^(3x + 3).",
          s2: "Equate powers: 4x − 2 = 3x + 3 => x = 5.",
          s1Pcm: "Change both to base 2: 2^(4x − 2) = 2^(3x + 3).",
          s2Pcm: "4x − 2 = 3x + 3 => x = 5.",
        },
        {
          eq: "9^(x − 1) = 27",
          ans: "5/2",
          frac: true,
          s1: "Rewrite base 3: 3^(2x − 2) = 3³.",
          s2: "Equate powers: 2x − 2 = 3 => 2x = 5 => x = 5/2.",
          s1Pcm: "Use base 3: 3^(2x − 2) = 3³.",
          s2Pcm: "2x − 2 = 3 => x = 5/2.",
        },
        {
          eq: "8^x = 32",
          ans: "5/3",
          frac: true,
          s1: "Rewrite base 2: 2^(3x) = 2⁵.",
          s2: "Equate powers: 3x = 5 => x = 5/3.",
          s1Pcm: "Use base 2: 2^(3x) = 2⁵.",
          s2Pcm: "3x = 5 => x = 5/3.",
        },
        {
          eq: "5^(2x − 3) = 125",
          ans: "3",
          frac: false,
          s1: "Express 125 as 5³, so 5^(2x − 3) = 5³.",
          s2: "2x − 3 = 3 => 2x = 6 => x = 3.",
          s1Pcm: "125 na 5³, so 5^(2x − 3) = 5³.",
          s2Pcm: "2x − 3 = 3 => x = 3.",
        },
      ] as const;
      const c = rng.pick(cases);
      return {
        instanceId: nextId("mk-logeq"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mk-indices-log",
        nerdcTag: "NERDC Further Maths — Indicial Equations",
        topicLabel: { en: "Indices & logarithms", pcm: "Further: Indices & Logs" },
        prompt: {
          en: `Solve the indicial equation ${c.eq} for x.`,
          pcm: `Find x if ${c.eq}.`,
        },
        hint: {
          en: `Rewrite both sides using the same prime base, then equate exponents.`,
          pcm: `Change both sides to same small base, then match the powers.`,
        },
        workingSteps: {
          en: [c.s1, c.s2],
          pcm: [c.s1Pcm, c.s2Pcm],
        },
        rightReaction: {
          en: `x = ${c.ans} exact! Clean indicial equation solving.`,
          pcm: `x = ${c.ans} sharp! Base-matching neat.`,
        },
        wrongReaction: {
          en: `Multiply every term inside the exponent when converting (aᵐ)ᵖ = a^(mp).`,
          pcm: `Multiply full exponent when you change base, e.g. 4 = 2².`,
        },
        interaction: c.frac
          ? { kind: "keypad", answer: c.ans, allowFraction: true }
          : { kind: "keypad", answer: c.ans },
        displayAnswer: c.ans,
      };
    }

    // Logarithmic equations with quadratic root domain check
    const logCases = [
      {
        eq: "log₂(x) + log₂(x − 2) = 3",
        domain: "x > 2",
        ans: 4,
        s1: "log₂(x(x − 2)) = 3 => x² − 2x = 2³ = 8.",
        s2: "x² − 2x − 8 = 0 => (x − 4)(x + 2) = 0. Since x > 2, x = 4.",
        s1Pcm: "Join logs: x(x − 2) = 2³ = 8.",
        s2Pcm: "(x − 4)(x + 2) = 0, pick positive x > 2 -> x = 4.",
      },
      {
        eq: "log₃(x) + log₃(x − 6) = 3",
        domain: "x > 6",
        ans: 9,
        s1: "log₃(x(x − 6)) = 3 => x² − 6x = 3³ = 27.",
        s2: "x² − 6x − 27 = 0 => (x − 9)(x + 3) = 0. Since x > 6, x = 9.",
        s1Pcm: "Join logs: x(x − 6) = 3³ = 27.",
        s2Pcm: "(x − 9)(x + 3) = 0, pick x > 6 -> x = 9.",
      },
      {
        eq: "log₂(x + 2) + log₂(x − 2) = 5",
        domain: "x > 2",
        ans: 6,
        s1: "log₂((x + 2)(x − 2)) = 5 => x² − 4 = 2⁵ = 32.",
        s2: "x² = 36 => x = 6 (reject −6 since x > 2).",
        s1Pcm: "Join logs: x² − 4 = 2⁵ = 32.",
        s2Pcm: "x² = 36, pick positive x > 2 -> x = 6.",
      },
      {
        eq: "log₁₀(x) + log₁₀(x + 3) = 1",
        domain: "x > 0",
        ans: 2,
        s1: "log₁₀(x(x + 3)) = 1 => x² + 3x = 10.",
        s2: "x² + 3x − 10 = 0 => (x + 5)(x − 2) = 0. Since x > 0, x = 2.",
        s1Pcm: "Join logs: x(x + 3) = 10¹ = 10.",
        s2Pcm: "(x + 5)(x − 2) = 0, pick positive x -> x = 2.",
      },
    ] as const;
    const lc = rng.pick(logCases);
    return {
      instanceId: nextId("mk-logd"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "mk-indices-log",
      nerdcTag: "NERDC Further Maths — Logarithmic Equations",
      topicLabel: { en: "Indices & logarithms", pcm: "Further: Indices & Logs" },
      prompt: {
        en: `Solve ${lc.eq} for real ${lc.domain}.`,
        pcm: `Find x wey ${lc.domain} satisfy ${lc.eq}.`,
      },
      hint: {
        en: `Combine logs into one product, rewrite log_b(M) = k as M = b^k, check domain.`,
        pcm: `Join log inside times, change log_b(M) = k go M = b^k, check ${lc.domain}.`,
      },
      workingSteps: {
        en: [lc.s1, lc.s2],
        pcm: [lc.s1Pcm, lc.s2Pcm],
      },
      rightReaction: {
        en: `x = ${lc.ans} satisfies both logs cleanly!`,
        pcm: `x = ${lc.ans} valid inside log domain!`,
      },
      wrongReaction: {
        en: `Logs require positive arguments: convert b^k accurately and reject negative roots.`,
        pcm: `Remember log no take zero or minus number; solve quadratic well.`,
      },
      interaction: { kind: "keypad", answer: String(lc.ans) },
      displayAnswer: String(lc.ans),
    };
  };

  const makeSssSurds = (): GeneratedProblem => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const a = rng.pick([3, 4, 5, 6] as const);
      const b = rng.pick([2, 3, 5, 7] as const);
      const ans = a * a - b;
      return {
        instanceId: nextId("mk-surd"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mk-surds-rational",
        nerdcTag: "NERDC Further Maths — Conjugate Surds",
        topicLabel: { en: "Surds & conjugates", pcm: "Further: Surds" },
        prompt: {
          en: `Expand and simplify the conjugate pair (${a} + √${b})(${a} − √${b}).`,
          pcm: `Expand and simplify (${a} + √${b})(${a} − √${b}).`,
        },
        hint: {
          en: `Use difference of squares: (a + √b)(a − √b) = a² − b.`,
          pcm: `Use (a + √b)(a − √b) = a² − b.`,
        },
        workingSteps: {
          en: [
            `Cross terms +${a}√${b} and −${a}√${b} cancel out.`,
            `${a}² − (√${b})² = ${a * a} − ${b} = ${ans}.`,
          ],
          pcm: [
            `Middle surd cancel out.`,
            `${a}² − ${b} = ${a * a} − ${b} = ${ans}.`,
          ],
        },
        rightReaction: {
          en: `${ans} — pure rational integer from conjugate surds!`,
          pcm: `${ans} clean! Surd turn whole number.`,
        },
        wrongReaction: {
          en: `Compute ${a}² minus ${b} (since (√${b})² = ${b}).`,
          pcm: `Do ${a}² minus ${b}, because (√${b})² na ${b}.`,
        },
        interaction: { kind: "keypad", answer: String(ans) },
        displayAnswer: String(ans),
      };
    }

    if (mode === 1) {
      const cases = [
        {
          q: "√12 + √27",
          ans: "5√3",
          w: ["√39", "6√3", "3√5"],
          s1: "√12 = 2√3 and √27 = 3√3.",
          s2: "2√3 + 3√3 = 5√3.",
        },
        {
          q: "√8 + √18",
          ans: "5√2",
          w: ["√26", "6√2", "4√2"],
          s1: "√8 = 2√2 and √18 = 3√2.",
          s2: "2√2 + 3√2 = 5√2.",
        },
        {
          q: "√50 − √18",
          ans: "2√2",
          w: ["√32", "8√2", "3√2"],
          s1: "√50 = 5√2 and √18 = 3√2.",
          s2: "5√2 − 3√2 = 2√2.",
        },
        {
          q: "6 / √3",
          ans: "2√3",
          w: ["3√3", "6√3", "2√6"],
          s1: "Multiply top and bottom by √3: (6√3) / 3.",
          s2: "6 / 3 = 2 -> 2√3.",
        },
        {
          q: "10 / √5",
          ans: "2√5",
          w: ["5√5", "10√5", "2√10"],
          s1: "Multiply top and bottom by √5: (10√5) / 5.",
          s2: "10 / 5 = 2 -> 2√5.",
        },
      ] as const;
      const c = rng.pick(cases);
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: c.ans, pcm: c.ans },
        c.w.map((v) => ({ en: v, pcm: v })),
      );
      return {
        instanceId: nextId("mk-surdc"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mk-surds-rational",
        nerdcTag: "NERDC Further Maths — Surd Simplification",
        topicLabel: { en: "Surds & conjugates", pcm: "Further: Surds" },
        prompt: {
          en: `Simplify ${c.q} in basic surd form.`,
          pcm: `Simplify ${c.q} in simple surd form.`,
        },
        hint: {
          en: `Pull out square factors or multiply top and bottom by the denominator surd.`,
          pcm: `Break square factor inside root or rationalise bottom surd.`,
        },
        workingSteps: {
          en: [c.s1, c.s2],
          pcm: [c.s1, c.s2],
        },
        rightReaction: {
          en: `${c.ans} simplified cleanly!`,
          pcm: `${c.ans} sharp! Surd work confirm.`,
        },
        wrongReaction: {
          en: `Never add numbers inside separate square roots; simplify each root first.`,
          pcm: `No just add numbers inside root; simplify each one first.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: c.ans,
      };
    }

    if (mode === 2) {
      // Binomial surd denominator rationalisation (WAEC Paper 1)
      const binCases = [
        {
          q: "4 / (√5 − 1)",
          ans: "√5 + 1",
          w: ["√5 − 1", "4√5 + 1", "√5 + 4"],
          s1: "Multiply top and bottom by conjugate (√5 + 1); bottom = 5 − 1 = 4.",
          s2: "Cancel 4: 4(√5 + 1) / 4 = √5 + 1.",
          s1Pcm: "Times top and bottom by (√5 + 1); bottom = 5 − 1 = 4.",
          s2Pcm: "4 cancel 4 -> √5 + 1.",
        },
        {
          q: "6 / (2 − √2)",
          ans: "6 + 3√2",
          w: ["6 − 3√2", "3 + 3√2", "2 + √2"],
          s1: "Multiply by (2 + √2): 6(2 + √2) / (4 − 2) = 6(2 + √2) / 2.",
          s2: "Simplify: 3(2 + √2) = 6 + 3√2.",
          s1Pcm: "Times top and bottom by (2 + √2); bottom = 4 − 2 = 2.",
          s2Pcm: "3(2 + √2) = 6 + 3√2.",
        },
        {
          q: "10 / (√7 + √2)",
          ans: "2√7 − 2√2",
          w: ["2√7 + 2√2", "5√7 − 5√2", "√7 − √2"],
          s1: "Multiply by (√7 − √2); bottom = 7 − 2 = 5.",
          s2: "10(√7 − √2) / 5 = 2√7 − 2√2.",
          s1Pcm: "Times top and bottom by (√7 − √2); bottom = 7 − 2 = 5.",
          s2Pcm: "10 / 5 = 2 -> 2√7 − 2√2.",
        },
        {
          q: "(2 + √3) / (2 − √3)",
          ans: "7 + 4√3",
          w: ["7 − 4√3", "7 + 2√3", "1 + 4√3"],
          s1: "Multiply by (2 + √3): top = (2 + √3)² = 4 + 4√3 + 3 = 7 + 4√3.",
          s2: "Bottom = 2² − (√3)² = 4 − 3 = 1 -> 7 + 4√3.",
          s1Pcm: "Top = (2 + √3)² = 7 + 4√3; bottom = 4 − 3 = 1.",
          s2Pcm: "Answer na 7 + 4√3.",
        },
      ] as const;
      const c = rng.pick(binCases);
      const { options: opts, correctId } = buildChoices(
        rng,
        { en: c.ans, pcm: c.ans },
        c.w.map((v) => ({ en: v, pcm: v })),
      );
      return {
        instanceId: nextId("mk-surdb"),
        worldId,
        hostId,
        band,
        track: "further",
        topicId: "mk-surds-rational",
        nerdcTag: "NERDC Further Maths — Binomial Surd Rationalisation",
        topicLabel: { en: "Surds & conjugates", pcm: "Further: Surds" },
        prompt: {
          en: `Rationalise the denominator and simplify ${c.q}.`,
          pcm: `Clear surd under fraction and simplify ${c.q}.`,
        },
        hint: {
          en: `Multiply numerator and denominator by the conjugate of the denominator.`,
          pcm: `Times top and bottom by conjugate (flip sign between bottom terms).`,
        },
        workingSteps: {
          en: [c.s1, c.s2],
          pcm: [c.s1Pcm, c.s2Pcm],
        },
        rightReaction: {
          en: `${c.ans} exact! Clean conjugate rationalisation.`,
          pcm: `${c.ans} sharp! Surd denominator cleared.`,
        },
        wrongReaction: {
          en: `Expand top carefully (a + √b)² = a² + 2a√b + b; do not forget the middle term.`,
          pcm: `Remember (a + √b)² get middle 2a√b term; check bottom difference of squares.`,
        },
        interaction: { kind: "choice", options: opts, correctId },
        displayAnswer: c.ans,
      };
    }

    // Unknown coefficients p + q from rationalised surd fraction
    const unkCases = [
      {
        lhs: "(2 + √3) / (2 − √3)",
        k: 3,
        p: 7,
        q: 4,
        ans: 11,
        s1: "Multiply by (2 + √3): (2 + √3)² / (4 − 3) = 7 + 4√3.",
        s1Pcm: "Multiply by (2 + √3): give 7 + 4√3.",
      },
      {
        lhs: "(3 + 2√2) / (3 − 2√2)",
        k: 2,
        p: 17,
        q: 12,
        ans: 29,
        s1: "Multiply by (3 + 2√2): (9 + 12√2 + 8) / (9 − 8) = 17 + 12√2.",
        s1Pcm: "Multiply by (3 + 2√2): give 17 + 12√2.",
      },
      {
        lhs: "(√5 + 2) / (√5 − 2)",
        k: 5,
        p: 9,
        q: 4,
        ans: 13,
        s1: "Multiply by (√5 + 2): (5 + 4√5 + 4) / (5 − 4) = 9 + 4√5.",
        s1Pcm: "Multiply by (√5 + 2): give 9 + 4√5.",
      },
      {
        lhs: "(4 + 2√2) / (2 − √2)",
        k: 2,
        p: 6,
        q: 4,
        ans: 10,
        s1: "Factor 2 on top, multiply by (2 + √2): 2(2 + √2)² / (4 − 2) = 6 + 4√2.",
        s1Pcm: "Times by (2 + √2): 2(6 + 4√2) / 2 = 6 + 4√2.",
      },
    ] as const;
    const uc = rng.pick(unkCases);
    return {
      instanceId: nextId("mk-surdu"),
      worldId,
      hostId,
      band,
      track: "further",
      topicId: "mk-surds-rational",
      nerdcTag: "NERDC Further Maths — Surd Coefficients",
      topicLabel: { en: "Surds & conjugates", pcm: "Further: Surds" },
      prompt: {
        en: `If ${uc.lhs} = p + q√${uc.k} for rational p, q, find p + q.`,
        pcm: `If ${uc.lhs} = p + q√${uc.k}, find p + q.`,
      },
      hint: {
        en: `Rationalise the left side with the denominator's conjugate, then match p and q.`,
        pcm: `Clear bottom surd with conjugate first, then read p and q.`,
      },
      workingSteps: {
        en: [
          uc.s1,
          `Match p = ${uc.p}, q = ${uc.q} => p + q = ${uc.p} + ${uc.q} = ${uc.ans}.`,
        ],
        pcm: [
          uc.s1Pcm,
          `p = ${uc.p}, q = ${uc.q} => p + q = ${uc.ans}.`,
        ],
      },
      rightReaction: {
        en: `p + q = ${uc.ans} exact! Real Paper 1 surd algebra.`,
        pcm: `p + q = ${uc.ans} confirm! Paper 1 surd sharp.`,
      },
      wrongReaction: {
        en: `Expand top completely after multiplying by the conjugate, then add p and q.`,
        pcm: `Expand top full after conjugate, then add p + q.`,
      },
      interaction: { kind: "keypad", answer: String(uc.ans) },
      displayAnswer: String(uc.ans),
    };
  };

  const makeSssMixtureAvg = (): GeneratedProblem => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const m1 = rng.pick([2, 3] as const);
      const m2 = 5 - m1;
      const p1 = rng.pick([800, 1000, 1200] as const);
      const step = rng.pick([100, 150, 200] as const);
      const p2 = p1 + 5 * step;
      const totalCost = m1 * p1 + m2 * p2;
      const avgPrice = totalCost / 5;
      return {
        instanceId: nextId("mk-mix"),
        worldId,
        hostId,
        band,
        track: "core",
        topicId: "mk-mixture-avg",
        nerdcTag: "WAEC / GMAT / SAT — Mixtures & Weighted Averages",
        topicLabel: { en: "Mixtures & weighted mean", pcm: "Mixture & average price" },
        prompt: {
          en: `Mama blends ${m1} kg of rice at ₦${p1}/kg with ${m2} kg of Ofada rice at ₦${p2}/kg. What is the mixture price per kg?`,
          pcm: `Mama mix ${m1} kg rice at ₦${p1}/kg with ${m2} kg Ofada rice at ₦${p2}/kg. Wetin be price per kg of the mix?`,
        },
        hint: {
          en: `Compute total cost (${m1}×₦${p1} + ${m2}×₦${p2}), then divide by total mass (${m1 + m2} kg).`,
          pcm: `Find full cost (${m1}×₦${p1} + ${m2}×₦${p2}), then divide by ${m1 + m2} kg.`,
        },
        workingSteps: {
          en: [
            `Total value = (${m1} × ₦${p1}) + (${m2} × ₦${p2}) = ₦${totalCost}.`,
            `Weighted price = ₦${totalCost} ÷ 5 kg = ₦${avgPrice}/kg.`,
          ],
          pcm: [
            `Total value = ₦${totalCost} for 5 kg.`,
            `Price per kg = ₦${totalCost} ÷ 5 = ₦${avgPrice}.`,
          ],
        },
        rightReaction: {
          en: `₦${avgPrice}/kg exact! Weighted average accounts for unequal weights.`,
          pcm: `₦${avgPrice}/kg sharp! Weighted mean clean.`,
        },
        wrongReaction: {
          en: `Do not simply average ₦${p1} and ₦${p2}; weight each price by its mass first.`,
          pcm: `No just average two prices; multiply each price by kg first.`,
        },
        diagram: {
          kind: "market-crate",
          items: [
            { label: { en: `${m1} kg Grade A`, pcm: `${m1} kg Grade A` }, value: `₦${p1}/kg`, accent: "danfo" },
            { label: { en: `${m2} kg Ofada`, pcm: `${m2} kg Ofada` }, value: `₦${p2}/kg`, accent: "leaf" },
          ],
        },
        interaction: { kind: "keypad", answer: String(avgPrice), unit: "₦" },
        displayAnswer: `₦${avgPrice}`,
      };
    }

    const cases = [
      { m1: 6, p1: 200, p2: 500, target: 300, ans: 3 },
      { m1: 8, p1: 200, p2: 500, target: 300, ans: 4 },
      { m1: 6, p1: 200, p2: 500, target: 350, ans: 6 },
      { m1: 4, p1: 200, p2: 500, target: 400, ans: 8 },
      { m1: 5, p1: 300, p2: 600, target: 400, ans: 2.5 },
      { m1: 6, p1: 300, p2: 600, target: 400, ans: 3 },
      { m1: 5, p1: 300, p2: 600, target: 450, ans: 5 },
    ] as const;
    const clean = cases.filter((c) => Number.isInteger(c.ans));
    const c = rng.pick(clean);
    return {
      instanceId: nextId("mk-mixx"),
      worldId,
      hostId,
      band,
      track: "core",
      topicId: "mk-mixture-avg",
      nerdcTag: "WAEC / GMAT / SAT — Mixture Ratio Equations",
      topicLabel: { en: "Mixtures & weighted mean", pcm: "Mixture & average price" },
      prompt: {
        en: `How many kg of ₦${c.p2}/kg garri must be mixed with ${c.m1} kg of ₦${c.p1}/kg garri to get a blend worth ₦${c.target}/kg?`,
        pcm: `How many kg of ₦${c.p2}/kg garri Mama go mix with ${c.m1} kg of ₦${c.p1}/kg garri to get ₦${c.target}/kg blend?`,
      },
      hint: {
        en: `Set total cost ${c.p1}(${c.m1}) + ${c.p2}x equal to ${c.target}(${c.m1} + x) and solve for x.`,
        pcm: `Set ${c.p1}×${c.m1} + ${c.p2}x = ${c.target}(${c.m1} + x), solve for x.`,
      },
      workingSteps: {
        en: [
          `${c.p1 * c.m1} + ${c.p2}x = ${c.target * c.m1} + ${c.target}x.`,
          `${c.p2 - c.target}x = ${(c.target - c.p1) * c.m1} => x = ${c.ans} kg.`,
        ],
        pcm: [
          `${c.p2 - c.target}x = ${(c.target - c.p1) * c.m1}.`,
          `x = ${c.ans} kg.`,
        ],
      },
      rightReaction: {
        en: `${c.ans} kg exact! Classic WAEC, SAT & GMAT mixture equation solved.`,
        pcm: `${c.ans} kg sharp! Mixture algebra lock.`,
      },
      wrongReaction: {
        en: `Equate (${c.p2} − ${c.target})x = (${c.target} − ${c.p1}) × ${c.m1} so gains and drops balance.`,
        pcm: `Balance price gap: (${c.p2} − ${c.target})x = (${c.target} − ${c.p1}) × ${c.m1}.`,
      },
      interaction: { kind: "keypad", answer: String(c.ans), unit: "kg" },
      displayAnswer: `${c.ans} kg`,
    };
  };

  const bank: Record<ClassBand, Record<string, () => GeneratedProblem>> = {
    p1_3: {
      "mk-tray-frac": makeP1Fraction,
      "mk-change-notes": makeP1Change,
      "mk-share-equal": makeP1ShareEqual,
      "mk-double-half": makeP1DoubleHalf,
    },
    p4_6: {
      "mk-discount-pct": makeP4Discount,
      "mk-profit-pct": makeP4Profit,
      "mk-frac-add": makeP4FracAdd,
      "mk-bulk-price": makeP4BulkPrice,
    },
    jss: {
      "mk-simple-interest": makeJssInterest,
      "mk-ratio-share": makeJssRatio,
      "mk-loss-pct": makeJssLossPct,
      "mk-direct-var": makeJssDirectVar,
    },
    sss: {
      "mk-compound-pct": makeSssCompound,
      "mk-vat-reverse": makeSssVat,
      "mk-commission-pct": makeSssCommission,
      "mk-mixture-avg": makeSssMixtureAvg,
      "mk-indices-log": makeSssIndicesLog,
      "mk-surds-rational": makeSssSurds,
    },
  };

  const sssTracks: Record<string, MathTrack> = {
    "mk-compound-pct": "core",
    "mk-vat-reverse": "core",
    "mk-commission-pct": "core",
    "mk-mixture-avg": "core",
    "mk-indices-log": "further",
    "mk-surds-rational": "further",
  };

  const builders = bank[band];
  if (requestedTopicId && builders[requestedTopicId]) {
    return [builders[requestedTopicId]!()];
  }

  let entries = Object.entries(builders);
  if (band === "sss") {
    if (options?.secondaryFocus === "core") {
      entries = entries.filter(([id]) => sssTracks[id] === "core");
    } else if (options?.secondaryFocus === "further") {
      entries = entries.filter(([id]) => sssTracks[id] === "further");
    }
  }

  const count = options?.count ?? 5;
  const pool = rng.shuffle(entries.map(([, fn]) => fn));
  return Array.from({ length: count }, (_, idx) => pool[idx % pool.length]!());
}
