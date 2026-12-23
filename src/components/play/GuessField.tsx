import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/quiz/format";
import { PopulationScale } from "@/quiz/rules";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import type { EditGuess } from "./types";
import styles from "./GuessField.module.css";

type GuessFieldProps = {
  entry: string;
  onEdit: EditGuess;
};

export function GuessField({ entry, onEdit }: GuessFieldProps) {
  const [editing, setEditing] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const tooHigh = Number(entry) > PopulationScale.Maximum;
  const maximum = formatNumber(PopulationScale.Maximum);
  let value = entry;
  if (!editing && entry) value = formatNumber(Number(entry));

  useEffect(() => {
    if (editing) field.current?.select();
  }, [editing]);

  return (
    <label className={styles.label}>
      Your guess
      <span className={styles.field}>
        <input
          ref={field}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Your guess in people"
          aria-invalid={tooHigh}
          maxLength={maximum.length}
          placeholder={String(PopulationScale.Minimum)}
          value={value}
          onPointerDown={(event) => {
            // Keep the first tap from moving the caret after focus selects the digits.
            if (editing) return;
            event.preventDefault();
            event.currentTarget.focus();
          }}
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          onChange={(event) => onEdit(event.target.value)}
        />
        <PixelIcon name={IconName.Pencil} size={16} />
      </span>
      {tooHigh && <span role="alert">Maximum {maximum}</span>}
    </label>
  );
}
