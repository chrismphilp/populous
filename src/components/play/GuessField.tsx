import { formatNumber } from "@/quiz/format";
import { PopulationScale } from "@/quiz/rules";
import { IconName, PixelIcon } from "../shared/PixelIcon";
import type { EditGuess } from "./types";
import { useGuessField } from "./useGuessField";

type GuessFieldProps = {
  entry: string;
  onEdit: EditGuess;
};

export function GuessField({ entry, onEdit }: GuessFieldProps) {
  const field = useGuessField(entry, onEdit);
  const tooHigh = Number(entry) > PopulationScale.Maximum;
  const maximum = formatNumber(PopulationScale.Maximum);

  return (
    <label
      className="flex cursor-text items-center justify-center gap-[17px] font-mono text-[15px]
        leading-[1.25] font-medium text-muted small-field:gap-2.5 small-field:text-[13px]"
    >
      Your guess
      <span
        className="flex min-h-[46px] items-center gap-2.5 border-2 border-[#769e9c] bg-[#fcfcf2] px-3
          hover:border-muted focus-within:border-teal has-aria-invalid:border-[#a74631]
          small-field:gap-1 small-field:px-[7px]"
      >
        <input
          {...field}
          className="w-[13ch] text-center text-[clamp(20px,2.8svh,30px)] leading-[1.3]
            tracking-[-.04em] text-ink outline-none placeholder:text-muted
            small-field:text-[clamp(16px,5vw,20px)] shallow:max-[661px]:text-[16px]"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Your guess in people"
          aria-invalid={tooHigh}
          maxLength={maximum.length}
          placeholder={String(PopulationScale.Minimum)}
          onPointerDown={(event) => {
            // Keep the first tap from moving the caret after focus selects the digits.
            if (event.currentTarget === document.activeElement) return;
            event.preventDefault();
            event.currentTarget.focus();
          }}
          onFocus={(event) => event.currentTarget.select()}
        />
        <PixelIcon name={IconName.Pencil} size={16} />
      </span>
      {tooHigh && (
        <span
          className="absolute -top-[21px] bg-ink px-2.5 py-1 text-[13px] text-[#ffdfcd]"
          role="alert"
        >
          Maximum {maximum}
        </span>
      )}
    </label>
  );
}
