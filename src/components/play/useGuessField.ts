import { useLayoutEffect, useRef, type ChangeEvent } from "react";
import { formatNumber } from "@/quiz/format";
import type { EditGuess } from "./types";

// Count from the right so newly inserted thousands separators don't shift
// the caret off the digit being edited.
function caretPosition(value: string, trailingDigits: number) {
  let position = value.length;
  while (position > 0 && trailingDigits > 0) {
    position--;
    if (value[position] !== ",") trailingDigits--;
  }
  return position;
}

export function useGuessField(entry: string, onEdit: EditGuess) {
  const field = useRef<HTMLInputElement>(null);
  const cursor = useRef<number | null>(null);
  const value = entry && formatNumber(Number(entry));

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const caret = input.selectionStart ?? input.value.length;
    const suffix = input.value.slice(caret).replace(/\D/g, "");
    const { inputType } = event.nativeEvent as InputEvent;
    cursor.current = suffix.length;

    // Backspace or Delete next to a comma removes the adjacent digit in one press.
    const deleting = inputType === "deleteContentBackward" || inputType === "deleteContentForward";
    if (deleting && input.value.replaceAll(",", "") === entry) {
      if (inputType === "deleteContentForward") cursor.current--;
      const index = entry.length - cursor.current - 1;
      onEdit(entry.slice(0, index) + entry.slice(index + 1));
      return;
    }
    onEdit(input.value);
  }

  useLayoutEffect(() => {
    if (!field.current || cursor.current === null) return;
    const position = caretPosition(value, cursor.current);
    field.current.setSelectionRange(position, position);
    cursor.current = null;
  });

  return { ref: field, value, onChange };
}
