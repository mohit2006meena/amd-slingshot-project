"use client";
import { useState } from "react";
import Spinner from "./Spinner";

const EMPTY = { name: "", age: "", symptoms: "", medicalHistory: "" };

export default function PatientModal({ initialData, onClose, onSave, onAnalyze }) {
  const isEdit = !!initialData;
  const [formData, setFormData] = useState(initialData ? { ...initialData } : EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (field, val) => {
    setFormData(p => ({ ...p, [field]: val }));
    setErrors(p => ({ ...p, [field]: null }));
  };

  const validate = () => {
    const e = {};
    if (!formData.name?.trim()) e.name = "Full name is required.";
    if (!formData.age || Number(formData.age) <= 0 || Number(formData.age) > 150) e.age = "Enter a valid age (1–150).";
    if (!formData.symptoms?.trim()) e.symptoms = "Primary symptoms must be documented.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onSave(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="glass-panel modal-content">
        <h2 className="headline-lg" style={{ marginBottom: '0.5rem' }}>
          {isEdit ? 'Edit Patient Record' : 'New Patient Intake'}
        </h2>
        <p className="body-md" style={{ marginBottom: '2.5rem' }}>
          {isEdit
            ? 'Update the patient record below. Changes are saved immediately.'
            : 'Complete the intake form to register the patient and trigger AI triage assessment.'}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="p-name">Full Name</label>
            <input
              id="p-name"
              className="form-input"
              placeholder="e.g. Alexander Fleming"
              value={formData.name}
              onChange={e => set('name', e.target.value)}
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className="form-error" role="alert">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-age">Patient Age</label>
            <input
              id="p-age"
              type="number"
              className="form-input"
              placeholder="e.g. 45"
              value={formData.age}
              onChange={e => set('age', e.target.value)}
              min="1" max="150"
              aria-invalid={!!errors.age}
            />
            {errors.age && <span className="form-error" role="alert">{errors.age}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-symptoms">Primary Symptoms Log</label>
            <textarea
              id="p-symptoms"
              className="form-input"
              rows="4"
              placeholder="A detailed clinical description of the patient's presenting symptoms..."
              value={formData.symptoms}
              onChange={e => set('symptoms', e.target.value)}
              aria-invalid={!!errors.symptoms}
            />
            {errors.symptoms && <span className="form-error" role="alert">{errors.symptoms}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-history">Medical History Overview <span className="body-md">(Optional)</span></label>
            <textarea
              id="p-history"
              className="form-input"
              rows="3"
              placeholder="Preexisting conditions, allergies, medications, past procedures..."
              value={formData.medicalHistory}
              onChange={e => set('medicalHistory', e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '3rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Discard
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><Spinner size={18} />&nbsp;{isEdit ? 'Saving...' : 'AI Triage in progress...'}</> : (isEdit ? 'Save Changes' : 'Process & Analyze')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
