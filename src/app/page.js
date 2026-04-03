"use client";
import { useState, useEffect, useCallback } from "react";
import Toast from "@/components/Toast";
import PatientModal from "@/components/PatientModal";
import PatientCard from "@/components/PatientCard";
import AppointmentCard from "@/components/AppointmentCard";
import AIAssistantView from "@/components/AIAssistantView";
import AIPanel from "@/components/AIPanel";

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, accent }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.5rem', background: accent, flexShrink: 0
      }}>
        {icon}
      </div>
      <div>
        <p className="label-md">{label}</p>
        <p style={{ fontSize: '2rem', fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '0.1rem' }}>
          {value}
        </p>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // Patient modal state
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  // AI Analysis state (for inline analysis on patients page)
  const [lastAnalysis, setLastAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);
  const removeToast = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  // Data fetching
  const fetchPatients = useCallback(async () => {
    try {
      const res = await fetch("/api/patients");
      if (res.ok) setPatients(await res.json());
      else addToast("Failed to load patients.", "error");
    } catch { addToast("Network error when loading patients.", "error"); }
  }, [addToast]);

  const fetchAppointments = useCallback(async () => {
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) setAppointments(await res.json());
      else addToast("Failed to load appointments.", "error");
    } catch { addToast("Network error when loading appointments.", "error"); }
  }, [addToast]);

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, [fetchPatients, fetchAppointments]);

  // ── Patient Save (Add or Edit) ──
  const handlePatientSave = async (formData) => {
    const isEdit = !!editingPatient;
    try {
      let analysis = null;

      if (!isEdit) {
        // Run AI analysis first for new patients
        setAiLoading(true);
        setLastAnalysis(null);
        const aiRes = await fetch("/api/ai/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ age: formData.age, symptoms: formData.symptoms, medicalHistory: formData.medicalHistory }),
        });
        if (aiRes.ok) {
          analysis = await aiRes.json();
          setLastAnalysis(analysis);
        }
        setAiLoading(false);
      }

      // Save patient
      const method = isEdit ? "PUT" : "POST";
      const url = isEdit ? `/api/patients/${editingPatient.id}` : "/api/patients";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        addToast(err.error || "Failed to save patient.", "error");
        return;
      }
      const savedPatient = await res.json();

      // Auto-schedule appointment for new patients
      if (!isEdit && analysis?.priority) {
        await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            patientId: savedPatient.id,
            patientName: savedPatient.name,
            date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
            priority: analysis.priority,
          }),
        });
        await fetchAppointments();
      }

      await fetchPatients();
      addToast(isEdit ? `${savedPatient.name}'s record updated.` : `${savedPatient.name} admitted & triaged.`, "success");
      setPatientModalOpen(false);
      setEditingPatient(null);
      if (!isEdit) setActiveTab("patients"); // Show results
    } catch {
      setAiLoading(false);
      addToast("Unexpected error. Please try again.", "error");
    }
  };

  // ── Patient Delete ──
  const handleDeletePatient = async (id) => {
    if (!confirm("Permanently discharge and remove this patient record?")) return;
    try {
      const res = await fetch(`/api/patients/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      addToast("Patient record discharged.", "success");
      fetchPatients();
    } catch { addToast("Failed to remove patient.", "error"); }
  };

  // ── Run AI on existing patient ──
  const handleAnalyzePatient = async (patient) => {
    setActiveTab("patients");
    setAiLoading(true);
    setLastAnalysis(null);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age: patient.age, symptoms: patient.symptoms, medicalHistory: patient.medicalHistory }),
      });
      if (!res.ok) throw new Error();
      setLastAnalysis(await res.json());
    } catch { addToast("AI analysis failed.", "error"); }
    finally { setAiLoading(false); }
  };

  // ── Appointment Cancel ──
  const handleCancelAppointment = async (id) => {
    if (!confirm("Cancel this appointment?")) return;
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (!res.ok) throw new Error();
      addToast("Appointment cancelled.", "success");
      fetchAppointments();
    } catch { addToast("Failed to cancel appointment.", "error"); }
  };

  // ── Derived stats ──
  const emergencyCount = appointments.filter(a => a.priority === "Emergency" && a.status !== "cancelled").length;
  const activeAppts = appointments.filter(a => a.status !== "cancelled").length;

  const navItems = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "patients", icon: "🏥", label: "Patient Directory" },
    { id: "appointments", icon: "📅", label: "Appointments" },
    { id: "ai", icon: "🤖", label: "AI Assistant" },
  ];

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <h1 style={{ fontFamily: "Manrope, sans-serif", fontSize: "1.4rem", fontWeight: 800, color: "var(--primary)", letterSpacing: "-0.02em" }}>
            Clinical Sanctuary
          </h1>
          <p className="body-md" style={{ marginTop: "0.3rem" }}>AI-Powered Triage Platform</p>
        </div>

        <nav className="nav-menu">
          {navItems.map(item => (
            <div
              key={item.id}
              className={`nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === "Enter" && setActiveTab(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
              {item.id === "appointments" && emergencyCount > 0 && (
                <span style={{
                  marginLeft: "auto", background: "var(--error)", color: "white",
                  borderRadius: 9999, padding: "0.1rem 0.5rem", fontSize: "0.7rem", fontWeight: 700
                }}>{emergencyCount}</span>
              )}
            </div>
          ))}
        </nav>

        <div style={{ marginTop: "auto" }}>
          <div style={{ borderTop: "1px solid rgba(194,198,212,0.2)", paddingTop: "1.5rem" }}>
            <p className="label-md">{patients.length} Patients Registered</p>
            <p className="label-md" style={{ marginTop: "0.3rem" }}>{activeAppts} Active Appointments</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content animate-fade-in" key={activeTab}>

        {/* ── Dashboard ── */}
        {activeTab === "dashboard" && (
          <div>
            <div className="header-actions">
              <div>
                <h2 className="headline-lg">Operations Dashboard</h2>
                <p className="body-md" style={{ marginTop: "0.5rem" }}>Live overview of facility status and patient activity.</p>
              </div>
              <button className="btn btn-primary" onClick={() => { setEditingPatient(null); setPatientModalOpen(true); }}>
                + New Intake
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
              <StatCard icon="🏥" label="Total Patients" value={patients.length} accent="var(--primary-fixed)" />
              <StatCard icon="📅" label="Active Appointments" value={activeAppts} accent="var(--secondary-container)" />
              <StatCard icon="🚨" label="Emergency Cases" value={emergencyCount} accent="var(--error-container)" />
              <StatCard icon="✅" label="Low Priority" value={appointments.filter(a => a.priority === "Low").length} accent="rgba(0, 108, 75, 0.15)" />
            </div>

            {/* Recent patients */}
            <h3 className="headline-sm" style={{ marginBottom: "1.5rem" }}>Recent Patients</h3>
            {patients.length === 0 ? (
              <div className="section-container" style={{ textAlign: "center" }}>
                <p className="body-md">No patients registered yet. Click "New Intake" to begin.</p>
              </div>
            ) : (
              <div className="grid-view">
                {[...patients].reverse().slice(0, 3).map(p => (
                  <PatientCard
                    key={p.id}
                    patient={p}
                    onEdit={(pat) => { setEditingPatient(pat); setPatientModalOpen(true); }}
                    onDelete={handleDeletePatient}
                    onAnalyze={handleAnalyzePatient}
                  />
                ))}
              </div>
            )}

            {/* Emergency appointments */}
            {emergencyCount > 0 && (
              <>
                <h3 className="headline-sm" style={{ margin: "3rem 0 1.5rem" }}>
                  🚨 Emergency Appointments
                </h3>
                <div className="grid-view">
                  {appointments.filter(a => a.priority === "Emergency" && a.status !== "cancelled").map(a => (
                    <AppointmentCard key={a.id} appt={a} onCancel={handleCancelAppointment} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Patients ── */}
        {activeTab === "patients" && (
          <div>
            <div className="header-actions">
              <div>
                <h2 className="headline-lg">Patient Directory</h2>
                <p className="body-md" style={{ marginTop: "0.5rem" }}>
                  Manage all patient records. Add, edit, discharge, or run AI triage.
                </p>
              </div>
              <button className="btn btn-primary" onClick={() => { setEditingPatient(null); setPatientModalOpen(true); }}>
                + New Intake
              </button>
            </div>

            {/* AI Results (shown after adding/analyzing) */}
            <AIPanel analysis={lastAnalysis} loading={aiLoading} error={null} />
            {(lastAnalysis || aiLoading) && <div style={{ height: "2rem" }} />}

            {patients.length === 0 ? (
              <div className="section-container" style={{ textAlign: "center" }}>
                <p className="body-md">No patients in the active directory. Click "+ New Intake" to register the first patient.</p>
              </div>
            ) : (
              <div className="grid-view">
                {patients.map(p => (
                  <PatientCard
                    key={p.id}
                    patient={p}
                    onEdit={(pat) => { setEditingPatient(pat); setPatientModalOpen(true); }}
                    onDelete={handleDeletePatient}
                    onAnalyze={handleAnalyzePatient}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Appointments ── */}
        {activeTab === "appointments" && (
          <div>
            <div className="header-actions">
              <div>
                <h2 className="headline-lg">Appointments</h2>
                <p className="body-md" style={{ marginTop: "0.5rem" }}>
                  All scheduled appointments, sorted by urgency. Emergency cases are highlighted.
                </p>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="section-container" style={{ textAlign: "center" }}>
                <p className="body-md">No appointments yet. Register a patient to auto-schedule via AI triage.</p>
              </div>
            ) : (
              <>
                {/* Emergency/High first */}
                {["Emergency", "High", "Medium", "Low"].map(priority => {
                  const group = appointments.filter(a => a.priority === priority);
                  if (group.length === 0) return null;
                  return (
                    <div key={priority} style={{ marginBottom: "3rem" }}>
                      <h3 className="headline-sm" style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <span className={`badge badge-${priority}`}>{priority}</span>
                        <span style={{ color: "var(--on-surface-variant)", fontWeight: 400, fontSize: "1rem" }}>
                          {group.length} appointment{group.length > 1 ? "s" : ""}
                        </span>
                      </h3>
                      <div className="grid-view">
                        {group.map(a => (
                          <AppointmentCard key={a.id} appt={a} onCancel={handleCancelAppointment} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ── AI Assistant ── */}
        {activeTab === "ai" && (
          <AIAssistantView patients={patients} addToast={addToast} />
        )}
      </main>

      {/* Toast Container */}
      <div className="toast-container" aria-live="polite">
        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
        ))}
      </div>

      {/* Patient Modal (Add / Edit) */}
      {patientModalOpen && (
        <PatientModal
          initialData={editingPatient}
          onClose={() => { setPatientModalOpen(false); setEditingPatient(null); }}
          onSave={handlePatientSave}
        />
      )}
    </div>
  );
}
