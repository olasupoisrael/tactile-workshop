// src/lib/all-stops.data.test.ts
// Bilingual copy length/voice-rule audit and lesson-logic tests for Stops 2-4
// (Market / Mama Ngozi, Football Field / Coach Musa, Exam Hall / Mr. Bello).

import { describe, expect, it } from "vitest";
import { BELLO_LINES, EXAM_PAPER, EXAM_STAGES } from "@/app/exam-hall/exam-hall.data";
import {
  FOOTBALL_DRILLS,
  FOOTBALL_STAGES,
  MUSA_LINES,
} from "@/app/football/football.data";
import { MARKET_STAGES, MARKET_STALL, NGOZI_LINES } from "@/app/market/market.data";
import {
  clampLessonStepperValue,
  countWords,
  evaluateLessonStage,
  type ChoiceLessonStage,
  type LessonStage,
  type StepperLessonStage,
} from "./stop-lesson";

function collectAllStopLines(
  voice: Record<"en" | "pcm", { start: string; right: string; wrong: string; signature: string }>,
  stages: readonly LessonStage[],
): string[] {
  const lines: string[] = [];
  for (const lang of ["en", "pcm"] as const) {
    lines.push(
      voice[lang].start,
      voice[lang].right,
      voice[lang].wrong,
      voice[lang].signature,
    );
    for (const stage of stages) {
      lines.push(
        stage.introLine[lang],
        stage.question[lang],
        stage.idleGuide[lang],
        stage.summaryLine[lang],
      );
      if (stage.kind === "stepper") {
        lines.push(stage.hintLow[lang], stage.hintHigh[lang]);
      } else {
        lines.push(stage.hintWrong[lang]);
      }
    }
  }
  return lines;
}

describe("Market, Football Field, and Exam Hall bilingual Primary 1-3 stops", () => {
  it("preserves exact CAST.md section 5 lines for Mama Ngozi, Coach Musa, and Mr. Bello", () => {
    expect(NGOZI_LINES.pcm.start).toBe("Come, my pikin. Make we count am together.");
    expect(NGOZI_LINES.pcm.right).toBe("Ehen! Your head dey work!");
    expect(NGOZI_LINES.pcm.wrong).toBe("Eh eh! Count am again, slowly.");
    expect(NGOZI_LINES.pcm.signature).toBe(
      "No short-change me, I no short-change you.",
    );

    expect(MUSA_LINES.pcm.start).toBe("Line up! Today we balance the scale.");
    expect(MUSA_LINES.pcm.right).toBe("Goal! You see am?");
    expect(MUSA_LINES.pcm.wrong).toBe("Offside! Check the rule again.");
    expect(MUSA_LINES.pcm.signature).toBe(
      "Wetin you do this side, do am that side too.",
    );

    expect(BELLO_LINES.en.start).toBe("Read the question. Then read it again.");
    expect(BELLO_LINES.en.right).toBe("Correct. Next.");
    expect(BELLO_LINES.en.wrong).toBe("Not yet. Show your working.");
    expect(BELLO_LINES.en.signature).toBe("Time is moving. Read carefully.");
  });

  it("caps every spoken/prompt/hint line in English and Pidgin at <= 12 words across all new stops", () => {
    const allLines = [
      ...collectAllStopLines(NGOZI_LINES, MARKET_STAGES),
      ...collectAllStopLines(MUSA_LINES, FOOTBALL_STAGES),
      ...collectAllStopLines(BELLO_LINES, EXAM_STAGES),
    ];

    for (const line of allLines) {
      expect(countWords(line), `Too long: "${line}"`).toBeGreaterThan(0);
      expect(countWords(line), `Too long: "${line}"`).toBeLessThanOrEqual(12);
      expect(line).not.toMatch(/welcome to/i);
      expect(line).not.toMatch(/great job/i);
    }
  });

  it("evaluates Market (Mama Ngozi) stages accurately in English and Pidgin", () => {
    expect(MARKET_STALL.riceNaira + MARKET_STALL.stewNaira).toBe(
      MARKET_STALL.mealTotalNaira,
    );
    expect(MARKET_STALL.trayWholeBuns / 2).toBe(MARKET_STALL.trayHalfBuns);
    expect(MARKET_STALL.orangesPerBag * MARKET_STALL.bagCount).toBe(
      MARKET_STALL.twoBagsOranges,
    );
    expect(MARKET_STALL.paidNoteNaira - MARKET_STALL.billTotalNaira).toBe(
      MARKET_STALL.changeNaira,
    );

    const [money, fraction, ratio, change] = MARKET_STAGES;
    expect(evaluateLessonStage(money, 300, NGOZI_LINES, "en").status).toBe("wrong");
    expect(evaluateLessonStage(money, 400, NGOZI_LINES, "en")).toMatchObject({
      status: "right",
      hostLine: "Spot on! Your counting is sharp.",
    });
    expect(evaluateLessonStage(fraction, 4, NGOZI_LINES, "pcm")).toMatchObject({
      status: "right",
      hostLine: "Ehen! Your head dey work!",
      pupilPose: "jump",
    });
    expect(evaluateLessonStage(ratio, 12, NGOZI_LINES, "en").status).toBe("right");
    expect(evaluateLessonStage(change, 150, NGOZI_LINES, "pcm").summaryLine).toBe(
      NGOZI_LINES.pcm.signature,
    );
  });

  it("evaluates Football Field (Coach Musa) stages accurately in English and Pidgin", () => {
    expect(
      FOOTBALL_DRILLS.match1Goals +
        FOOTBALL_DRILLS.match2Goals +
        FOOTBALL_DRILLS.match3Goals,
    ).toBe(FOOTBALL_DRILLS.totalGoals);
    expect(FOOTBALL_DRILLS.assignedPlayers + FOOTBALL_DRILLS.missingPlayers).toBe(
      FOOTBALL_DRILLS.fullSidePlayers,
    );

    const [stats, graph, balanceTeam, balanceScale] = FOOTBALL_STAGES;
    expect(evaluateLessonStage(stats, 9, MUSA_LINES, "en").status).toBe("right");
    expect(
      evaluateLessonStage(graph as ChoiceLessonStage, "mon", MUSA_LINES, "pcm"),
    ).toMatchObject({
      status: "wrong",
      hostLine: "Offside! Check the rule again.",
    });
    expect(
      evaluateLessonStage(graph as ChoiceLessonStage, "wed", MUSA_LINES, "pcm").status,
    ).toBe("right");
    expect(evaluateLessonStage(balanceTeam, 6, MUSA_LINES, "en").status).toBe("right");
    expect(evaluateLessonStage(balanceScale, 3, MUSA_LINES, "pcm").summaryLine).toBe(
      MUSA_LINES.pcm.signature,
    );
  });

  it("evaluates Exam Hall (Mr. Bello) stages accurately and clamps steppers cleanly", () => {
    expect(EXAM_PAPER.legAKm + EXAM_PAPER.legBKm).toBe(EXAM_PAPER.totalKm);
    expect(EXAM_PAPER.paidNoteNaira - EXAM_PAPER.twoBooksCostNaira).toBe(
      EXAM_PAPER.changeNaira,
    );
    expect(EXAM_PAPER.boardStart - EXAM_PAPER.boardTaken).toBe(EXAM_PAPER.boardLeft);

    const [place, road, books, diff] = EXAM_STAGES;
    const roadStepper = road as StepperLessonStage;
    expect(clampLessonStepperValue(roadStepper, 100)).toBe(15);
    expect(clampLessonStepperValue(roadStepper, Number.NaN)).toBe(6);

    expect(
      evaluateLessonStage(place as ChoiceLessonStage, "74", BELLO_LINES, "en"),
    ).toMatchObject({
      status: "wrong",
      hostLine: "Not yet. Show your working.",
    });
    expect(
      evaluateLessonStage(place as ChoiceLessonStage, "47", BELLO_LINES, "en").status,
    ).toBe("right");
    expect(evaluateLessonStage(road, 10, BELLO_LINES, "en").status).toBe("right");
    expect(evaluateLessonStage(books, 200, BELLO_LINES, "en").status).toBe("right");
    expect(evaluateLessonStage(diff, 7, BELLO_LINES, "en").summaryLine).toBe(
      BELLO_LINES.en.signature,
    );
  });
});
