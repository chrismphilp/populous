import { useEffect, useRef } from "react";

type QuestionBannerProps = {
  number: number;
  count: number;
  prompt: string;
};

export function QuestionBanner({ number, count, prompt }: QuestionBannerProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [number]);

  return (
    <header
      className="panel w-[min(840px,100vw-444px)] px-[26px] py-[clamp(12px,1.9svh,24px)] text-center
        max-[961px]:w-[92vw] max-[961px]:py-3.5 max-[521px]:px-[15px] short:py-[11px]
        phone-landscape:w-[min(800px,100vw-284px)] phone-landscape:px-3 phone-landscape:py-2"
    >
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-balance text-[clamp(21px,min(3.45svh,3vw),32px)] leading-[1.15] font-bold
          tracking-[-.035em] max-[521px]:text-[clamp(18px,5.4vw,23px)]
          short:max-[521px]:text-[17px]
          phone-landscape:text-[clamp(14px,2.2vw,4.9svh)]"
      >
        <span
          className="mb-2.5 flex items-center justify-center gap-3.5 font-mono font-medium
            text-[clamp(13px,1.65svh,16px)] leading-[1.1] tracking-[.09em] text-ochre uppercase
            before:h-0.5 before:w-11 before:bg-line after:h-0.5 after:w-11 after:bg-line
            max-[521px]:text-[12px] max-[321px]:gap-2 max-[321px]:before:w-7 max-[321px]:after:w-7
            short:mb-[5px] phone-landscape:text-[11px]"
        >
          Question {number} of {count}
        </span>
        <span className="grid min-h-[2lh] items-center">{prompt}</span>
      </h1>
    </header>
  );
}
