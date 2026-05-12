/* =========================================================
   app.js — router, menu, test runner, about
   ========================================================= */
(function () {
  const RL = (window.RL = window.RL || {});
  const root = document.getElementById("app");
  const el = RL.ui.el;

  /* ------------ Router ------------ */
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, "");
    const parts = h.split("/").filter(Boolean);
    return parts;
  }

  function highlightNav() {
    const route = parseHash()[0] || "menu";
    document.querySelectorAll(".topnav a").forEach((a) => {
      a.classList.toggle("active", a.dataset.route === route);
    });
  }

  function navigate() {
    highlightNav();
    RL.ui.refreshActiveClient();
    const parts = parseHash();
    const route = parts[0] || "menu";

    if (route === "menu") return renderMenu(root);
    if (route === "about") return renderAbout(root);
    if (route === "clients") return RL.clients.renderClientsDashboard(root);

    if (route === "client") {
      // /client/new, /client/:id, /client/:id/edit
      if (parts[1] === "new") return RL.clients.renderClientForm(root, null);
      const cid = parts[1];
      if (parts[2] === "edit") return RL.clients.renderClientForm(root, cid);
      return RL.clients.renderClientView(root, cid);
    }

    if (route === "test") {
      const testId = parts[1];
      return renderTestRunner(root, testId);
    }

    if (route === "session") {
      const sid = parts[1];
      return renderSessionDetail(root, sid);
    }

    // unknown
    location.hash = "#/menu";
  }

  /* ------------ Menu ------------ */
  function renderMenu(rootEl) {
    const tests = RL.tests || [];
    const tiles = tests.map((t) =>
      el(
        "button",
        {
          class: "tile",
          onclick: () => (location.hash = "#/test/" + t.id),
        },
        [
          el("span", { class: "tile-icon" }, t.icon || "🧪"),
          el("span", { class: "tile-title" }, t.title),
          el("span", { class: "tile-desc" }, t.shortDesc || ""),
          el(
            "span",
            { class: "tile-meta" },
            [
              ...(t.tags || []).map((tag) => el("span", { class: "badge" }, tag)),
              t.estMinutes
                ? el("span", { class: "badge accent" }, "~" + t.estMinutes + " min")
                : null,
            ]
          ),
        ]
      )
    );

    const activeId = RL.store.getActiveClientId();
    const activeClient = activeId ? RL.store.getClient(activeId) : null;

    RL.ui.mount(
      rootEl,
      el("div", { class: "between", style: { marginBottom: "16px" } }, [
        el("div", null, [
          el("h1", null, "Test Library"),
          el(
            "p",
            { class: "subtitle" },
            "Pick a UX research test to run. Results are saved to the active client."
          ),
        ]),
        el("div", { class: "btn-row" }, [
          activeClient
            ? el("span", { class: "chip" }, "Active: " + (activeClient.name || "Unnamed"))
            : el(
                "button",
                {
                  class: "btn",
                  onclick: () => (location.hash = "#/clients"),
                },
                "Pick an active client →"
              ),
        ]),
      ]),
      tests.length
        ? el("div", { class: "grid" }, tiles)
        : el("div", { class: "card empty" }, [
            el("h3", null, "No tests registered"),
            el("p", { class: "muted" }, "Add a JS file under js/tests/ that pushes a test object into window.RL.tests."),
          ]),
      el("hr", { class: "sep" }),
      el("div", { class: "card" }, [
        el("h3", { style: { marginTop: 0 } }, "Recent sessions"),
        renderRecentSessions(),
      ])
    );
  }

  function renderRecentSessions() {
    const sessions = RL.store.listSessions()
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 6);
    if (!sessions.length) {
      return el("p", { class: "muted" }, "No sessions yet — pick a test above to get started.");
    }
    return el("table", { class: "table" }, [
      el("thead", null, el("tr", null, [
        el("th", null, "Date"),
        el("th", null, "Client"),
        el("th", null, "Test"),
        el("th", null, "Result"),
        el("th", null, ""),
      ])),
      el(
        "tbody",
        null,
        sessions.map((s) => {
          const test = (RL.tests || []).find((t) => t.id === s.testId);
          const client = s.clientId ? RL.store.getClient(s.clientId) : null;
          const summary = RL.export.summarizeSession(s);
          return el("tr", {
            style: { cursor: "pointer" },
            onclick: () => (location.hash = "#/session/" + s.id),
          }, [
            el("td", null, RL.ui.fmtShortDate(s.createdAt)),
            el("td", null, client ? client.name : "—"),
            el("td", null, test ? test.title : s.testId),
            el("td", null, summary.score || "—"),
            el("td", { class: "text-right muted" }, "View →"),
          ]);
        })
      ),
    ]);
  }

  /* ------------ Test Runner ------------ */
  function renderTestRunner(rootEl, testId) {
    const test = (RL.tests || []).find((t) => t.id === testId);
    if (!test) {
      RL.ui.mount(rootEl, el("div", { class: "empty" }, [
        el("h2", null, "Test not found"),
        el("button", { class: "btn", onclick: () => (location.hash = "#/menu") }, "← Back to menu"),
      ]));
      return;
    }

    const activeId = RL.store.getActiveClientId();
    const activeClient = activeId ? RL.store.getClient(activeId) : null;

    const surface = el("div", { class: "test-surface card" });

    const ctx = {
      config: { ...(test.defaultConfig || {}) },
      client: activeClient,
      complete: (result) => onComplete(test, result, activeClient),
      cancel: () => {
        if (RL.ui.confirmAction("Discard this test session?")) {
          location.hash = "#/menu";
        }
      },
    };

    RL.ui.mount(
      rootEl,
      el("div", { class: "between", style: { marginBottom: "12px" } }, [
        el("div", null, [
          el("p", { class: "muted", style: { margin: 0 } }, [
            el("a", {
              href: "#/menu",
              style: { color: "inherit", textDecoration: "none" },
            }, "← Test library"),
            "  ·  ",
            "Active client: " + (activeClient ? (activeClient.name || "Unnamed") : "(none)"),
          ]),
        ]),
        el("div", { class: "btn-row" }, [
          activeClient
            ? null
            : el(
                "button",
                { class: "btn", onclick: () => (location.hash = "#/clients") },
                "Pick a client",
              ),
        ]),
      ]),
      surface
    );

    try {
      test.render(surface, ctx);
    } catch (e) {
      console.error(e);
      surface.appendChild(el("div", { class: "empty" }, "This test crashed: " + e.message));
    }
  }

  function onComplete(test, result, activeClient) {
    const session = {
      testId: test.id,
      clientId: activeClient ? activeClient.id : null,
      config: test.defaultConfig || {},
      result,
      notes: "",
    };
    const saved = RL.store.saveSession(session);
    RL.ui.toast("Session saved");
    location.hash = "#/session/" + saved.id;
  }

  /* ------------ Session Detail ------------ */
  function renderSessionDetail(rootEl, sessionId) {
    const s = RL.store.getSession(sessionId);
    if (!s) {
      RL.ui.mount(rootEl, el("div", { class: "empty" }, [
        el("h2", null, "Session not found"),
        el("button", { class: "btn", onclick: () => (location.hash = "#/menu") }, "← Menu"),
      ]));
      return;
    }
    const test = (RL.tests || []).find((t) => t.id === s.testId);
    const client = s.clientId ? RL.store.getClient(s.clientId) : null;
    const summary = RL.export.summarizeSession(s);

    const notesField = el("textarea", {
      class: "textarea",
      placeholder: "Researcher notes — observations, follow-ups, biases…",
      oninput: (e) => {
        s.notes = e.target.value;
      },
    });
    notesField.value = s.notes || "";
    const saveNotesBtn = el(
      "button",
      {
        class: "btn",
        onclick: () => {
          RL.store.saveSession(s);
          RL.ui.toast("Notes saved");
        },
      },
      "Save notes"
    );

    RL.ui.mount(
      rootEl,
      el("div", { class: "between", style: { marginBottom: "16px" } }, [
        el("div", null, [
          el("h1", null, test ? test.title : s.testId),
          el("p", { class: "subtitle" }, [
            client ? "Client: " + (client.name || "Unnamed") + " · " : "No client · ",
            RL.ui.fmtDate(s.createdAt),
          ].join("")),
        ]),
        el("div", { class: "btn-row" }, [
          el("button", { class: "btn primary", onclick: () => RL.export.exportSessionAsPDF(s.id) }, "Export PDF"),
          el("button", { class: "btn", onclick: () => RL.export.exportSessionAsText(s.id) }, "Export TXT"),
          el(
            "button",
            { class: "btn ghost", onclick: () => history.back() },
            "← Back"
          ),
        ]),
      ]),
      el("div", { class: "card" }, [
        el("h2", null, "Result: " + (summary.score || "—")),
        el(
          "pre",
          {
            class: "mono",
            style: {
              whiteSpace: "pre-wrap",
              background: "var(--surface-2)",
              padding: "12px",
              borderRadius: "8px",
            },
          },
          summary.lines.join("\n")
        ),
      ]),
      el("div", { class: "card" }, [
        el("h3", { style: { marginTop: 0 } }, "Researcher notes"),
        notesField,
        el("div", { class: "text-right", style: { marginTop: "8px" } }, saveNotesBtn),
      ]),
      el("div", { class: "btn-row" }, [
        el("button", {
          class: "btn danger",
          onclick: () => {
            if (RL.ui.confirmAction("Delete this session permanently?")) {
              RL.store.deleteSession(s.id);
              location.hash = "#/menu";
            }
          },
        }, "Delete session"),
        client
          ? el(
              "button",
              { class: "btn ghost", onclick: () => (location.hash = "#/client/" + client.id) },
              "View all sessions for " + (client.name || "client") + " →"
            )
          : null,
      ])
    );
  }

  /* ------------ About ------------ */
  function renderAbout(rootEl) {
    const tests = RL.tests || [];
    RL.ui.mount(
      rootEl,
      el("h1", null, "About Research Lab"),
      el("p", { class: "subtitle" }, "A static, modular UX research toolkit you can host anywhere."),
      el("div", { class: "card spaced" }, [
        el("h3", { style: { marginTop: 0 } }, "How it works"),
        el("p", null, "Each test is a self-contained JS module that registers itself into the test library. Results are saved to your browser's localStorage and can be exported as PDF or text."),
        el("h3", null, "Registered tests (" + tests.length + ")"),
        el("ul", null, tests.map((t) =>
          el("li", null, [
            el("strong", null, (t.icon || "") + " " + t.title),
            t.shortDesc ? el("span", { class: "muted" }, " — " + t.shortDesc) : null,
          ])
        )),
        el("h3", null, "Adding a new test"),
        el("p", { class: "muted" },
          "Drop a new file in js/tests/, push an object into window.RL.tests with the test interface (id, title, render, summarize), and add a <script> tag in index.html. No build step required."),
        el("h3", null, "Data & privacy"),
        el("p", { class: "muted" },
          "All data lives in this browser. There is no backend. Use the Export buttons to save reports as PDF or TXT, or Export all data (JSON) on the Clients page for a full backup."),
      ])
    );
  }

  /* ------------ Boot ------------ */
  function boot() {
    if (!location.hash) location.hash = "#/menu";
    window.addEventListener("hashchange", navigate);
    document.querySelectorAll(".topnav a").forEach((a) => {
      a.addEventListener("click", () => setTimeout(highlightNav, 0));
    });
    navigate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
