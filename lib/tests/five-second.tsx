"use client";

import { useEffect, useRef, useState } from "react";
import type { TestModule, TestComponentProps, TestSummary } from "./types";

type Config = { seconds: number; questions: string[] };
type Result = {
  seconds: number;
  stimulusType: "image" | "text" | null;
  stimulusPreview: string;
  questions: string[];
  responses: string[];
};

const DEFAULT_QUESTIONS = [
  "What do you remember seeing?",
  "What do you think this product or page is for?",
  "Who do you think it's intended for?",
];

function FiveSecondTest({ config, onComplete, onCancel }: TestComponentProps<Config, Result>) {
  const seconds = config.seconds || 5;
  const questions = config.questions?.length ? config.questions : DEFAULT_QUESTIONS;

  const [phase, setPhase] = useState<"setup" | "stimulus" | "questions">("setup");
  const [stimulusType, setStimulusType] = useState<"image" | "text" | null>(null);
  const [stimulusValue, setStimulusValue] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [responses, setResponses] = useState<string[]>(() => questions.map(() => ""));
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function startStimulus() {
    if (!stimulusValue) return;
    setPhase("stimulus");
    setTimeLeft(seconds);
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setPhase("questions");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setStimulusType("image");
      setStimulusValue(String(reader.result || ""));
    };
    reader.readAsDataURL(f);
  }

  function finish() {
    onComplete({
      seconds,
      stimulusType,
      stimulusPreview:
        stimulusType === "text" ? stimulusValue.slice(0, 280) : "[image stimulus]",
      questions,
      responses,
    });
  }

  if (phase === "setup") {
    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">5-Second Test</h2>
            <p className="text-muted text-sm">
              Briefly show a screenshot or copy, then capture first-impression recall.
            </p>
          </div>
          <button onClick={onCancel} className="px-3 py-1.5 text-sm text-muted rounded-md hover:bg-surface2">
            Cancel
          </button>
        </div>
        <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
          <div>
            <label className="block text-xs text-muted mb-1">Upload an image (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={onFile}
              className="block w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-muted mb-1">…or paste text content</label>
            <textarea
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm min-h-24"
              placeholder="Headline + body copy, etc."
              onChange={(e) => {
                if (!e.target.value.trim()) {
                  setStimulusType(null);
                  setStimulusValue("");
                  return;
                }
                setStimulusType("text");
                setStimulusValue(e.target.value);
              }}
            />
          </div>
          <div>
            <label className="block text-xs text-muted mb-1">Preview</label>
            <div className="min-h-32 flex items-center justify-center bg-surface2 border border-dashed border-border rounded-lg p-4 text-muted text-sm">
              {!stimulusValue && "Preview will appear here."}
              {stimulusType === "image" && (
                <img src={stimulusValue} alt="stimulus preview" className="max-h-64 rounded-md" />
              )}
              {stimulusType === "text" && (
                <div className="whitespace-pre-wrap text-text text-sm w-full">{stimulusValue}</div>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">
              Default duration: {seconds}s · {questions.length} recall questions
            </span>
            <button
              type="button"
              disabled={!stimulusValue}
              onClick={startStimulus}
              className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium disabled:opacity-50"
            >
              Show stimulus for {seconds}s
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "stimulus") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Look carefully…</h2>
          <span className="font-mono text-2xl font-bold text-accent">{timeLeft}s</span>
        </div>
        <div className="min-h-72 flex items-center justify-center bg-surface2 border border-dashed border-border rounded-lg p-5">
          {stimulusType === "image" && (
            <img src={stimulusValue} alt="stimulus" className="max-h-80 rounded-md" />
          )}
          {stimulusType === "text" && (
            <div className="whitespace-pre-wrap text-lg text-center">{stimulusValue}</div>
          )}
        </div>
        <div className="text-right">
          <button
            type="button"
            onClick={() => {
              if (intervalRef.current) clearInterval(intervalRef.current);
              setPhase("questions");
            }}
            className="px-3 py-1.5 text-sm text-muted hover:bg-surface2 rounded-md"
          >
            Hide now →
          </button>
        </div>
      </div>
    );
  }

  // questions phase
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Recall questions</h2>
        <button onClick={onCancel} className="px-3 py-1.5 text-sm text-muted rounded-md hover:bg-surface2">
          Cancel
        </button>
      </div>
      <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
        {questions.map((q, i) => (
          <div key={i}>
            <label className="block text-xs text-muted mb-1">Q{i + 1}. {q}</label>
            <textarea
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm min-h-20"
              placeholder="Type the participant's answer…"
              value={responses[i]}
              onChange={(e) => {
                const v = e.target.value;
                setResponses((prev) => {
                  const next = prev.slice();
                  next[i] = v;
                  return next;
                });
              }}
            />
          </div>
        ))}
        <div className="text-right">
          <button
            type="button"
            onClick={finish}
            className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium"
          >
            Finish &amp; save
          </button>
        </div>
      </div>
    </div>
  );
}

function summarize(result: Result): TestSummary {
  if (!result) return { score: "—", lines: ["No data"] };
  const lines = [
    `Stimulus: ${result.stimulusType || "—"}  (shown ${result.seconds}s)`,
    `Preview: ${result.stimulusPreview || "—"}`,
    "",
    ...result.questions.map(
      (q, i) => `Q${i + 1}. ${q}\n   → ${result.responses[i] || "(no response)"}`,
    ),
  ];
  return { score: result.responses.filter(Boolean).length + " responses", lines };
}

const fiveSecondModule: TestModule<Config, Result> = {
  id: "five-second",
  title: "5-Second Test",
  icon: "⏱️",
  shortDesc: "Briefly show a screenshot or copy, then capture first-impression recall.",
  tags: ["qualitative", "first-impression"],
  estMinutes: 3,
  defaultConfig: { seconds: 5, questions: DEFAULT_QUESTIONS.slice() },
  Component: FiveSecondTest,
  summarize,
};

export default fiveSecondModule;
