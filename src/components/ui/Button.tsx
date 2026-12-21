import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "danger";
  size?: "md" | "sm";
};

export function Button({ variant = "default", size = "md", type = "button", className, ...rest }: ButtonProps) {
  const cls = [styles.button, styles[variant], size === "sm" ? styles.sm : "", className ?? ""].join(" ").trim();
  return <button type={type} className={cls} {...rest} />;
}
