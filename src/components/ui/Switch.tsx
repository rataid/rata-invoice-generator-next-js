import type { InputHTMLAttributes } from "react";
import styles from "./Switch.module.css";

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
};

export function Switch({ label, className, ...rest }: SwitchProps) {
  return (
    <label className={[styles.switch, className ?? ""].join(" ").trim()}>
      <input type="checkbox" role="switch" aria-label={label} {...rest} />
      <span className={styles.track} aria-hidden="true" />
    </label>
  );
}
