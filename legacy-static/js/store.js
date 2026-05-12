/* =========================================================
   store.js — localStorage-backed data layer
   ========================================================= */
(function () {
  const RL = (window.RL = window.RL || {});

  const KEYS = {
    clients: "rl.clients",
    sessions: "rl.sessions",
    activeClient: "rl.activeClient",
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn("store: failed to read", key, e);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("store: failed to write", key, e);
    }
  }

  function uid(prefix) {
    return (
      (prefix || "id") +
      "_" +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 7)
    );
  }

  /* -------- clients -------- */
  function listClients() {
    return readJSON(KEYS.clients, []);
  }

  function getClient(id) {
    return listClients().find((c) => c.id === id) || null;
  }

  function saveClient(client) {
    const clients = listClients();
    if (client.id) {
      const idx = clients.findIndex((c) => c.id === client.id);
      if (idx >= 0) {
        clients[idx] = { ...clients[idx], ...client, updatedAt: Date.now() };
      } else {
        clients.push({ ...client, createdAt: Date.now(), updatedAt: Date.now() });
      }
    } else {
      client.id = uid("cli");
      client.createdAt = Date.now();
      client.updatedAt = Date.now();
      clients.push(client);
    }
    writeJSON(KEYS.clients, clients);
    return client;
  }

  function deleteClient(id) {
    const clients = listClients().filter((c) => c.id !== id);
    writeJSON(KEYS.clients, clients);
    // Also remove their sessions
    const sessions = listSessions().filter((s) => s.clientId !== id);
    writeJSON(KEYS.sessions, sessions);
    if (getActiveClientId() === id) setActiveClient(null);
  }

  /* -------- active client -------- */
  function getActiveClientId() {
    return localStorage.getItem(KEYS.activeClient) || null;
  }

  function setActiveClient(id) {
    if (id) localStorage.setItem(KEYS.activeClient, id);
    else localStorage.removeItem(KEYS.activeClient);
    if (RL.ui && RL.ui.refreshActiveClient) RL.ui.refreshActiveClient();
  }

  /* -------- sessions (test results) -------- */
  function listSessions() {
    return readJSON(KEYS.sessions, []);
  }

  function listSessionsForClient(clientId) {
    return listSessions().filter((s) => s.clientId === clientId);
  }

  function getSession(id) {
    return listSessions().find((s) => s.id === id) || null;
  }

  function saveSession(session) {
    const sessions = listSessions();
    if (!session.id) {
      session.id = uid("ses");
      session.createdAt = Date.now();
      sessions.push(session);
    } else {
      const idx = sessions.findIndex((s) => s.id === session.id);
      if (idx >= 0) sessions[idx] = { ...sessions[idx], ...session };
      else sessions.push(session);
    }
    writeJSON(KEYS.sessions, sessions);
    return session;
  }

  function deleteSession(id) {
    writeJSON(KEYS.sessions, listSessions().filter((s) => s.id !== id));
  }

  /* -------- export entire store as JSON -------- */
  function exportAll() {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      clients: listClients(),
      sessions: listSessions(),
    };
  }

  RL.store = {
    uid,
    listClients,
    getClient,
    saveClient,
    deleteClient,
    getActiveClientId,
    setActiveClient,
    listSessions,
    listSessionsForClient,
    getSession,
    saveSession,
    deleteSession,
    exportAll,
  };
})();
