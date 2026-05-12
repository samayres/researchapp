/* =========================================================
   clients.js — Client intake, dashboard, and per-client view
   ========================================================= */
(function () {
  const RL = (window.RL = window.RL || {});

  function renderClientsDashboard(root) {
    const el = RL.ui.el;
    const clients = RL.store.listClients()
      .slice()
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const sessions = RL.store.listSessions();

    const sessionCount = (cid) => sessions.filter((s) => s.clientId === cid).length;
    const lastSession = (cid) => {
      const filtered = sessions.filter((s) => s.clientId === cid);
      if (!filtered.length) return null;
      return filtered.sort((a, b) => b.createdAt - a.createdAt)[0];
    };

    const topActions = el("div", { class: "row" }, [
      el(
        "button",
        { class: "btn primary", onclick: () => location.hash = "#/client/new" },
        "+ New client"
      ),
      el(
        "button",
        { class: "btn", onclick: () => RL.export.exportAllJSON() },
        "Export all data (JSON)"
      ),
    ]);

    let body;
    if (!clients.length) {
      body = el("div", { class: "card empty" }, [
        el("h3", null, "No clients yet"),
        el("p", { class: "muted" }, "Create a client to associate test sessions with a person, group, or product."),
        el(
          "button",
          { class: "btn primary", onclick: () => (location.hash = "#/client/new") },
          "+ Add your first client"
        ),
      ]);
    } else {
      const rows = clients.map((c) => {
        const last = lastSession(c.id);
        return el("tr", {
          style: { cursor: "pointer" },
          onclick: () => (location.hash = "#/client/" + c.id),
        }, [
          el("td", null, [
            el("strong", null, c.name || "(unnamed)"),
            c.group ? el("div", { class: "muted", style: { fontSize: "12px" } }, c.group) : null,
          ]),
          el("td", null, c.email || "—"),
          el("td", null, String(sessionCount(c.id))),
          el("td", null, last ? RL.ui.fmtShortDate(last.createdAt) : "—"),
          el("td", { class: "text-right" }, [
            el(
              "button",
              {
                class: "btn ghost",
                onclick: (e) => {
                  e.stopPropagation();
                  RL.store.setActiveClient(c.id);
                  RL.ui.toast("Active client: " + (c.name || "Unnamed"));
                },
              },
              "Set active"
            ),
          ]),
        ]);
      });
      body = el("table", { class: "table" }, [
        el("thead", null, el("tr", null, [
          el("th", null, "Name"),
          el("th", null, "Email"),
          el("th", null, "Sessions"),
          el("th", null, "Last activity"),
          el("th", null, ""),
        ])),
        el("tbody", null, rows),
      ]);
    }

    RL.ui.mount(
      root,
      el("div", { class: "between", style: { marginBottom: "16px" } }, [
        el("div", null, [
          el("h1", null, "Clients"),
          el("p", { class: "subtitle" }, "Participants, groups, or products you're researching."),
        ]),
        topActions,
      ]),
      body
    );
  }

  function renderClientForm(root, clientId) {
    const el = RL.ui.el;
    const isNew = !clientId;
    const c = isNew ? { name: "", email: "", group: "", notes: "" } : RL.store.getClient(clientId) || { name: "" };

    function save() {
      if (!c.name || !c.name.trim()) {
        RL.ui.toast("Name is required");
        return;
      }
      const saved = RL.store.saveClient({ ...c });
      RL.store.setActiveClient(saved.id);
      RL.ui.toast("Client saved");
      location.hash = "#/client/" + saved.id;
    }

    RL.ui.mount(
      root,
      el("div", { class: "between", style: { marginBottom: "16px" } }, [
        el("h1", null, isNew ? "New client" : "Edit client"),
        el("button", { class: "btn ghost", onclick: () => history.back() }, "← Back"),
      ]),
      el("div", { class: "card spaced" }, [
        el("div", { class: "field" }, [
          el("label", null, "Name *"),
          el("input", {
            class: "input",
            value: c.name || "",
            placeholder: "e.g. Participant 03 or Acme Co.",
            oninput: (e) => (c.name = e.target.value),
          }),
        ]),
        el("div", { class: "field-row" }, [
          el("div", { class: "field" }, [
            el("label", null, "Email"),
            el("input", {
              class: "input",
              type: "email",
              value: c.email || "",
              oninput: (e) => (c.email = e.target.value),
            }),
          ]),
          el("div", { class: "field" }, [
            el("label", null, "Group / segment"),
            el("input", {
              class: "input",
              value: c.group || "",
              placeholder: "e.g. Power users, Treatment B",
              oninput: (e) => (c.group = e.target.value),
            }),
          ]),
        ]),
        el("div", { class: "field" }, [
          el("label", null, "Notes"),
          el("textarea", {
            class: "textarea",
            value: c.notes || "",
            placeholder: "Demographics, recruiting context, consent details…",
            oninput: (e) => (c.notes = e.target.value),
          }),
        ]),
        el("div", { class: "btn-row" }, [
          el("button", { class: "btn primary", onclick: save }, isNew ? "Create client" : "Save changes"),
          !isNew
            ? el(
                "button",
                {
                  class: "btn danger",
                  onclick: () => {
                    if (RL.ui.confirmAction("Delete this client and all their sessions?")) {
                      RL.store.deleteClient(c.id);
                      RL.ui.toast("Client deleted");
                      location.hash = "#/clients";
                    }
                  },
                },
                "Delete"
              )
            : null,
        ]),
      ])
    );
  }

  function renderClientView(root, clientId) {
    const el = RL.ui.el;
    const c = RL.store.getClient(clientId);
    if (!c) {
      RL.ui.mount(root, el("div", { class: "empty" }, [
        el("h2", null, "Client not found"),
        el(
          "button",
          { class: "btn", onclick: () => (location.hash = "#/clients") },
          "← Back to clients"
        ),
      ]));
      return;
    }

    const sessions = RL.store.listSessionsForClient(clientId)
      .sort((a, b) => b.createdAt - a.createdAt);

    const sessionRows = sessions.map((s) => {
      const test = (RL.tests || []).find((t) => t.id === s.testId);
      const summary = RL.export.summarizeSession(s);
      return el("tr", null, [
        el("td", null, RL.ui.fmtShortDate(s.createdAt)),
        el("td", null, [
          test ? el("span", null, test.icon + " ") : null,
          test ? test.title : s.testId,
        ]),
        el("td", null, summary.score || "—"),
        el("td", { class: "text-right" }, [
          el("div", { class: "btn-row" }, [
            el(
              "button",
              { class: "btn ghost", onclick: () => RL.export.exportSessionAsPDF(s.id) },
              "PDF"
            ),
            el(
              "button",
              { class: "btn ghost", onclick: () => RL.export.exportSessionAsText(s.id) },
              "TXT"
            ),
            el(
              "button",
              {
                class: "btn ghost danger",
                onclick: () => {
                  if (RL.ui.confirmAction("Delete this session?")) {
                    RL.store.deleteSession(s.id);
                    renderClientView(root, clientId);
                  }
                },
              },
              "Delete"
            ),
          ]),
        ]),
      ]);
    });

    RL.ui.mount(
      root,
      el("div", { class: "between", style: { marginBottom: "16px" } }, [
        el("div", null, [
          el("h1", null, c.name || "(unnamed)"),
          el("p", { class: "subtitle" }, [
            c.email ? c.email + " · " : "",
            c.group ? c.group + " · " : "",
            "Created " + RL.ui.fmtShortDate(c.createdAt),
          ].join("")),
        ]),
        el("div", { class: "btn-row" }, [
          el(
            "button",
            {
              class: "btn",
              onclick: () => {
                RL.store.setActiveClient(c.id);
                RL.ui.toast("Active client: " + (c.name || "Unnamed"));
              },
            },
            RL.store.getActiveClientId() === c.id ? "Active ✓" : "Set active"
          ),
          el(
            "button",
            { class: "btn", onclick: () => (location.hash = "#/client/" + c.id + "/edit") },
            "Edit"
          ),
          el(
            "button",
            { class: "btn ghost", onclick: () => (location.hash = "#/clients") },
            "← All clients"
          ),
        ]),
      ]),
      el("div", { class: "card" }, [
        el("div", { class: "between" }, [
          el("h2", { style: { margin: 0 } }, "Sessions"),
          el("div", { class: "btn-row" }, [
            el(
              "button",
              { class: "btn", onclick: () => (location.hash = "#/menu") },
              "+ Run a test"
            ),
            sessions.length
              ? el(
                  "button",
                  { class: "btn", onclick: () => RL.export.exportClientAsPDF(c.id) },
                  "Export all (PDF)"
                )
              : null,
            sessions.length
              ? el(
                  "button",
                  { class: "btn", onclick: () => RL.export.exportClientAsText(c.id) },
                  "Export all (TXT)"
                )
              : null,
          ]),
        ]),
        sessions.length
          ? el("table", { class: "table", style: { marginTop: "12px" } }, [
              el("thead", null, el("tr", null, [
                el("th", null, "Date"),
                el("th", null, "Test"),
                el("th", null, "Result"),
                el("th", null, ""),
              ])),
              el("tbody", null, sessionRows),
            ])
          : el("div", { class: "empty" }, [
              el("p", { class: "muted" }, "No sessions yet for this client."),
              el(
                "button",
                {
                  class: "btn primary",
                  onclick: () => {
                    RL.store.setActiveClient(c.id);
                    location.hash = "#/menu";
                  },
                },
                "Run a test →"
              ),
            ]),
      ]),
      c.notes
        ? el("div", { class: "card" }, [
            el("h3", null, "Notes"),
            el("p", { class: "muted", style: { whiteSpace: "pre-wrap" } }, c.notes),
          ])
        : null
    );
  }

  RL.clients = {
    renderClientsDashboard,
    renderClientForm,
    renderClientView,
  };
})();
