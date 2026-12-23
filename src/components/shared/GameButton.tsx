import type { ComponentProps } from "react";

export function GameButton({ children, ...props }: ComponentProps<"button">) {
  return (
    <button type="button" {...props} className="game-button font-pixel leading-none">
      <span>{children}</span>
    </button>
  );
}
