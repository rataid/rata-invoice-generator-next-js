"use client";

import { useId, useRef } from "react";
import type { KeyboardEvent } from "react";
import styles from "./Tabs.module.css";

export type TabItem = { id: string; label: string; disabled?: boolean };

export type TabsProps = {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
};

export function Tabs({ items, value, onChange, label }: TabsProps) {
  const prefix = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent, index: number) {
    const last = items.length - 1;
    const enabled = (i: number) => !items[i].disabled;
    const step = (from: number, dir: 1 | -1) => {
      let i = from;
      do i = i === last && dir === 1 ? 0 : i === 0 && dir === -1 ? last : i + dir;
      while (!enabled(i) && i !== from);
      return i;
    };
    let next = index;
    if (e.key === "ArrowRight") next = step(index, 1);
    else if (e.key === "ArrowLeft") next = step(index, -1);
    else if (e.key === "Home") next = enabled(0) ? 0 : step(0, 1);
    else if (e.key === "End") next = enabled(last) ? last : step(last, -1);
    else return;
    e.preventDefault();
    onChange(items[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label={label} className={styles.tabs}>
      {items.map((item, i) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => { refs.current[i] = el; }}
            id={`${prefix}-${item.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            className={[styles.tab, selected ? styles.on : ""].join(" ").trim()}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
