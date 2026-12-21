import type { HTMLAttributes } from "react";
import styles from "./Alert.module.css";

export type AlertProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "info" | "warning" | "error";
};

export function Alert({ variant = "info", className, ...rest }: AlertProps) {
  const role = variant === "error" ? "alert" : "status";
  return <div role={role} className={[styles.alert, styles[variant], className ?? ""].join(" ").trim()} {...rest} />;
}
