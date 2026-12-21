import { Button } from '@/components/ui/Button';
import { Section } from './Section';
import styles from './NumberForm.module.css';

interface Props {
  documentNumber: string | null;
  blocked: boolean;
  generating: boolean;
  onGenerate: () => void;
}

export function NumberForm({ documentNumber, blocked, generating, onGenerate }: Props) {
  return (
    <Section title="4. Generate number">
      {documentNumber ? (
        <div className={styles.number}>{documentNumber}</div>
      ) : (
        <>
          <Button variant="primary" disabled={blocked || generating} onClick={onGenerate}>
            {generating ? 'Generating...' : 'Generate number'}
          </Button>
          <div className={styles.hint}>Last step. Download stays disabled until the document has a number.</div>
        </>
      )}
    </Section>
  );
}
