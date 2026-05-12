/* =========================================================
   ui.js — DOM helpers, toast, formatting
   ========================================================= */
(function () {
  const RL = (window.RL = window.RL || {});

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (v == null) return;
        if (k === "class" || k === "className") node.className = v;
        else if (k === "html") node.innerHTML = v;
        else if (k === "text") node.textContent = v;
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k.startsWith("on") && typeof v === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === "dataset" && typeof v === "object") {
          Object.keys(v).forEach((dk) => (node.dataset[dk] = v[dk]));
        } else {
          node.setAttribute(k, v);
        }
      });
    }
    appendChildren(node, children);
    return node;
  }

  function appendChildren(node, children) {
    if (children == null) return;
    if (Array.isArray(children)) {
      children.forEach((c) => appendChildren(node, c));
    } else if (children instanceof Node) {
      node.appendChild(children);
    } else {
      node.appendChild(document.createTextNode(String(children)));
    }
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function mount(rootEl, ...children) {
    clear(rootEl);
    children.forEach((c) => appendChildren(rootEl, c));
  }

  function toast(msg, opts) {
    let n = document.getElementById("toast");
    if (!n) {
      n = document.createElement("div");
      n.id = "toast";
      document.body.appendChild(n);
    }
    n.textContent = msg;
    n.classList.add("show");
    clearTimeout(n.__t);
    n.__t = setTimeout(() => n.classList.remove("show"), (opts && opts.ms) || 1800);
  }

  function fmtDate(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    return d.toLocaleString();
  }

  function fmtShortDate(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    return d.toLocaleDateString();
  }

  function escapeHTML(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function refreshActiveClient() {
    const chip = document.getElementById("active-client-chip");
    if (!chip) return;
    const id = RL.store && RL.store.getActiveClientId();
    if (!id) {
      chip.classList.add("hidden");
      chip.textContent = "";
      return;
    }
    const c = RL.store.getClient(id);
    if (!c) {
      chip.classList.add("hidden");
      return;
    }
    chip.classList.remove("hidden");
    chip.textContent = "Active client: " + (c.name || "Unnamed");
  }

  function downloadFile(filename, contents, mime) {
    const blob = new Blob([contents], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function confirmAction(msg) {
    return window.confirm(msg);
  }

  RL.ui = {
    el,
    mount,
    clear,
    toast,
    fmtDate,
    fmtShortDate,
    escapeHTML,
    refreshActiveClient,
    downloadFile,
    confirmAction,
  };
})();
