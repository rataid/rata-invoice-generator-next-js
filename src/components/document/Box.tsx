import type { HTMLAttributes } from 'react';
import styles from './Box.module.css';

export function Box({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={[styles.box, className ?? ''].join(' ').trim()} {...rest} />;
}
