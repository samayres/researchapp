/* =========================================================
   tests/five-second.js — 5-second test (first impression)
   Show a stimulus for N seconds, then ask recall questions.
   ========================================================= */
(function () {
  window.RL = window.RL || {};
  window.RL.tests = window.RL.tests || [];

  const DEFAULT_QUESTIONS = [
    "What do you remember seeing?",
    "What do you think this product or page is for?",
    "Who do you think it's intended for?",
  ];

  function render(container, ctx) {
    const RL = window.RL;
    const el = RL.ui.el;
    const cfg = ctx.config || {};
    const seconds = Number(cfg.seconds || 5);
    const questions = Array.isArray(cfg.questions) && cfg.questions.length
      ? cfg.questions
      : DEFAULT_QUESTIONS;

    let phase = "setup"; // setup | stimulus | questions | done
    let stimulusType = null; // "image" | "text"
    let stimulusValue = "";
    let timerId = null;
    let timeLeft = seconds;

    function rerender() {
      RL.ui.clear(container);
      if (phase === "setup") return renderSetup();
      if (phase === "stimulus") return renderStimulus();
      if (phase === "questions") return renderQuestions();
    }

    function renderSetup() {
      const fileInput = el("input", {
        type: "file",
        accept: "image/*",
        class: "input",
        onchange: (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            stimulusType = "image";
            stimulusValue = reader.result;
            preview.innerHTML = "";
            preview.appendChild(el("img", { src: reader.result, alt: "stimulus preview" }));
          };
          reader.readAsDataURL(f);
        },
      });
      const textArea = el("textarea", {
        class: "textarea",
        placeholder: "Or paste text content as the stimulus (e.g. headline + body)…",
        oninput: (e) => {
          if (!e.target.value.trim()) return;
          stimulusType = "text";
          stimulusValue = e.target.value;
          preview.innerHTML = "";
          preview.appendChild(el("div", { style: { whiteSpace: "pre-wrap" } }, e.target.value));
        },
      });
      const preview = el("div", { class: "stimulus" }, "Preview will appear here.");

      const startBtn = el(
        "button",
        {
          class: "btn primary",
          onclick: () => {
            if (!stimulusValue) {
              RL.ui.toast("Add an image or text first");
              return;
            }
            phase = "stimulus";
            timeLeft = seconds;
            rerender();
            startTimer();
          },
        },
        `Show stimulus for ${seconds}s`
      );

      container.appendChild(
        el("div", { class: "test-header" }, [
          el("div", null, [
            el("h2", null, "5-Second Test"),
            el("p", { class: "muted" }, "Briefly show a screenshot or piece of copy, then ask what the participant remembers."),
          ]),
          el("button", { class: "btn ghost", onclick: () => ctx.cancel() }, "Cancel"),
        ])
      );

      container.appendChild(
        el("div", { class: "card spaced" }, [
          el("div", { class: "field" }, [
            el("label", null, "Upload an image (optional)"),
            fileInput,
          ]),
          el("div", { class: "field" }, [
            el("label", null, "…or paste text content"),
            textArea,
          ]),
          el("div", { class: "field" }, [
            el("label", null, "Preview"),
            preview,
          ]),
          el("div", { class: "between" }, [
            el("span", { class: "muted" }, `Default duration: ${seconds}s · ${questions.length} recall questions`),
            startBtn,
          ]),
        ])
      );
    }

    function startTimer() {
      timerEl.textContent = timeLeft + "s";
      timerId = setInterval(() => {
        timeLeft -= 1;
        if (timerEl) timerEl.textContent = timeLeft + "s";
        if (timeLeft <= 0) {
          clearInterval(timerId);
          phase = "questions";
          rerender();
        }
      }, 1000);
    }

    let timerEl;
    function renderStimulus() {
      timerEl = el("div", { class: "timer" }, timeLeft + "s");
      const view = stimulusType === "image"
        ? el("img", { src: stimulusValue, alt: "stimulus" })
        : el("div", { style: { whiteSpace: "pre-wrap" } }, stimulusValue);

      container.appendChild(
        el("div", { class: "between" }, [
          el("h2", null, "Look carefully…"),
          timerEl,
        ])
      );
      container.appendChild(el("div", { class: "stimulus" }, view));
      container.appendChild(
        el("div", { class: "text-right", style: { marginTop: "12px" } }, [
          el(
            "button",
            {
              class: "btn ghost",
              onclick: () => {
                clearInterval(timerId);
                phase = "questions";
                rerender();
              },
            },
            "Hide now →"
          ),
        ])
      );
    }

    function renderQuestions() {
      const responses = new Array(questions.length).fill("");
      const fields = questions.map((q, i) =>
        el("div", { class: "field" }, [
          el("label", null, `Q${i + 1}. ${q}`),
          el("textarea", {
            class: "textarea",
            placeholder: "Type the participant's answer…",
            oninput: (e) => (responses[i] = e.target.value),
          }),
        ])
      );

      container.appendChild(
        el("div", { class: "test-header" }, [
          el("h2", null, "Recall questions"),
          el("button", { class: "btn ghost", onclick: () => ctx.cancel() }, "Cancel"),
        ])
      );
      container.appendChild(
        el("div", { class: "card spaced" }, [
          ...fields,
          el("div", { class: "text-right" }, [
            el(
              "button",
              {
                class: "btn primary",
                onclick: () => {
                  ctx.complete({
                    seconds,
                    stimulusType,
                    // Don't store the full image data URL — keep summary lightweight
                    stimulusPreview: stimulusType === "text"
                      ? stimulusValue.slice(0, 280)
                      : "[image stimulus]",
                    questions,
                    responses,
                  });
                },
              },
              "Finish & save"
            ),
          ]),
        ])
      );
    }

    rerender();
  }

  function summarize(result) {
    if (!result) return { score: "—", lines: ["No data"] };
    const lines = [
      `Stimulus: ${result.stimulusType || "—"}  (shown ${result.seconds}s)`,
      `Preview: ${result.stimulusPreview || "—"}`,
      "",
      ...result.questions.map(
        (q, i) => `Q${i + 1}. ${q}\n   → ${result.responses[i] || "(no response)"}`
      ),
    ];
    return { score: result.responses.filter(Boolean).length + " responses", lines };
  }

  window.RL.tests.push({
    id: "five-second",
    title: "5-Second Test",
    icon: "⏱️",
    shortDesc: "Briefly show a screenshot or copy, then capture first-impression recall.",
    tags: ["qualitative", "first-impression"],
    estMinutes: 3,
    defaultConfig: { seconds: 5, questions: DEFAULT_QUESTIONS.slice() },
    render,
    summarize,
  });
})();
