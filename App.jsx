import { useState } from "react";

const DAYS = ["Día A", "Día B", "Día C"];
const defaultRoutine = { "Día A": [], "Día B": [], "Día C": [] };
const emptySet = () => ({ reps: "", weight: "" });
const emptyExercise = () => ({ name: "", sets: [emptySet()] });

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

export default function GymTracker() {
  const [routine, setRoutine] = useState(() => load("gym_routine", defaultRoutine));
  const [logs, setLogs] = useState(() => load("gym_logs", []));
  const [activeTab, setActiveTab] = useState("entrenar");
  const [activeDay, setActiveDay] = useState("Día A");
  const [session, setSession] = useState(null);

  const saveRoutine = (r) => { setRoutine(r); localStorage.setItem("gym_routine", JSON.stringify(r)); };
  const saveLogs = (l) => { setLogs(l); localStorage.setItem("gym_logs", JSON.stringify(l)); };

  const addExercise = (day) => saveRoutine({ ...routine, [day]: [...routine[day], emptyExercise()] });
  const removeExercise = (day, ei) => saveRoutine({ ...routine, [day]: routine[day].filter((_, i) => i !== ei) });
  const updateExerciseName = (day, ei, name) => saveRoutine({ ...routine, [day]: routine[day].map((e, i) => i === ei ? { ...e, name } : e) });
  const addSet = (day, ei) => saveRoutine({ ...routine, [day]: routine[day].map((e, i) => i === ei ? { ...e, sets: [...e.sets, emptySet()] } : e) });
  const removeSet = (day, ei, si) => saveRoutine({ ...routine, [day]: routine[day].map((e, i) => i === ei ? { ...e, sets: e.sets.filter((_, j) => j !== si) } : e) });
  const updateRoutineSet = (day, ei, si, field, value) => saveRoutine({ ...routine, [day]: routine[day].map((e, i) => i === ei ? { ...e, sets: e.sets.map((s, j) => j === si ? { ...s, [field]: value } : s) } : e) });

  const startSession = (day) => setSession({
    day, date: new Date().toLocaleDateString("es-ES"),
    exercises: routine[day].map(ex => ({ name: ex.name, sets: ex.sets.map(() => emptySet()) }))
  });

  const updateSessionSet = (ei, si, field, value) => setSession({
    ...session, exercises: session.exercises.map((ex, i) => i === ei ? { ...ex, sets: ex.sets.map((s, j) => j === si ? { ...s, [field]: value } : s) } : ex)
  });

  const finishSession = () => { saveLogs([{ ...session, id: Date.now() }, ...logs]); setSession(null); setActiveTab("historial"); };
  const getLastSession = (day) => logs.find(l => l.day === day);

  const s = {
    app: { minHeight: "100vh", background: "#0a0a0a", color: "#f0f0f0", fontFamily: "monospace", paddingBottom: 40 },
    header: { borderBottom: "1px solid #1e1e1e", padding: "20px 20px 0" },
    tabs: { display: "flex" },
    tab: (a) => ({ background: "none", border: "none", padding: "8px 18px", color: a ? "#e8ff3a" : "#555", borderBottom: a ? "2px solid #e8ff3a" : "2px solid transparent", fontSize: 13, textTransform: "uppercase", letterSpacing: 1, cursor: "pointer", fontFamily: "monospace" }),
    content: { padding: "24px 20px 0" },
    card: { background: "#111", border: "1px solid #222", borderRadius: 8, padding: "16px", marginBottom: 12 },
    input: { background: "#1a1a1a", border: "1px solid #333", color: "#f0f0f0", padding: "7px 10px", borderRadius: 4, fontFamily: "monospace", fontSize: 13 },
    label: { color: "#444", fontSize: 11, textTransform: "uppercase" },
    tag: { background: "#1a1a1a", border: "1px solid #222", borderRadius: 4, padding: "3px 8px", fontSize: 12, color: "#aaa" },
    btnPrimary: { cursor: "pointer", border: "none", borderRadius: 6, fontFamily: "monospace", background: "#e8ff3a", color: "#0a0a0a", padding: "12px 20px", fontSize: 13, fontWeight: "bold" },
    btnGhost: { cursor: "pointer", background: "none", border: "1px solid #333", color: "#666", padding: "6px 14px", fontSize: 12, borderRadius: 6, fontFamily: "monospace" },
    btnDashed: { cursor: "pointer", background: "none", border: "1px dashed #333", color: "#555", padding: "10px", fontSize: 12, width: "100%", borderRadius: 6, fontFamily: "monospace" },
  };

  return (
    <div style={s.app}>
      <style>{`input:focus{outline:none;border-color:#e8ff3a!important;}*{box-sizing:border-box;}`}</style>
      <div style={s.header}>
        <div style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 16 }}>
          <span style={{ fontSize: 32, fontWeight: "bold", color: "#e8ff3a", letterSpacing: 3 }}>GYM</span>
          <span style={{ fontSize: 32, fontWeight: "bold", letterSpacing: 3 }}>TRACKER</span>
        </div>
        <div style={s.tabs}>
          {["entrenar", "rutina", "historial"].map(tab => (
            <button key={tab} style={s.tab(activeTab === tab)} onClick={() => setActiveTab(tab)}>{tab}</button>
          ))}
        </div>
      </div>

      <div style={s.content}>
        {activeTab === "entrenar" && !session && (
          <div>
            <p style={{ color: "#444", fontSize: 13, marginBottom: 20 }}>Selecciona el día de hoy</p>
            {DAYS.map(day => {
              const last = getLastSession(day);
              const hasEx = routine[day].length > 0;
              return (
                <div key={day} style={{ ...s.card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: "bold" }}>{day}</div>
                    <div style={{ color: "#444", fontSize: 12, marginTop: 2 }}>
                      {hasEx ? `${routine[day].length} ejercicios` : "Sin ejercicios"}
                      {last && <span> · Último: {last.date}</span>}
                    </div>
                  </div>
                  <button style={{ ...s.btnPrimary, opacity: hasEx ? 1 : 0.4 }} onClick={() => hasEx && startSession(day)}>
                    {hasEx ? "Empezar" : "Añade rutina"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "entrenar" && session && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: "bold", color: "#e8ff3a" }}>{session.day}</div>
                <div style={{ color: "#444", fontSize: 12 }}>{session.date}</div>
              </div>
              <button style={s.btnGhost} onClick={() => setSession(null)}>Cancelar</button>
            </div>
            {session.exercises.map((ex, ei) => {
              const lastEx = getLastSession(session.day)?.exercises?.[ei];
              return (
                <div key={ei} style={s.card}>
                  <div style={{ fontWeight: "bold", fontSize: 15, marginBottom: 12 }}>{ex.name}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "28px 1fr 1fr", gap: 8, marginBottom: 6 }}>
                    <span style={s.label}>Set</span><span style={s.label}>Reps</span><span style={s.label}>Kg</span>
                  </div>
                  {ex.sets.map((set, si) => (
                    <div key={si} style={{ display: "grid", gridTemplateColumns: "28px 1fr 1fr", gap: 8, marginBottom: 8, alignItems: "center" }}>
                      <span style={{ color: "#555", fontSize: 13 }}>{si + 1}</span>
                      <input style={{ ...s.input, width: "100%" }} type="number" placeholder={lastEx?.sets?.[si]?.reps || "—"} value={set.reps} onChange={e => updateSessionSet(ei, si, "reps", e.target.value)} />
                      <input style={{ ...s.input, width: "100%" }} type="number" placeholder={lastEx?.sets?.[si]?.weight || "—"} value={set.weight} onChange={e => updateSessionSet(ei, si, "weight", e.target.value)} />
                    </div>
                  ))}
                  {lastEx && <div style={{ color: "#2a2a2a", fontSize: 11, marginTop: 6 }}>Última: {lastEx.sets.map((s, i) => `S${i+1}: ${s.reps||"?"}r×${s.weight||"?"}kg`).join(" · ")}</div>}
                </div>
              );
            })}
            <button style={{ ...s.btnPrimary, width: "100%", padding: 14, marginTop: 8 }} onClick={finishSession}>✓ Guardar sesión</button>
          </div>
        )}

        {activeTab === "rutina" && (
          <div>
            <div style={{ display: "flex", marginBottom: 20 }}>
              {DAYS.map(day => <button key={day} style={s.tab(activeDay === day)} onClick={() => setActiveDay(day)}>{day}</button>)}
            </div>
            {routine[activeDay].map((ex, ei) => (
              <div key={ei} style={s.card}>
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <input style={{ ...s.input, flex: 1 }} value={ex.name} placeholder="Nombre del ejercicio" onChange={e => updateExerciseName(activeDay, ei, e.target.value)} />
                  <button style={s.btnGhost} onClick={() => removeExercise(activeDay, ei)}>✕</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "28px 1fr 1fr 24px", gap: 6, marginBottom: 6 }}>
                  <span style={s.label}>Set</span><span style={s.label}>Reps</span><span style={s.label}>Kg ref.</span><span></span>
                </div>
                {ex.sets.map((set, si) => (
                  <div key={si} style={{ display: "grid", gridTemplateColumns: "28px 1fr 1fr 24px", gap: 6, marginBottom: 6, alignItems: "center" }}>
                    <span style={{ color: "#555", fontSize: 12 }}>{si + 1}</span>
                    <input style={{ ...s.input, width: "100%" }} type="number" placeholder="Reps" value={set.reps} onChange={e => updateRoutineSet(activeDay, ei, si, "reps", e.target.value)} />
                    <input style={{ ...s.input, width: "100%" }} type="number" placeholder="Kg" value={set.weight} onChange={e => updateRoutineSet(activeDay, ei, si, "weight", e.target.value)} />
                    <button style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 16 }} onClick={() => removeSet(activeDay, ei, si)}>−</button>
                  </div>
                ))}
                <button style={{ ...s.btnGhost, marginTop: 4 }} onClick={() => addSet(activeDay, ei)}>+ Serie</button>
              </div>
            ))}
            <button style={s.btnDashed} onClick={() => addExercise(activeDay)}>+ Añadir ejercicio</button>
          </div>
        )}

        {activeTab === "historial" && (
          <div>
            {logs.length === 0 && <p style={{ color: "#444", fontSize: 13 }}>Aún no hay sesiones guardadas.</p>}
            {logs.map((log, li) => (
              <div key={log.id} style={s.card}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: 18, fontWeight: "bold", color: "#e8ff3a" }}>{log.day}</span>
                  <span style={{ color: "#444", fontSize: 12 }}>{log.date}</span>
                </div>
                {log.exercises.map((ex, ei) => (
                  <div key={ei} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: "bold", marginBottom: 6 }}>{ex.name}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {ex.sets.map((set, si) => <span key={si} style={s.tag}>S{si+1}: {set.reps||"—"}r × {set.weight||"—"}kg</span>)}
                    </div>
                  </div>
                ))}
                <button style={{ background: "none", border: "none", color: "#333", fontSize: 11, cursor: "pointer", padding: 0 }} onClick={() => saveLogs(logs.filter((_, i) => i !== li))}>Eliminar</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
