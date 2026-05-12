"use client";

import { useState } from "react";
import type { TestModule, TestComponentProps, TestSummary } from "./types";

type OptionInput = { label: string; image: string | null; text: string };
type Config = Record<string, never>;
type Result = {
  prompt: string;
  options: { label: string; text: string; hasImage: boolean }[];
  pickedIndex: number | null;
  pickedLabel: string | null;
  reason: string;
};

function PreferenceTest({ onComplete, onCancel }: TestComponentProps<Config, Result>) {
  const [phase, setPhase] = useState<"setup" | "run">("setup");
  const [prompt, setPrompt] = useState("Which of these do you prefer?");
  const [options, setOptions] = useState<OptionInput[]>([
    { label: "Option A", image: null, text: "" },
    { label: "Option B", image: null, text: "" },
  ]);
  const [picked, setPicked] = useState<number | null>(null);
  const [reason, setReason] = useState("");

  function setOpt(i: number, patch: Partial<OptionInput>) {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));
  }

  function onFile(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setOpt(i, { image: String(reader.result || "") });
    reader.readAsDataURL(f);
  }

  function finish() {
    onComplete({
      prompt,
      options: options.map((o) => ({ label: o.label, text: o.text, hasImage: !!o.image })),
      pickedIndex: picked,
      pickedLabel: picked != null ? options[picked].label : null,
      reason,
    });
  }

  if (phase === "setup") {
    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">A/B Preference Test</h2>
            <p className="text-muted text-sm">
              Configure two options to compare. The participant picks one and explains why.
            </p>
          </div>
          <button onClick={onCancel} className="px-3 py-1.5 text-sm text-muted rounded-md hover:bg-surface2">
            Cancel
          </button>
        </div>
        <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
          <div>
            <label className="block text-xs text-muted mb-1">Prompt</label>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {options.map((opt, i) => (
              <div key={i} className="bg-surface2 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs text-muted mb-1">Label</label>
                  <input
                    value={opt.label}
                    onChange={(e) => setOpt(i, { label: e.target.value })}
                    className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Image (optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => onFile(i, e)} className="text-sm" />
                  {opt.image && (
                    <img src={opt.image} alt={opt.label} className="mt-2 max-h-40 rounded-md" />
                  )}
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Description / text</label>
                  <textarea
                    value={opt.text}
                    onChange={(e) => setOpt(i, { text: e.target.value })}
                    className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm min-h-20"
                    placeholder="Describe this option…"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => setPhase("run")}
              className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium"
            >
              Start test →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // run phase
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{prompt || "Pick one"}</h2>
        <button onClick={() => setPhase("setup")} className="px-3 py-1.5 text-sm text-muted rounded-md hover:bg-surface2">
          ← Edit options
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((opt, i) => {
          const selected = picked === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setPicked(i)}
              className={
                "flex flex-col gap-2 items-stretch text-left rounded-lg p-4 min-h-56 border-2 " +
                (selected
                  ? "border-accent bg-accentSoft"
                  : "border-border bg-surface hover:border-accent")
              }
            >
              <div className="font-semibold">{opt.label || "Option " + (i + 1)}</div>
              {opt.image && <img src={opt.image} alt={opt.label} className="rounded-md max-h-56 object-contain" />}
              {opt.text && <div className="text-sm text-muted">{opt.text}</div>}
            </button>
          );
        })}
      </div>
      <div className="bg-surface border border-border rounded-lg p-5">
        <label className="block text-xs text-muted mb-1">Reason for choice (optional)</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm min-h-20"
          placeholder="Why this choice? (capture the participant's words verbatim if possible)"
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-muted text-sm">Pick one option to enable Finish.</span>
          <button
            type="button"
            disabled={picked == null}
            onClick={finish}
            className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium disabled:opacity-50"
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
    `Prompt: ${result.prompt || "—"}`,
    `Pick: ${result.pickedLabel || "—"}` +
      (result.pickedIndex == null ? "" : ` (option ${result.pickedIndex + 1})`),
    `Reason: ${result.reason || "(none given)"}`,
    "",
    "Options shown:",
    ...result.options.map(
      (o, i) =>
        `  ${i + 1}. ${o.label}${o.text ? " — " + o.text : ""}${o.hasImage ? "  [image]" : ""}`,
    ),
  ];
  return { score: result.pickedLabel || "—", lines };
}

const preferenceModule: TestModule<Config, Result> = {
  id: "preference",
  title: "A/B Preference Test",
  icon: "⚖️",
  shortDesc: "Show two options; capture which the participant prefers and why.",
  tags: ["qualitative", "comparison"],
  estMinutes: 2,
  defaultConfig: {},
  Component: PreferenceTest,
  summarize,
};

export default preferenceModule;
