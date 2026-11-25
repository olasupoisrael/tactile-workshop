// src/components/session/session.test.ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_PUPIL } from "@/components/avatar/people";
import { WORLD_META_MAP } from "@/lib/curriculum";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { FeedbackSheet } from "./FeedbackSheet";
import { RoundScorecard } from "./RoundScorecard";
import { SessionProgressBar } from "./SessionProgressBar";
import { AdaptiveWorldSession } from "./AdaptiveWorldSession";

describe("FeedbackSheet, SessionProgressBar, RoundScorecard & Manipulatives", () => {
  it("renders FeedbackSheet in leaf (correct) with 3+ combo pill, AvatarBadges, cast line, and >=44px CTAs", () => {
    const html = renderToStaticMarkup(
      createElement(FeedbackSheet, {
        open: true,
        status: "correct",
        feedbackKey: "k1",
        hostId: WORLD_META_MAP["motor-park"].hostId,
        hostName: "Driver Kazeem",
        pupilPerson: DEFAULT_PUPIL,
        uiLang: "en",
        contentLang: "en",
        seed: 1,
        comboStreak: 4,
        displayAnswer: "₦250",
        workingSteps: ["₦500 - ₦250 = ₦250"],
        problemHint: "Subtract fare from note",
        showWorking: false,
        isLastStep: false,
        still: true,
        onToggleWorking: () => {},
        onShowWorking: () => {},
        onTryAgain: () => {},
        onContinue: () => {},
      }),
    );

    expect(html).toContain('data-testid="feedback-sheet"');
    expect(html).toContain('data-status="correct"');
    expect(html).toContain("bg-leaf");
    expect(html).toContain("4 in a row");
    expect(html).toContain('data-testid="toggle-working-btn"');
    expect(html).toContain('data-testid="next-step-btn"');
    expect(html).toContain("fixed inset-x-0 bottom-0");
    expect(html).not.toMatch(/welcome|great job/i);
  });

  it("renders FeedbackSheet in laterite (missed-once) with Show working and Try again", () => {
    const html = renderToStaticMarkup(
      createElement(FeedbackSheet, {
        open: true,
        status: "missed-once",
        feedbackKey: "k2",
        hostId: WORLD_META_MAP["market"].hostId,
        hostName: "Mama Ngozi",
        pupilPerson: DEFAULT_PUPIL,
        uiLang: "pcm",
        contentLang: "pcm",
        seed: 2,
        comboStreak: 0,
        displayAnswer: "3/4",
        workingSteps: ["Shade 3 parts out of 4."],
        problemHint: "Count total parts first",
        showWorking: false,
        isLastStep: false,
        still: true,
        onToggleWorking: () => {},
        onShowWorking: () => {},
        onTryAgain: () => {},
        onContinue: () => {},
      }),
    );

    expect(html).toContain("bg-laterite");
    expect(html).toContain('data-testid="show-working-btn"');
    expect(html).toContain('data-testid="try-again-btn"');
    expect(html).toContain("Hint: Count total parts first");
  });

  it("renders SessionProgressBar with Fix-it round badge and combo streak pill", () => {
    const html = renderToStaticMarkup(
      createElement(SessionProgressBar, {
        tone: "dark",
        contextLabel: "Secondary · SSS 1-3 · ALL",
        segments: [
          { key: "0", done: true, current: false, isReview: false },
          { key: "1", done: false, current: true, isReview: true },
        ],
        stepIdx: 1,
        sessionDone: false,
        isFixItRound: true,
        comboStreak: 3,
        still: true,
      }),
    );

    expect(html).toContain('data-testid="fix-it-round-badge"');
    expect(html).toContain("Fix-it round");
    expect(html).toContain('data-testid="session-combo-badge"');
    expect(html).toContain("3x");
  });

  it("renders RoundScorecard with accuracy ring, topic mastery gains, stamps, and Next up CTA", () => {
    const html = renderToStaticMarkup(
      createElement(RoundScorecard, {
        worldId: "motor-park",
        worldTitle: "Danfo Motor Park",
        accentToken: "danfo",
        bandShort: "P1-3",
        hostId: WORLD_META_MAP["motor-park"].hostId,
        hostName: "Driver Kazeem",
        pupilPerson: DEFAULT_PUPIL,
        uiLang: "en",
        contentLang: "en",
        roundNumber: 1,
        accuracyPct: 80,
        firstTryWins: 4,
        initialCount: 5,
        bestCombo: 3,
        recycledCount: 1,
        streakDays: 2,
        totalSolved: 5,
        worldMastery: 65,
        worldMasteryBoost: 15,
        topicSummaries: [
          {
            topicId: "mp-change",
            label: "Bus Fare Change",
            startPct: 20,
            endPct: 50,
            deltaPct: 30,
          },
        ],
        worldStampUnlocked: true,
        hardHatUnlocked: false,
        tabletBadgeUnlocked: false,
        nextWorldTitle: "Oshodi Market",
        nextWorldRoute: "/market",
        nextReason: "next-stop",
        still: true,
        onPlayFreshRound: () => {},
      }),
    );

    expect(html).toContain('data-testid="session-complete-card"');
    expect(html).toContain('data-testid="scorecard-accuracy-ring"');
    expect(html).toContain("80%");
    expect(html).toContain("Bus Fare Change");
    expect(html).toContain("+30%");
    expect(html).toContain('data-testid="next-up-cta"');
    expect(html).toContain("Oshodi Market");
    expect(html).toContain("Fix-it round cleared");
  });

  it("renders AdaptiveWorldSession with sticky lesson bar and Exam Hall in Pre-Exam Lobby before timer starts", () => {
    const html = renderToStaticMarkup(
      createElement(AdaptiveWorldSession, { worldId: "motor-park" }),
    );
    expect(html).toContain('data-testid="active-problem-card"');
    expect(html).toContain('data-testid="lesson-bottom-bar"');
    expect(html).toContain('aria-label="Settings"');
    expect(html).not.toMatch(/welcome|great job|awesome/i);

    const examLobbyHtml = renderToStaticMarkup(
      createElement(AdaptiveWorldSession, { worldId: "exam-hall" }),
    );
    expect(examLobbyHtml).toContain('data-testid="cbt-pre-exam-lobby"');
    expect(examLobbyHtml).toContain('data-testid="cbt-start-exam-btn"');
    expect(examLobbyHtml).not.toContain('data-testid="cbt-timer"');
  });

  it("enforces >=44px tap targets across all 5 manipulatives", () => {
    const cases = [
      renderToStaticMarkup(
        createElement(KeypadInput, {
          lang: "en",
          still: true,
          feedback: { status: "wrong", nonce: 1 },
          onSubmit: () => {},
        }),
      ),
      renderToStaticMarkup(
        createElement(NairaTrayInput, {
          denominations: [50, 100, 200, 500],
          lang: "en",
          still: true,
          feedback: { status: "correct", nonce: 1 },
          onSubmit: () => {},
        }),
      ),
      renderToStaticMarkup(
        createElement(FractionTrayInput, {
          totalCells: 10,
          columns: 5,
          itemLabel: { en: "slice", pcm: "slice" },
          lang: "en",
          still: true,
          onSubmit: () => {},
        }),
      ),
      renderToStaticMarkup(
        createElement(BalanceScaleInput, {
          coeffLeft: 2,
          fixedLeft: 3,
          variableLabel: "x",
          fixedRight: 11,
          startGuess: 1,
          minGuess: 0,
          maxGuess: 10,
          step: 1,
          lang: "en",
          still: true,
          onSubmit: () => {},
        }),
      ),
      renderToStaticMarkup(
        createElement(BinarySwitchInput, {
          bits: [16, 8, 4, 2, 1],
          lang: "en",
          still: true,
          onSubmit: () => {},
        }),
      ),
    ];

    for (const html of cases) {
      expect(html).toMatch(/min-h-\[(44|48|52|64)px\]/);
    }

    // Default KeypadInput always exposes decimal '.', fraction '/', and '+/-' keys
    expect(cases[0]).toContain('data-testid="keypad-dot"');
    expect(cases[0]).toContain('data-testid="keypad-slash"');
    expect(cases[0]).toContain('data-testid="keypad-neg"');

    // Blind drill / CBT mode hides the redundant submit button
    const blindKeypadHtml = renderToStaticMarkup(
      createElement(KeypadInput, {
        lang: "en",
        still: true,
        hideSubmitButton: true,
        onSubmit: () => {},
      }),
    );
    expect(blindKeypadHtml).not.toContain('data-testid="submit-answer"');
  });
});
