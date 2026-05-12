/* =========================================================
   tests/preference.js — A/B Preference Test
   Show two options side by side; participant picks one and explains.
   ========================================================= */
(function () {
  window.RL = window.RL || {};
  window.RL.tests = window.RL.tests || [];

  function render(container, ctx) {
    const RL = window.RL;
    const el = RL.ui.el;

    const state = {
      promptText: "Which of these do you prefer?",
      options: [
        { label: "Option A", image: null, text: "" },
        { label: "Option B", image: null, text: "" },
      ],
      pickedIndex: null,
      reason: "",
      phase: "setup", // setup | run
    };

    function rerender() {
      RL.ui.clear(container);
      if (state.phase === "setup") renderSetup();
      else renderRun();
    }

    function fileInput(idx) {
      return el("input", {
        type: "file",
        accept: "image/*",
        class: "input",
        onchange: (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            state.options[idx].image = reader.result;
            rerender();
          };
          reader.readAsDataURL(f);
        },
      });
    }

    function renderSetup() {
      container.appendChild(
        el("div", { class: "test-header" }, [
          el("div", null, [
            el("h2", null, "A/B Preference Test"),
            el("p", { class: "muted" }, "Configure two options to compare. The participant will pick one and explain why."),
          ]),
          el("button", { class: "btn ghost", onclick: () => ctx.cancel() }, "Cancel"),
        ])
      );

      container.appendChild(
        el("div", { class: "card spaced" }, [
          el("div", { class: "field" }, [
            el("label", null, "Prompt"),
            el("input", {
              class: "input",
              value: state.promptText,
              oninput: (e) => (state.promptText = e.target.value),
            }),
          ]),
          el("div", { class: "ab-grid" }, state.options.map((opt, i) =>
            el("div", { class: "card" }, [
              el("div", { class: "field" }, [
                el("label", null, "Label"),
                el("input", {
                  class: "input",
                  value: opt.label,
                  oninput: (e) => (state.options[i].label = e.target.value),
                }),
              ]),
              el("div", { class: "field" }, [
                el("label", null, "Image (optional)"),
                fileInput(i),
                opt.image ? el("img", { src: opt.image, alt: opt.label, style: { maxWidth: "100%", marginTop: "8px", borderRadius: "8px" } }) : null,
              ]),
              el("div", { class: "field" }, [
                el("label", null, "Description / text"),
                el("textarea", {
                  class: "textarea",
                  placeholder: "Describe this option…",
                  oninput: (e) => (state.options[i].text = e.target.value),
                }, opt.text),
              ]),
            ])
          )),
          el("div", { class: "text-right" }, [
            el(
              "button",
              {
                class: "btn primary",
                onclick: () => {
                  state.phase = "run";
                  rerender();
                },
              },
              "Start test →"
            ),
          ]),
        ])
      );
    }

    function renderRun() {
      const reasonField = el("textarea", {
        class: "textarea",
        placeholder: "Why this choice? (capture the participant's words verbatim if possible)",
        oninput: (e) => (state.reason = e.target.value),
      });

      const finishBtn = el(
        "button",
        {
          class: "btn primary",
          disabled: "true",
          onclick: () => {
            ctx.complete({
              prompt: state.promptText,
              options: state.options.map((o) => ({ label: o.label, text: o.text, hasImage: !!o.image })),
              pickedIndex: state.pickedIndex,
              pickedLabel: state.options[state.pickedIndex] && state.options[state.pickedIndex].label,
              reason: state.reason,
            });
          },
        },
        "Finish & save"
      );

      function pick(i) {
        state.pickedIndex = i;
        [...optionsEl.children].forEach((c, ci) => {
          c.classList.toggle("selected", ci === i);
        });
        finishBtn.disabled = false;
      }

      const optionsEl = el(
        "div",
        { class: "ab-grid" },
        state.options.map((opt, i) =>
          el(
            "button",
            {
              class: "ab-option",
              type: "button",
              onclick: () => pick(i),
            },
            [
              el("div", { class: "ab-option-label" }, opt.label || "Option " + (i + 1)),
              opt.image ? el("img", { src: opt.image, alt: opt.label }) : null,
              opt.text ? el("div", { class: "muted" }, opt.text) : null,
            ]
          )
        )
      );

      container.appendChild(
        el("div", { class: "test-header" }, [
          el("h2", null, state.promptText || "Pick one"),
          el("button", {
            class: "btn ghost",
            onclick: () => { state.phase = "setup"; rerender(); },
          }, "← Edit options"),
        ])
      );
      container.appendChild(optionsEl);
      container.appendChild(
        el("div", { class: "card", style: { marginTop: "16px" } }, [
          el("label", null, "Reason for choice (optional)"),
          reasonField,
          el("div", { class: "between", style: { marginTop: "12px" } }, [
            el("span", { class: "muted" }, "Pick one option to enable Finish."),
            finishBtn,
          ]),
        ])
      );
    }

    rerender();
  }

  function summarize(result) {
    if (!result) return { score: "—", lines: ["No data"] };
    const lines = [
      `Prompt: ${result.prompt || "—"}`,
      `Pick: ${result.pickedLabel || "—"}` + (result.pickedIndex == null ? "" : ` (option ${result.pickedIndex + 1})`),
      `Reason: ${result.reason || "(none given)"}`,
      "",
      "Options shown:",
      ...result.options.map((o, i) =>
        `  ${i + 1}. ${o.label}${o.text ? " — " + o.text : ""}${o.hasImage ? "  [image]" : ""}`
      ),
    ];
    return { score: result.pickedLabel || "—", lines };
  }

  window.RL.tests.push({
    id: "preference",
    title: "A/B Preference Test",
    icon: "⚖️",
    shortDesc: "Show two options; capture which the participant prefers and why.",
    tags: ["qualitative", "comparison"],
    estMinutes: 2,
    defaultConfig: {},
    render,
    summarize,
  });
})();
