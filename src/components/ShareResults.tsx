import { useRef } from "react";
import { useCopyResults } from "@/quiz/useCopyResults";
import { GameButton } from "./shared/GameButton";
import { IconName, PixelIcon } from "./shared/PixelIcon";

type ShareResultsProps = { text: string };

export function ShareResults({ text }: ShareResultsProps) {
  const { copy, copied, manualCopy } = useCopyResults(text);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <GameButton ref={trigger} onClick={copy} title="Copy results to clipboard" aria-live="polite">
        {copied && (
          <><PixelIcon name={IconName.Check} /> Copied!</>
        )}
        {!copied && (
          <><PixelIcon name={IconName.Copy} /> Share Results</>
        )}
      </GameButton>
      <dialog
        ref={manualCopy}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
        aria-labelledby="copy-title"
        className="m-auto w-[min(400px,92vw)] bg-transparent text-ink backdrop:bg-[#163a48a3]"
      >
        <div className="panel p-6 phone-landscape:py-4">
          <h2 id="copy-title" className="font-pixel text-[34px] leading-none">Copy results</h2>
          <p className="mt-2 text-sm">Automatic copying is unavailable. Copy the text below.</p>
          <textarea
            aria-label="Results to copy"
            className="my-4 block w-full resize-none border-2 border-line bg-cream p-2 font-mono
              text-[clamp(13px,4vw,16px)] leading-normal phone-landscape:my-3"
            value={text}
            rows={4}
            readOnly
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
          />
          <form method="dialog">
            <button className="font-mono underline underline-offset-4 hover:text-ochre">Close</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
