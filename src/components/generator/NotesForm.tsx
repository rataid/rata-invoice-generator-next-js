import { useId } from 'react';
import { Section } from './Section';
import styles from './NotesForm.module.css';

interface Props {
  diagnosis: string;
  notes: string;
  onDiagnosis: (value: string) => void;
  onNotes: (value: string) => void;
}

function TextArea({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <textarea id={id} className={styles.area} rows={3} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function NotesForm({ diagnosis, notes, onDiagnosis, onNotes }: Props) {
  return (
    <Section title="3. Diagnosis & Notes">
      <TextArea label="Diagnosis" value={diagnosis} placeholder="Write diagnosis..." onChange={onDiagnosis} />
      <TextArea label="Notes" value={notes} placeholder="Write notes..." onChange={onNotes} />
      <div className={styles.hint}><b>Shown in Invoice Only</b></div>
    </Section>
  );
}
