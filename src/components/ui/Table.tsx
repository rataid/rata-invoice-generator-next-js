import type { TableHTMLAttributes } from "react";
import styles from "./Table.module.css";

export type TableProps = TableHTMLAttributes<HTMLTableElement>;

export function Table({ className, ...rest }: TableProps) {
  return <table className={[styles.table, className ?? ""].join(" ").trim()} {...rest} />;
}
