import { useEffect, useRef } from "react";
import styles from "./QuestionBanner.module.css";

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
    <header className={`panel ${styles.banner}`}>
      <h1 tabIndex={-1} ref={heading}>
        <span>Question {number} of {count}</span>
        {prompt}
      </h1>
    </header>
  );
}
