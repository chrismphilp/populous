import { formatNumber } from "@/quiz/format";
import { GamePhase } from "@/quiz/model";
import { maximumScore } from "@/quiz/rules";
import { Globe } from "./scene/Globe";
import { GameButton } from "./shared/GameButton";
import { IconName, PixelIcon } from "./shared/PixelIcon";
import styles from "./Landing.module.css";

type LandingProps = {
  count: number;
  onStart: () => void;
};

export function Landing({ count, onStart }: LandingProps) {
  return (
    <section className={styles.landing}>
      <header>
        <h1 className={styles.logo}>Populous</h1>
        <p className={styles.tagline}>
          <PixelIcon name={IconName.Star} size={14} />
          The daily population quiz
          <PixelIcon name={IconName.Star} size={14} />
        </p>
      </header>
      <Globe phase={GamePhase.Landing} />
      <footer>
        <GameButton onClick={onStart}>
          <PixelIcon name={IconName.Play} />
          Start Game
        </GameButton>
        <p className={styles.details}>
          {count} questions <span>•</span> {formatNumber(maximumScore(count))} points
        </p>
      </footer>
    </section>
  );
}
