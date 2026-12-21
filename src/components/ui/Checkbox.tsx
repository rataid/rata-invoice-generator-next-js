import type { InputHTMLAttributes } from "react";
import styles from "./Checkbox.module.css";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
};

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={[styles.checkbox, className ?? ""].join(" ").trim()}>
      <input type="checkbox" {...rest} />
      <span>{label}</span>
    </label>
  );
}
