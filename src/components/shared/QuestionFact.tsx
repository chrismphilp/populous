import type { Question } from "@/quiz/questions";
import { IconName, PixelIcon } from "./PixelIcon";

type QuestionFactProps = { question: Question };

export function QuestionFact({ question }: QuestionFactProps) {
  return (
    <p
      className="mx-auto text-balance text-center font-sans text-base leading-[1.45] font-medium text-ink
        small-results:text-[clamp(12px,3.75vw,14px)] small-results:leading-snug low:leading-tight
        short:text-[clamp(12px,3.75vw,13px)] phone-landscape:text-[12px]"
    >
      <span className="mr-1.5 inline-block align-[-2px] text-accent">
        <PixelIcon name={IconName.Star} size={14} />
      </span>
      <strong className="text-teal">Did you know? </strong>
      {question.fact}
    </p>
  );
}
