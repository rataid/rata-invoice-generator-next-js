import styles from './Watermarks.module.css';

const ROWS = 12;
const COLUMNS = 3;
const TILES = Array.from({ length: ROWS * COLUMNS }, (_, i) => ({
  left: 1.5 + (i % COLUMNS) * 34.3,
  top: 3 + Math.floor(i / COLUMNS) * 8.15,
}));

export function PreviewMark() {
  return (
    <div className={styles.preview} aria-hidden="true">
      {TILES.map((t, i) => (
        <img key={i} src="/marks/preview.svg" alt="" className={styles.tile} style={{ left: `${t.left.toFixed(1)}%`, top: `${t.top.toFixed(2)}%` }} />
      ))}
    </div>
  );
}

export function LogoMark({ src }: { src: string }) {
  return (
    <div className={styles.logo} aria-hidden="true">
      <img src={src} alt="" />
    </div>
  );
}
