import { useState, useEffect } from "react";

// ─── Storage ───────────────────────────────────────────────────────────────────
const KEY = "pm_v2";
const defaultData = {
  members: [
    { id: "m1", name: "Alex", color: "#6366f1" },
    { id: "m2", name: "Lom", color: "#f43f5e" },
    { id: "m3", name: "Sara", color: "#10b981" },
  ],
  milestones: [
    { id: "ms1", title: "MVP Launch", dueDate: "2026-05-31" },
    { id: "ms2", title: "Beta Rollout", dueDate: "2026-07-15" },
  ],
  tasks: [
    {
      id: "t1",
      msId: "ms1",
      title: "Landing Page",
      desc: "Hero, Features, Pricing CTA",
      status: "todo",
      prio: "high",
      deadline: "2026-04-30",
      who: "m2",
      comments: [],
      ts: Date.now(),
    },
    {
      id: "t2",
      msId: "ms1",
      title: "Auth (Supabase)",
      desc: "Email + OAuth Google",
      status: "in_progress",
      prio: "high",
      deadline: "2026-05-05",
      who: "m1",
      comments: [
        {
          id: "c1",
          author: "Alex",
          text: "Magic Link läuft schon!",
          date: Date.now() - 3600000,
        },
      ],
      ts: Date.now(),
    },
    {
      id: "t3",
      msId: "ms1",
      title: "Pricing Seite",
      desc: "3 Tiers definieren",
      status: "done",
      prio: "medium",
      deadline: "2026-04-22",
      who: "m3",
      comments: [],
      ts: Date.now(),
    },
    {
      id: "t4",
      msId: "ms2",
      title: "Onboarding Flow",
      desc: "Wizard für neue User",
      status: "todo",
      prio: "medium",
      deadline: "2026-06-10",
      who: "m1",
      comments: [],
      ts: Date.now(),
    },
  ],
};
async function loadD() {
  try {
    const r = await window.storage.get(KEY);
    return r ? JSON.parse(r.value) : defaultData;
  } catch {
    return defaultData;
  }
}
async function saveD(d) {
  try {
    await window.storage.set(KEY, JSON.stringify(d));
  } catch {}
}
const uid = () => Math.random().toString(36).slice(2, 9);

// ─── Helpers ───────────────────────────────────────────────────────────────────
const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "short",
      })
    : "—";
const over = (d, s) => d && s !== "done" && new Date(d) < new Date();
const PRIO = {
  high: { label: "Hoch", dot: "#ef4444" },
  medium: { label: "Mittel", dot: "#f59e0b" },
  low: { label: "Niedrig", dot: "#94a3b8" },
};
const COLS = [
  { id: "todo", label: "ZU TUN", ring: "#94a3b8", bg: "#f8fafc" },
  { id: "in_progress", label: "IN ARBEIT", ring: "#6366f1", bg: "#f5f3ff" },
  { id: "done", label: "ERLEDIGT", ring: "#10b981", bg: "#f0fdf4" },
];

// ─── Styles ────────────────────────────────────────────────────────────────────
const S = {
  input: {
    width: "100%",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    fontSize: 13,
    padding: "8px 12px",
    color: "#1e293b",
    outline: "none",
    fontFamily: "inherit",
    background: "#fff",
    boxSizing: "border-box",
  },
  sel: {
    width: "100%",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    fontSize: 12,
    padding: "7px 10px",
    color: "#1e293b",
    outline: "none",
    background: "#fff",
    boxSizing: "border-box",
    fontFamily: "'DM Mono',monospace",
  },
  lbl: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.08em",
    color: "#94a3b8",
    display: "block",
    marginBottom: 5,
    fontFamily: "'DM Mono',monospace",
  },
  pill: (c, bg) => ({
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.07em",
    padding: "2px 7px",
    borderRadius: 20,
    color: c,
    background: bg,
    fontFamily: "'DM Mono',monospace",
  }),
  btn: {
    background: "#6366f1",
    border: "none",
    color: "#fff",
    padding: "8px 18px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 700,
    fontFamily: "'DM Mono',monospace",
  },
  ghost: {
    background: "transparent",
    border: "1px solid #e2e8f0",
    color: "#64748b",
    padding: "6px 12px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 11,
    fontWeight: 600,
    fontFamily: "'DM Mono',monospace",
  },
  danger: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    padding: "7px 14px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
  },
};

// ─── Avatar ────────────────────────────────────────────────────────────────────
function Av({ m, size = 26 }) {
  if (!m)
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "#e2e8f0",
        }}
      />
    );
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: m.color + "22",
        border: `2px solid ${m.color}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.38,
        fontWeight: 800,
        color: m.color,
        flexShrink: 0,
        fontFamily: "'DM Mono',monospace",
      }}
    >
      {m.name[0]}
    </div>
  );
}

// ─── Task Card ─────────────────────────────────────────────────────────────────
function Card({ task, members, milestones, onOpen }) {
  const who = members.find((m) => m.id === task.who);
  const ms = milestones.find((m) => m.id === task.msId);
  const p = PRIO[task.prio] || PRIO.medium;
  const od = over(task.deadline, task.status);
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData("tid", task.id)}
      onClick={() => onOpen(task)}
      style={{
        background: "#fff",
        border: "1px solid #e8edf2",
        borderRadius: 10,
        padding: "13px 14px",
        cursor: "pointer",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        transition: "box-shadow .15s,transform .15s",
        userSelect: "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.09)";
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
        e.currentTarget.style.transform = "none";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#0f172a",
            lineHeight: 1.4,
            flex: 1,
          }}
        >
          {task.title}
        </span>
        <Av m={who} />
      </div>
      {task.desc && (
        <p
          style={{
            fontSize: 11,
            color: "#94a3b8",
            margin: "6px 0 0",
            lineHeight: 1.5,
          }}
        >
          {task.desc.slice(0, 70)}
          {task.desc.length > 70 ? "…" : ""}
        </p>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          marginTop: 10,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: p.dot,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 10,
            color: "#64748b",
            fontFamily: "'DM Mono',monospace",
          }}
        >
          {p.label}
        </span>
        {ms && <span style={S.pill("#7c3aed", "#ede9fe")}>◈ {ms.title}</span>}
        {task.deadline && (
          <span
            style={S.pill(
              od ? "#dc2626" : "#64748b",
              od ? "#fef2f2" : "#f1f5f9",
            )}
          >
            {od ? "⚠ " : ""}
            {fmt(task.deadline)}
          </span>
        )}
        {task.comments.length > 0 && (
          <span
            style={{
              fontSize: 10,
              color: "#94a3b8",
              marginLeft: "auto",
              fontFamily: "'DM Mono',monospace",
            }}
          >
            💬 {task.comments.length}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Task Modal ────────────────────────────────────────────────────────────────
function TaskModal({ task, members, milestones, onClose, onSave, onDelete }) {
  const [f, setF] = useState({ ...task });
  const [cmt, setCmt] = useState("");
  const [author, setAuthor] = useState(members[0]?.name || "");
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  function addCmt() {
    if (!cmt.trim()) return;
    setF((p) => ({
      ...p,
      comments: [
        ...p.comments,
        { id: uid(), author, text: cmt.trim(), date: Date.now() },
      ],
    }));
    setCmt("");
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.4)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backdropFilter: "blur(2px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          width: "100%",
          maxWidth: 580,
          maxHeight: "88vh",
          overflow: "auto",
          boxShadow: "0 24px 60px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            padding: "20px 24px 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#94a3b8",
              fontFamily: "'DM Mono',monospace",
            }}
          >
            AUFGABE BEARBEITEN
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 20,
              color: "#94a3b8",
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: "16px 24px 24px" }}>
          <input
            value={f.title}
            onChange={(e) => set("title")(e.target.value)}
            style={{ ...S.input, fontSize: 16, fontWeight: 600 }}
            placeholder="Titel"
          />
          <textarea
            value={f.desc}
            onChange={(e) => set("desc")(e.target.value)}
            rows={3}
            style={{ ...S.input, resize: "vertical", marginTop: 10 }}
            placeholder="Beschreibung…"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginTop: 14,
            }}
          >
            {[
              {
                lbl: "STATUS",
                el: (
                  <select
                    value={f.status}
                    onChange={(e) => set("status")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="todo">Zu Tun</option>
                    <option value="in_progress">In Arbeit</option>
                    <option value="done">Erledigt</option>
                  </select>
                ),
              },
              {
                lbl: "PRIORITÄT",
                el: (
                  <select
                    value={f.prio}
                    onChange={(e) => set("prio")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="high">Hoch</option>
                    <option value="medium">Mittel</option>
                    <option value="low">Niedrig</option>
                  </select>
                ),
              },
              {
                lbl: "DEADLINE",
                el: (
                  <input
                    type="date"
                    value={f.deadline || ""}
                    onChange={(e) => set("deadline")(e.target.value)}
                    style={S.sel}
                  />
                ),
              },
              {
                lbl: "ZUGEWIESEN",
                el: (
                  <select
                    value={f.who || ""}
                    onChange={(e) => set("who")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="">— keiner —</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ),
              },
              {
                lbl: "MILESTONE",
                el: (
                  <select
                    value={f.msId || ""}
                    onChange={(e) => set("msId")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="">— keiner —</option>
                    {milestones.map((ms) => (
                      <option key={ms.id} value={ms.id}>
                        {ms.title}
                      </option>
                    ))}
                  </select>
                ),
              },
            ].map(({ lbl, el }) => (
              <div key={lbl}>
                <label style={S.lbl}>{lbl}</label>
                {el}
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 24,
              borderTop: "1px solid #f1f5f9",
              paddingTop: 20,
            }}
          >
            <label style={S.lbl}>KOMMENTARE ({f.comments.length})</label>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginBottom: 12,
              }}
            >
              {f.comments.map((c) => (
                <div
                  key={c.id}
                  style={{
                    background: "#f8fafc",
                    borderRadius: 8,
                    padding: "10px 12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#6366f1",
                      }}
                    >
                      {c.author}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        color: "#94a3b8",
                        fontFamily: "'DM Mono',monospace",
                      }}
                    >
                      {new Date(c.date).toLocaleString("de-DE", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "#374151", margin: 0 }}>
                    {c.text}
                  </p>
                </div>
              ))}
              {f.comments.length === 0 && (
                <p
                  style={{
                    fontSize: 12,
                    color: "#cbd5e1",
                    fontFamily: "'DM Mono',monospace",
                  }}
                >
                  Noch keine Kommentare.
                </p>
              )}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <select
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                style={{ ...S.sel, width: 120, flexShrink: 0 }}
              >
                {members.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
              <input
                value={cmt}
                onChange={(e) => setCmt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCmt()}
                style={{ ...S.input, flex: 1 }}
                placeholder="Kommentar…"
              />
              <button
                onClick={addCmt}
                style={{ ...S.btn, padding: "8px 14px" }}
              >
                →
              </button>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 20,
              paddingTop: 16,
              borderTop: "1px solid #f1f5f9",
            }}
          >
            <button onClick={() => onDelete(f.id)} style={S.danger}>
              Löschen
            </button>
            <button onClick={() => onSave(f)} style={S.btn}>
              Speichern
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Add Task Modal ────────────────────────────────────────────────────────────
function AddModal({ members, milestones, defaultStatus, onClose, onAdd }) {
  const [f, setF] = useState({
    title: "",
    desc: "",
    status: defaultStatus || "todo",
    prio: "medium",
    deadline: "",
    who: "",
    msId: milestones[0]?.id || "",
  });
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.4)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backdropFilter: "blur(2px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          width: "100%",
          maxWidth: 480,
          boxShadow: "0 24px 60px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            padding: "20px 24px 0",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#94a3b8",
              fontFamily: "'DM Mono',monospace",
            }}
          >
            NEUE AUFGABE
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 20,
              color: "#94a3b8",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: "16px 24px 24px" }}>
          <input
            value={f.title}
            onChange={(e) => set("title")(e.target.value)}
            style={S.input}
            placeholder="Aufgabentitel *"
            autoFocus
          />
          <textarea
            value={f.desc}
            onChange={(e) => set("desc")(e.target.value)}
            rows={2}
            style={{ ...S.input, resize: "vertical", marginTop: 10 }}
            placeholder="Beschreibung…"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginTop: 12,
            }}
          >
            {[
              {
                lbl: "PRIORITÄT",
                el: (
                  <select
                    value={f.prio}
                    onChange={(e) => set("prio")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="high">Hoch</option>
                    <option value="medium">Mittel</option>
                    <option value="low">Niedrig</option>
                  </select>
                ),
              },
              {
                lbl: "DEADLINE",
                el: (
                  <input
                    type="date"
                    value={f.deadline}
                    onChange={(e) => set("deadline")(e.target.value)}
                    style={S.sel}
                  />
                ),
              },
              {
                lbl: "ZUGEWIESEN",
                el: (
                  <select
                    value={f.who}
                    onChange={(e) => set("who")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="">— keiner —</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ),
              },
              {
                lbl: "MILESTONE",
                el: (
                  <select
                    value={f.msId}
                    onChange={(e) => set("msId")(e.target.value)}
                    style={S.sel}
                  >
                    <option value="">— keiner —</option>
                    {milestones.map((ms) => (
                      <option key={ms.id} value={ms.id}>
                        {ms.title}
                      </option>
                    ))}
                  </select>
                ),
              },
            ].map(({ lbl, el }) => (
              <div key={lbl}>
                <label style={S.lbl}>{lbl}</label>
                {el}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 18,
            }}
          >
            <button
              onClick={() =>
                f.title.trim() &&
                onAdd({ ...f, id: uid(), comments: [], ts: Date.now() })
              }
              style={S.btn}
            >
              Erstellen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Milestones View ───────────────────────────────────────────────────────────
function MilestonesView({ data, setData }) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", dueDate: "" });
  const setF = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  function startAdd() {
    setForm({ title: "", dueDate: "" });
    setEditing(null);
    setAdding(true);
  }
  function startEdit(ms) {
    setForm({ title: ms.title, dueDate: ms.dueDate });
    setEditing(ms.id);
    setAdding(true);
  }
  function save() {
    if (!form.title.trim()) return;
    if (editing)
      setData((d) => ({
        ...d,
        milestones: d.milestones.map((ms) =>
          ms.id === editing ? { ...ms, ...form } : ms,
        ),
      }));
    else
      setData((d) => ({
        ...d,
        milestones: [...d.milestones, { id: uid(), ...form }],
      }));
    setAdding(false);
    setEditing(null);
  }
  function del(id) {
    if (!window.confirm("Milestone löschen?")) return;
    setData((d) => ({
      ...d,
      milestones: d.milestones.filter((ms) => ms.id !== id),
    }));
  }
  function getStats(msId) {
    const t = data.tasks.filter((t) => t.msId === msId);
    const done = t.filter((t) => t.status === "done").length;
    return {
      total: t.length,
      done,
      pct: t.length ? Math.round((done / t.length) * 100) : 0,
    };
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            Milestones & Epics
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94a3b8" }}>
            Große Ziele mit Fortschritt tracken
          </p>
        </div>
        <button onClick={startAdd} style={S.btn}>
          + Neuer Milestone
        </button>
      </div>

      {adding && (
        <div
          style={{
            background: "#f8fafc",
            border: "2px solid #6366f1",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <label style={S.lbl}>
            {editing ? "MILESTONE BEARBEITEN" : "NEUER MILESTONE"}
          </label>
          <div
            style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}
          >
            <input
              value={form.title}
              onChange={(e) => setF("title")(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
              style={{ ...S.input, flex: "1 1 200px" }}
              placeholder="Titel *"
              autoFocus
            />
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setF("dueDate")(e.target.value)}
              style={{ ...S.sel, flex: "0 0 160px" }}
            />
            <button onClick={save} style={S.btn}>
              Speichern
            </button>
            <button
              onClick={() => {
                setAdding(false);
                setEditing(null);
              }}
              style={S.ghost}
            >
              Abbruch
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {data.milestones.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "60px 0",
              color: "#cbd5e1",
              fontSize: 13,
              fontFamily: "'DM Mono',monospace",
              border: "2px dashed #e2e8f0",
              borderRadius: 12,
            }}
          >
            Noch keine Milestones.
            <br />
            Klick auf "+ Neuer Milestone" um loszulegen.
          </div>
        )}
        {data.milestones.map((ms) => {
          const s = getStats(ms.id);
          const od = ms.dueDate && new Date(ms.dueDate) < new Date();
          const tasks = data.tasks.filter((t) => t.msId === ms.id);
          return (
            <div
              key={ms.id}
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
              }}
            >
              <div style={{ padding: "16px 20px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#0f172a",
                      flex: 1,
                    }}
                  >
                    ◈ {ms.title}
                  </span>
                  {ms.dueDate && (
                    <span
                      style={S.pill(
                        od ? "#dc2626" : "#7c3aed",
                        od ? "#fef2f2" : "#ede9fe",
                      )}
                    >
                      {od ? "⚠ " : ""}
                      {fmt(ms.dueDate)}
                    </span>
                  )}
                  <button onClick={() => startEdit(ms)} style={S.ghost}>
                    ✏ Bearbeiten
                  </button>
                  <button
                    onClick={() => del(ms.id)}
                    style={{ ...S.danger, padding: "5px 10px" }}
                  >
                    × Löschen
                  </button>
                </div>
                <div
                  style={{
                    marginTop: 14,
                    background: "#f1f5f9",
                    borderRadius: 6,
                    height: 8,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${s.pct}%`,
                      height: "100%",
                      background: s.pct === 100 ? "#10b981" : "#6366f1",
                      borderRadius: 6,
                      transition: "width .4s ease",
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      color: "#94a3b8",
                      fontFamily: "'DM Mono',monospace",
                    }}
                  >
                    {s.done}/{s.total} Tasks erledigt
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: s.pct === 100 ? "#10b981" : "#6366f1",
                      fontFamily: "'DM Mono',monospace",
                    }}
                  >
                    {s.pct}%
                  </span>
                </div>
              </div>
              {tasks.length > 0 && (
                <div
                  style={{
                    borderTop: "1px solid #f1f5f9",
                    padding: "10px 20px 14px",
                  }}
                >
                  {tasks.map((t) => {
                    const COL = COLS.find((c) => c.id === t.status);
                    const p = PRIO[t.prio] || PRIO.medium;
                    const who = data.members.find((m) => m.id === t.who);
                    return (
                      <div
                        key={t.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "6px 0",
                          borderBottom: "1px solid #f8fafc",
                        }}
                      >
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: p.dot,
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            flex: 1,
                            fontSize: 12,
                            color: "#374151",
                            fontWeight: 500,
                          }}
                        >
                          {t.title}
                        </span>
                        <span style={S.pill(COL.ring, "#f8fafc")}>
                          {COL.label}
                        </span>
                        {who && <Av m={who} size={20} />}
                        <span
                          style={{
                            fontSize: 10,
                            color: over(t.deadline, t.status)
                              ? "#dc2626"
                              : "#94a3b8",
                            fontFamily: "'DM Mono',monospace",
                            minWidth: 40,
                            textAlign: "right",
                          }}
                        >
                          {fmt(t.deadline)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Members View ──────────────────────────────────────────────────────────────
function MembersView({ data, setData }) {
  const [name, setName] = useState("");
  const COLORS = [
    "#6366f1",
    "#f43f5e",
    "#10b981",
    "#f59e0b",
    "#06b6d4",
    "#8b5cf6",
    "#84cc16",
  ];
  function add() {
    if (!name.trim()) return;
    setData((d) => ({
      ...d,
      members: [
        ...d.members,
        {
          id: uid(),
          name: name.trim(),
          color: COLORS[d.members.length % COLORS.length],
        },
      ],
    }));
    setName("");
  }
  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "24px" }}>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}
        >
          Team Mitglieder
        </h2>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94a3b8" }}>
          Wer arbeitet an diesem Projekt?
        </p>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          style={{ ...S.input, flex: 1 }}
          placeholder="Name eingeben…"
          autoFocus
        />
        <button onClick={add} style={S.btn}>
          + Hinzufügen
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {data.members.map((m) => {
          const tasks = data.tasks.filter((t) => t.who === m.id);
          const done = tasks.filter((t) => t.status === "done").length;
          return (
            <div
              key={m.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: "14px 16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
              }}
            >
              <Av m={m} size={40} />
              <div style={{ flex: 1 }}>
                <div
                  style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}
                >
                  {m.name}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#94a3b8",
                    fontFamily: "'DM Mono',monospace",
                    marginTop: 2,
                  }}
                >
                  {tasks.length} Tasks · {done} erledigt
                </div>
              </div>
              <button
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    members: d.members.filter((x) => x.id !== m.id),
                  }))
                }
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#fca5a5",
                  fontSize: 20,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(null);
  const [view, setView] = useState("board");
  const [openTask, setOpenTask] = useState(null);
  const [addStatus, setAddStatus] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    loadD().then(setData);
  }, []);
  useEffect(() => {
    if (!data) return;
    saveD(data);
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1200);
    return () => clearTimeout(t);
  }, [data]);

  if (!data)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          background: "#f8fafc",
          color: "#94a3b8",
          fontFamily: "'DM Mono',monospace",
          fontSize: 13,
        }}
      >
        Lade…
      </div>
    );

  function updateTask(t) {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((x) => (x.id === t.id ? t : x)),
    }));
    setOpenTask(null);
  }
  function deleteTask(id) {
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));
    setOpenTask(null);
  }
  function addTask(t) {
    setData((d) => ({ ...d, tasks: [...d.tasks, t] }));
    setAddStatus(null);
  }
  function drop(e, s) {
    const id = e.dataTransfer.getData("tid");
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === id ? { ...t, status: s } : t)),
    }));
    setDragOver(null);
  }

  const done = data.tasks.filter((t) => t.status === "done").length;
  const total = data.tasks.length;
  const od = data.tasks.filter((t) => over(t.deadline, t.status)).length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        fontFamily: "'Plus Jakarta Sans',sans-serif",
        color: "#1e293b",
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');*{box-sizing:border-box;}select option{background:#fff;}`}</style>

      {/* Header */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #e2e8f0",
          padding: "0 28px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          height: 56,
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: 800,
            color: "#0f172a",
            letterSpacing: "-0.03em",
          }}
        >
          ⬡ <span style={{ color: "#6366f1" }}>LAUNCH</span>BOARD
        </span>
        <div style={{ display: "flex", gap: 2, marginLeft: 8 }}>
          {[
            { id: "board", label: "Kanban" },
            { id: "milestones", label: "Milestones" },
            { id: "members", label: "Team" },
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              style={{
                background: view === v.id ? "#eef2ff" : "transparent",
                border: "none",
                color: view === v.id ? "#6366f1" : "#64748b",
                padding: "5px 14px",
                borderRadius: 7,
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "'DM Mono',monospace",
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 16,
            alignItems: "center",
          }}
        >
          {od > 0 && (
            <span
              style={{
                fontSize: 11,
                color: "#dc2626",
                fontFamily: "'DM Mono',monospace",
                fontWeight: 700,
              }}
            >
              ⚠ {od} überfällig
            </span>
          )}
          <span
            style={{
              fontSize: 11,
              color: "#94a3b8",
              fontFamily: "'DM Mono',monospace",
            }}
          >
            <span style={{ color: "#10b981", fontWeight: 700 }}>{done}</span>/
            {total} erledigt
          </span>
          {flash && (
            <span
              style={{
                fontSize: 10,
                color: "#10b981",
                fontFamily: "'DM Mono',monospace",
              }}
            >
              ✓ gespeichert
            </span>
          )}
        </div>
      </div>

      {/* Board */}
      {view === "board" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 16,
            padding: 20,
            height: "calc(100vh - 56px)",
            overflow: "auto",
          }}
        >
          {COLS.map((col) => {
            const tasks = data.tasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(col.id);
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => drop(e, col.id)}
                style={{
                  background: dragOver === col.id ? "#eef2ff" : col.bg,
                  border: `2px ${dragOver === col.id ? "dashed" : "solid"} ${dragOver === col.id ? "#818cf8" : "#e2e8f0"}`,
                  borderRadius: 12,
                  display: "flex",
                  flexDirection: "column",
                  transition: "all .15s",
                  minHeight: 300,
                }}
              >
                <div
                  style={{
                    padding: "14px 16px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: col.ring,
                        boxShadow: `0 0 0 3px ${col.ring}22`,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: "0.1em",
                        color: "#64748b",
                        fontFamily: "'DM Mono',monospace",
                      }}
                    >
                      {col.label}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#cbd5e1",
                        fontFamily: "'DM Mono',monospace",
                      }}
                    >
                      {tasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setAddStatus(col.id)}
                    style={{
                      background: "none",
                      border: "1px solid #e2e8f0",
                      color: "#94a3b8",
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 16,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.borderColor = "#6366f1")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.borderColor = "#e2e8f0")
                    }
                  >
                    +
                  </button>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: "4px 12px 12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    overflowY: "auto",
                  }}
                >
                  {tasks.map((t) => (
                    <Card
                      key={t.id}
                      task={t}
                      members={data.members}
                      milestones={data.milestones}
                      onOpen={setOpenTask}
                    />
                  ))}
                  {tasks.length === 0 && (
                    <div
                      style={{
                        textAlign: "center",
                        color: "#cbd5e1",
                        fontSize: 11,
                        paddingTop: 28,
                        fontFamily: "'DM Mono',monospace",
                      }}
                    >
                      Hier hinziehen
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "milestones" && (
        <MilestonesView data={data} setData={setData} />
      )}
      {view === "members" && <MembersView data={data} setData={setData} />}

      {openTask && (
        <TaskModal
          task={openTask}
          members={data.members}
          milestones={data.milestones}
          onClose={() => setOpenTask(null)}
          onSave={updateTask}
          onDelete={deleteTask}
        />
      )}
      {addStatus && (
        <AddModal
          members={data.members}
          milestones={data.milestones}
          defaultStatus={addStatus}
          onClose={() => setAddStatus(null)}
          onAdd={addTask}
        />
      )}
    </div>
  );
}
