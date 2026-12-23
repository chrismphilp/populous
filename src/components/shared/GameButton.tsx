import type { ComponentProps } from "react";

export function GameButton({ children, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="game-button font-pixel text-[clamp(33px,4.6svh,44px)] leading-none"
    >
      <span
        className="flex h-[clamp(58px,7.8svh,78px)] min-w-[clamp(216px,29svh,287px)] items-center
          justify-center gap-[.38em] bg-[#edc35b] px-[.92em] pb-1.5 [&_svg]:size-[.56em]
          tiny:h-12 tiny:min-w-[182px] tiny:px-5 tiny:text-[29px] phone-landscape:h-11"
      >
        {children}
      </span>
    </button>
  );
}
