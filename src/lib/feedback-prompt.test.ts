import { describe, expect, it } from "vitest";
import {
  FEEDBACK_PROMPT_GAP_DAYS,
  parseFeedbackPromptState,
  shouldAskForRating,
} from "./feedback-prompt";
import { buildQuestionReportMessage } from "@/components/feedback/ReportQuestionButton";

const NOW = new Date("2026-12-09T10:00:00Z");

describe("feedback prompt rules", () => {
  it("reads bad or missing storage as a fresh start", () => {
    expect(parseFeedbackPromptState(null)).toEqual({ moments: 0, lastAskedAt: null });
    expect(parseFeedbackPromptState("not json")).toEqual({ moments: 0, lastAskedAt: null });
    expect(parseFeedbackPromptState('{"moments":-4}')).toEqual({ moments: 0, lastAskedAt: null });
  });

  it("waits for the third finished moment", () => {
    expect(shouldAskForRating({ moments: 1, lastAskedAt: null }, NOW)).toBe(false);
    expect(shouldAskForRating({ moments: 2, lastAskedAt: null }, NOW)).toBe(false);
    expect(shouldAskForRating({ moments: 3, lastAskedAt: null }, NOW)).toBe(true);
  });

  it("asks at most once every 14 days", () => {
    const day = 86400_000;
    const recent = new Date(NOW.getTime() - (FEEDBACK_PROMPT_GAP_DAYS - 1) * day).toISOString();
    const old = new Date(NOW.getTime() - FEEDBACK_PROMPT_GAP_DAYS * day).toISOString();
    expect(shouldAskForRating({ moments: 20, lastAskedAt: recent }, NOW)).toBe(false);
    expect(shouldAskForRating({ moments: 20, lastAskedAt: old }, NOW)).toBe(true);
  });
});

describe("question report message", () => {
  it("includes reason, topic, question and optional comment", () => {
    const msg = buildQuestionReportMessage({
      reasonLabel: "The answer is wrong",
      topicLabel: "Fractions",
      topicId: "fractions",
      questionText: "  What is\n 1/2 + 1/4? ",
      comment: " option B should be 3/4 ",
    });
    expect(msg).toBe(
      "[Question report] The answer is wrong\nTopic: Fractions (fractions)\nQuestion: What is 1/2 + 1/4?\nComment: option B should be 3/4",
    );
  });

  it("drops an empty comment and caps long questions", () => {
    const msg = buildQuestionReportMessage({
      reasonLabel: "Bug",
      topicLabel: "Algebra",
      questionText: "x".repeat(900),
      comment: "   ",
    });
    expect(msg.split("\n")).toHaveLength(3);
    expect(msg.split("\n")[2]).toBe(`Question: ${"x".repeat(500)}`);
  });
});
