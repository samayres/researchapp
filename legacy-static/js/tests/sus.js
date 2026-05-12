/* =========================================================
   tests/sus.js — System Usability Scale (10-item Likert)
   ========================================================= */
(function () {
  window.RL = window.RL || {};
  window.RL.tests = window.RL.tests || [];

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

  const SCALE = [
    "Strongly disagree",
    "Disagree",
    "Neutral",
    "Agree",
    "Strongly agree",
  ];

  function render(container, ctx) {
    const RL = window.RL;
    const el = RL.ui.el;
    const answers = new Array(QUESTIONS.length).fill(null);

    const productLabel = (ctx.config && ctx.config.productLabel) || "the system";

    function update() {
      progress.textContent = `${answers.filter((a) => a !== null).length}/${QUESTIONS.length} answered`;
      submitBtn.disabled = answers.some((a) => a === null);
    }

    const progress = el("span", { class: "muted" });
    const submitBtn = el(
      "button",
      {
        class: "btn primary",
        disabled: "true",
        onclick: () => {
          ctx.complete({
            answers, // array of 1..5
            questions: QUESTIONS,
            productLabel,
          });
        },
      },
      "Finish & save"
    );

    const list = el("div", { class: "spaced" });

    QUESTIONS.forEach((q, idx) => {
      const text = q.replace(/the system/gi, productLabel);
      const likert = el("div", { class: "likert", role: "radiogroup" });
      for (let i = 1; i <= 5; i++) {
        const lbl = el("label", { dataset: { value: String(i) } }, [
          el("span", { class: "num" }, String(i)),
          el("span", null, SCALE[i - 1]),
          el("input", {
            type: "radio",
            name: "sus_q" + idx,
            value: String(i),
            onchange: (e) => {
              answers[idx] = Number(e.target.value);
              [...likert.children].forEach((c) => c.classList.remove("checked"));
              lbl.classList.add("checked");
              update();
            },
          }),
        ]);
        likert.appendChild(lbl);
      }
      list.appendChild(
        el("div", { class: "card" }, [
          el("div", { class: "row" }, [
            el("strong", null, "Q" + (idx + 1) + "."),
            el("span", null, text),
          ]),
          likert,
        ])
      );
    });

    RL.ui.mount(
      container,
      el("div", { class: "test-header" }, [
        el("div", null, [
          el("h2", null, "System Usability Scale"),
          el("p", { class: "muted" }, "Rate your agreement with each statement (1 = strongly disagree, 5 = strongly agree)."),
        ]),
        el("div", { class: "row" }, [progress, el("button", { class: "btn ghost", onclick: () => ctx.cancel() }, "Cancel")]),
      ]),
      list,
      el("div", { class: "between", style: { marginTop: "20px" } }, [
        el("span", { class: "muted" }, "Standard 10-item SUS by John Brooke (1986)."),
        submitBtn,
      ])
    );

    update();
  }

  function summarize(result) {
    if (!result || !Array.isArray(result.answers)) {
      return { score: "—", lines: ["No answers recorded"] };
    }
    // Standard SUS scoring:
    // odd-numbered (1,3,5,7,9): score = answer - 1
    // even-numbered (2,4,6,8,10): score = 5 - answer
    // Sum × 2.5 → 0..100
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
        (a, i) => `  Q${i + 1}: ${a == null ? "—" : a}  — ${result.questions[i]}`
      ),
    ];
    return { score: score + " / 100", band, lines };
  }

  window.RL.tests.push({
    id: "sus",
    title: "System Usability Scale",
    icon: "📊",
    shortDesc: "10-item Likert questionnaire that produces a 0–100 usability score.",
    tags: ["survey", "quantitative"],
    estMinutes: 3,
    defaultConfig: { productLabel: "the system" },
    render,
    summarize,
  });
})();
