"use client";

import { useState } from "react";
import { inputClass, smallButton } from "./form";

interface PairsFieldProps {
  name: string;
  label: string;
  columns: [string, string];
  initial?: [string, string][];
}

/** A two-column table editor. The rows are submitted as JSON in one hidden field. */
export function PairsField({ name, label, columns, initial = [] }: PairsFieldProps) {
  const [rows, setRows] = useState(() => initial.map((cells, key) => ({ key, cells })));
  const [nextKey, setNextKey] = useState(initial.length);
  const edit = (i: number, col: 0 | 1, value: string) =>
    setRows((all) => all.map((r, n) => (n === i ? { ...r, cells: col ? [r.cells[0], value] : [value, r.cells[1]] } : r)));
  const move = (i: number, by: number) =>
    setRows((all) => {
      const next = [...all];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });
  return (
    <fieldset>
      <legend className="block text-xs font-bold text-[#14533E] mb-1.5">{label}</legend>
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => r.cells))} />
      <ul className="space-y-2">
        {rows.map(({ key, cells }, i) => (
          <li key={key} className="grid sm:grid-cols-[1fr_2fr_auto] gap-2 items-start">
            <input value={cells[0]} onChange={(e) => edit(i, 0, e.target.value)} maxLength={1000} placeholder={columns[0]} aria-label={`${columns[0]} ${i + 1}`} className={inputClass} />
            <textarea value={cells[1]} onChange={(e) => edit(i, 1, e.target.value)} maxLength={1000} rows={cells[1].length > 90 ? 3 : 1} placeholder={columns[1]} aria-label={`${columns[1]} ${i + 1}`} className={inputClass} />
            <div className="flex gap-1">
              <button type="button" aria-label={`Move ${label} row ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} className={smallButton}>↑</button>
              <button type="button" aria-label={`Move ${label} row ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)} className={smallButton}>↓</button>
              <button type="button" aria-label={`Remove ${label} row ${i + 1}`} onClick={() => setRows((all) => all.filter((_, n) => n !== i))} className={smallButton}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={rows.length >= 40}
        onClick={() => {
          setRows((all) => [...all, { key: nextKey, cells: ["", ""] }]);
          setNextKey((k) => k + 1);
        }}
        className={`${smallButton} mt-2`}
      >
        Add row
      </button>
    </fieldset>
  );
}
