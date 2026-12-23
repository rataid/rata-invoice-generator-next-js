import { useId } from 'react';
import { Section } from './Section';
import styles from './NotesForm.module.css';

interface Props {
  locked: boolean;
  diagnosis: string;
  notes: string;
  onDiagnosis: (value: string) => void;
  onNotes: (value: string) => void;
}

function TextArea({ label, value, placeholder, locked, onChange }: { label: string; value: string; placeholder: string; locked: boolean; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <textarea id={id} className={styles.area} rows={3} maxLength={2000} value={value} placeholder={placeholder} readOnly={locked} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function NotesForm({ locked, diagnosis, notes, onDiagnosis, onNotes }: Props) {
  return (
    <Section title="3. Diagnosis & Notes">
      <TextArea label="Diagnosis" value={diagnosis} placeholder="Write diagnosis..." locked={locked} onChange={onDiagnosis} />
      <TextArea label="Notes" value={notes} placeholder="Write notes..." locked={locked} onChange={onNotes} />
      <div className={styles.hint}><b>Shown in Invoice Only</b></div>
      {locked && <div className={styles.hint}>Saved with the document number. Not editable.</div>}
    </Section>
  );
}
