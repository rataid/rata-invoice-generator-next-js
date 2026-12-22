import { useId } from "react";
import type { SelectHTMLAttributes } from "react";
import styles from "./Select.module.css";

export type SelectOption = { value: string; label: string; hidden?: boolean };

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "children"> & {
  label: string;
  options: SelectOption[];
  hideLabel?: boolean;
};

export function Select({ label, options, hideLabel, className, ...rest }: SelectProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={hideLabel ? styles.hidden : styles.label}>{label}</label>
      <select id={id} className={[styles.select, className ?? ""].join(" ").trim()} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value} hidden={o.hidden}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
