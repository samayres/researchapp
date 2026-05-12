/* =========================================================
   export.js — PDF and text export of sessions
   PDF uses jsPDF (loaded via CDN in index.html).
   ========================================================= */
(function () {
  const RL = (window.RL = window.RL || {});

  function getTestById(id) {
    return (RL.tests || []).find((t) => t.id === id);
  }

  function summarizeSession(session) {
    const test = getTestById(session.testId);
    if (test && typeof test.summarize === "function") {
      return test.summarize(session.result, session.config);
    }
    return {
      score: "—",
      lines: ["(no summarizer for test " + session.testId + ")",
              JSON.stringify(session.result, null, 2)],
    };
  }

  function buildSessionText(session, client) {
    const test = getTestById(session.testId);
    const summary = summarizeSession(session);
    const lines = [
      "RESEARCH LAB — SESSION REPORT",
      "================================",
      "",
      "Date:    " + (RL.ui.fmtDate(session.createdAt)),
      "Client:  " + (client ? (client.name || "(unnamed)") : "(no client)"),
      "Test:    " + (test ? test.title : session.testId),
      "Result:  " + summary.score,
      "",
      "--------------------------------",
      "Details",
      "--------------------------------",
      ...summary.lines,
    ];
    if (session.notes) {
      lines.push("", "--------------------------------", "Researcher notes", "--------------------------------", session.notes);
    }
    return lines.join("\n");
  }

  function buildClientText(client) {
    const sessions = RL.store.listSessionsForClient(client.id);
    const parts = [
      "RESEARCH LAB — CLIENT REPORT",
      "================================",
      "",
      "Client:  " + (client.name || "(unnamed)"),
      "Email:   " + (client.email || "—"),
      "Group:   " + (client.group || "—"),
      "Notes:   " + (client.notes || "—"),
      "Created: " + RL.ui.fmtDate(client.createdAt),
      "",
      "Sessions: " + sessions.length,
      "",
    ];
    sessions
      .sort((a, b) => a.createdAt - b.createdAt)
      .forEach((s, i) => {
        parts.push("================================");
        parts.push("Session " + (i + 1));
        parts.push("================================");
        parts.push(buildSessionText(s, client));
        parts.push("");
      });
    return parts.join("\n");
  }

  function exportSessionAsText(sessionId) {
    const s = RL.store.getSession(sessionId);
    if (!s) return RL.ui.toast("Session not found");
    const client = s.clientId ? RL.store.getClient(s.clientId) : null;
    const txt = buildSessionText(s, client);
    const fname = makeFilename("session", client && client.name, s.testId, s.createdAt) + ".txt";
    RL.ui.downloadFile(fname, txt, "text/plain;charset=utf-8");
  }

  function exportClientAsText(clientId) {
    const c = RL.store.getClient(clientId);
    if (!c) return RL.ui.toast("Client not found");
    const txt = buildClientText(c);
    const fname = makeFilename("client", c.name, "all", Date.now()) + ".txt";
    RL.ui.downloadFile(fname, txt, "text/plain;charset=utf-8");
  }

  /* ---------------- PDF ---------------- */
  function ensureJsPDF() {
    return window.jspdf && window.jspdf.jsPDF;
  }

  function pdfLines(doc, lines, opts) {
    const margin = 56; // ~0.78"
    const lh = (opts && opts.lineHeight) || 16;
    const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
    let y = (opts && opts.y) || margin;
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, maxWidth);
      wrapped.forEach((w) => {
        if (y > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
        doc.text(w, margin, y);
        y += lh;
      });
    });
    return y;
  }

  function exportSessionAsPDF(sessionId) {
    const JsPDF = ensureJsPDF();
    if (!JsPDF) return RL.ui.toast("PDF library not loaded yet — try again");
    const s = RL.store.getSession(sessionId);
    if (!s) return RL.ui.toast("Session not found");
    const client = s.clientId ? RL.store.getClient(s.clientId) : null;
    const test = getTestById(s.testId);
    const summary = summarizeSession(s);

    const doc = new JsPDF({ unit: "pt", format: "letter" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Research Lab — Session Report", 56, 64);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    pdfLines(doc, [
      "",
      "Date:   " + RL.ui.fmtDate(s.createdAt),
      "Client: " + (client ? (client.name || "(unnamed)") : "(no client)"),
      "Test:   " + (test ? test.title : s.testId),
      "Result: " + summary.score,
      "",
    ], { y: 84 });

    let y = 200;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Details", 56, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    y = pdfLines(doc, summary.lines, { y, lineHeight: 14 });

    if (s.notes) {
      y += 12;
      doc.setFont("helvetica", "bold");
      doc.text("Researcher notes", 56, y);
      y += 16;
      doc.setFont("helvetica", "normal");
      pdfLines(doc, [s.notes], { y, lineHeight: 14 });
    }

    const fname = makeFilename("session", client && client.name, s.testId, s.createdAt) + ".pdf";
    doc.save(fname);
  }

  function exportClientAsPDF(clientId) {
    const JsPDF = ensureJsPDF();
    if (!JsPDF) return RL.ui.toast("PDF library not loaded yet — try again");
    const c = RL.store.getClient(clientId);
    if (!c) return RL.ui.toast("Client not found");
    const sessions = RL.store.listSessionsForClient(clientId)
      .sort((a, b) => a.createdAt - b.createdAt);

    const doc = new JsPDF({ unit: "pt", format: "letter" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Research Lab — Client Report", 56, 64);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    let y = pdfLines(doc, [
      "",
      "Client:  " + (c.name || "(unnamed)"),
      "Email:   " + (c.email || "—"),
      "Group:   " + (c.group || "—"),
      "Created: " + RL.ui.fmtDate(c.createdAt),
      "Notes:   " + (c.notes || "—"),
      "",
      "Sessions: " + sessions.length,
    ], { y: 84, lineHeight: 14 });

    sessions.forEach((s, idx) => {
      doc.addPage();
      const test = getTestById(s.testId);
      const summary = summarizeSession(s);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text("Session " + (idx + 1) + " — " + (test ? test.title : s.testId), 56, 64);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      let yy = pdfLines(doc, [
        "",
        "Date:   " + RL.ui.fmtDate(s.createdAt),
        "Result: " + summary.score,
        "",
      ], { y: 84, lineHeight: 14 });
      doc.setFont("helvetica", "bold");
      doc.text("Details", 56, yy);
      yy += 16;
      doc.setFont("helvetica", "normal");
      yy = pdfLines(doc, summary.lines, { y: yy, lineHeight: 14 });
      if (s.notes) {
        yy += 10;
        doc.setFont("helvetica", "bold");
        doc.text("Researcher notes", 56, yy);
        yy += 14;
        doc.setFont("helvetica", "normal");
        pdfLines(doc, [s.notes], { y: yy, lineHeight: 14 });
      }
    });

    const fname = makeFilename("client", c.name, "all", Date.now()) + ".pdf";
    doc.save(fname);
  }

  function makeFilename(kind, name, suffix, ts) {
    const slug = (s) =>
      String(s || "untitled")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
    const d = new Date(ts || Date.now());
    const dateStr =
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0");
    return [kind, slug(name), slug(suffix), dateStr].filter(Boolean).join("_");
  }

  function exportAllJSON() {
    const data = JSON.stringify(RL.store.exportAll(), null, 2);
    const fname = "research-lab-export_" + new Date().toISOString().slice(0, 10) + ".json";
    RL.ui.downloadFile(fname, data, "application/json");
  }

  RL.export = {
    summarizeSession,
    buildSessionText,
    buildClientText,
    exportSessionAsText,
    exportSessionAsPDF,
    exportClientAsText,
    exportClientAsPDF,
    exportAllJSON,
  };
})();
