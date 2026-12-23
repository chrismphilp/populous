import { GameButton } from "./shared/GameButton";
import { IconName, PixelIcon } from "./shared/PixelIcon";

type LandingProps = {
  pending: boolean;
  onStart: () => void;
};

export function Landing({ pending, onStart }: LandingProps) {
  return (
    <section className="landing contents">
      <header>
        <h1
          className="pixel-art aspect-[162/32] w-[min(59svh,66vw,720px)] bg-[url('/art/populous.png')]
            max-w-[calc(100vw-440px)] max-[961px]:max-w-[450px]
            bg-contain bg-center bg-no-repeat text-[0px] tall:w-[min(88vw,57svh)]
            phone-landscape:w-[min(60svh,47vw)]"
        >
          Populous
        </h1>
        <p
          className="mt-[.48em] flex items-center justify-center gap-[.85em] font-mono font-medium
            text-[clamp(16px,2.35svh,26px)] leading-[1.25] tracking-[-.035em] [&_svg]:text-accent
            tall:mt-2.5 tall:text-[clamp(14px,4vw,21px)] phone-landscape:text-[13px]"
        >
          <PixelIcon name={IconName.Star} size={14} />
          The daily population quiz
          <PixelIcon name={IconName.Star} size={14} />
        </p>
      </header>
      <GameButton onClick={onStart} disabled={pending} aria-busy={pending}>
        <PixelIcon name={IconName.Play} />
        Start Game
      </GameButton>
    </section>
  );
}
