import { Box } from './Box';
import styles from './NotesBox.module.css';

export function NotesBox({ title, text }: { title: string; text: string }) {
  return (
    <Box className={styles.notes}>
      <h4 className={styles.title}>{title}</h4>
      {text}
    </Box>
  );
}
