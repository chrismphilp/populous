import type { ComponentProps } from "react";
import styles from "./GameButton.module.css";

export function GameButton({ children, ...props }: ComponentProps<"button">) {
  return (
    <button type="button" {...props} className={styles.button}>
      <span>{children}</span>
    </button>
  );
}
