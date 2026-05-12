"use client";

import { useState } from "react";
import type { TestModule, TestComponentProps, TestSummary } from "./types";

type Config = { productLabel: string };
type Result = {
  answers: (number | null)[];
  questions: string[];
  productLabel: string;
};

const QUESTIONS = [
  "I think that I would like to use this system frequently.",
  "I found the system unnecessarily complex.",
  "I thought the system was easy to use.",
  "I think that I would need the support of a technical person to be able to use this system.",
  "I found the various functions in this system were well integrated.",
  "I thought there was too much inconsistency in this system.",
  "I would imagine that most people would learn to use this system very quickly.",
  "I found the system very cumbersome to use.",
  "I felt very confident using the system.",
  "I needed to learn a lot of things before I could get going with this system.",
];

const SCALE = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];

function SUSTest({ config, onComplete, onCancel }: TestComponentProps<Config, Result>) {
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => new Array(QUESTIONS.length).fill(null),
  );
  const productLabel = config.productLabel || "the system";
  const answered = answers.filter((a) => a !== null).length;
  const allAnswered = answered === QUESTIONS.length;

  function setAnswer(i: number, v: number) {
    setAnswers((prev) => {
      const next = prev.slice();
      next[i] = v;
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">System Usability Scale</h2>
          <p className="text-muted text-sm">
            Rate your agreement (1 = strongly disagree, 5 = strongly agree).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted text-sm">{answered}/{QUESTIONS.length} answered</span>
          <button onClick={onCancel} className="px-3 py-1.5 text-sm text-muted rounded-md hover:bg-surface2">
            Cancel
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {QUESTIONS.map((q, idx) => {
          const text = q.replace(/the system/gi, productLabel);
          return (
            <div key={idx} className="bg-surface border border-border rounded-lg p-4">
              <div className="text-sm">
                <span className="font-semibold">Q{idx + 1}.</span> {text}
              </div>
              <div className="grid grid-cols-5 gap-1.5 mt-3">
                {SCALE.map((label, sIdx) => {
                  const value = sIdx + 1;
                  const checked = answers[idx] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAnswer(idx, value)}
                      className={
                        "flex flex-col items-center gap-1 px-2 py-2 rounded-md text-xs " +
                        (checked
                          ? "bg-accentSoft text-accent border border-accent"
                          : "bg-surface2 border border-transparent text-muted hover:text-text")
                      }
                    >
                      <span className={"text-base font-semibold " + (checked ? "text-accent" : "text-text")}>
                        {value}
                      </span>
                      <span className="text-center leading-tight">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2">
        <span className="text-muted text-sm">Standard 10-item SUS by John Brooke (1986).</span>
        <button
          type="button"
          disabled={!allAnswered}
          onClick={() =>
            onComplete({
              answers,
              questions: QUESTIONS,
              productLabel,
            })
          }
          className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium disabled:opacity-50"
        >
          Finish &amp; save
        </button>
      </div>
    </div>
  );
}

function summarize(result: Result): TestSummary {
  if (!result || !Array.isArray(result.answers)) {
    return { score: "—", lines: ["No answers recorded"] };
  }
  let raw = 0;
  result.answers.forEach((a, i) => {
    if (a == null) return;
    raw += i % 2 === 0 ? a - 1 : 5 - a;
  });
  const score = Math.round(raw * 2.5 * 10) / 10;
  let band = "Poor";
  if (score >= 85) band = "Excellent";
  else if (score >= 72) band = "Good";
  else if (score >= 52) band = "OK";
  else if (score >= 39) band = "Below average";

  const lines = [
    `Product: ${result.productLabel || "—"}`,
    `SUS score: ${score} / 100  (${band})`,
    "",
    "Answers (1=strongly disagree, 5=strongly agree):",
    ...result.answers.map(
      (a, i) => `  Q${i + 1}: ${a == null ? "—" : a}  — ${result.questions[i]}`,
    ),
  ];
  return { score: score + " / 100", band, lines };
}

const susModule: TestModule<Config, Result> = {
  id: "sus",
  title: "System Usability Scale",
  icon: "📊",
  shortDesc: "10-item Likert questionnaire that produces a 0–100 usability score.",
  tags: ["survey", "quantitative"],
  estMinutes: 3,
  defaultConfig: { productLabel: "the system" },
  Component: SUSTest,
  summarize,
};

export default susModule;
