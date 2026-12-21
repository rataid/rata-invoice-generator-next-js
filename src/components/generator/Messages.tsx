import { Alert } from '@/components/ui/Alert';
import styles from './Messages.module.css';

interface Props {
  error: string;
  loaded: string;
  warnings: string[];
}

export function Messages({ error, loaded, warnings }: Props) {
  if (!error && !loaded && !warnings.length) return null;
  return (
    <div className={styles.messages}>
      {error && <Alert variant="error">{error}</Alert>}
      {loaded && <Alert variant="info">{loaded}</Alert>}
      {warnings.map((w, i) => <Alert key={i} variant="warning">{w}</Alert>)}
    </div>
  );
}
