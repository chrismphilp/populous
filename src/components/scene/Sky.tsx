import { memo } from "react";
import { preload } from "react-dom";
import { Footprints } from "./Footprints";
import { HowlingWolf } from "./HowlingWolf";
import { Moonlight } from "./Moonlight";
import { OutpostLights } from "./OutpostLights";
import { Stars } from "./Stars";
import { SurveyorLights } from "./SurveyorLights";

// CSS handles lighting so guesses and theme changes can reuse the entire landscape.
export const Sky = memo(function Sky() {
  preload("/art/cloudscape.png", { as: "image", fetchPriority: "high" });

  return (
    <div
      className="sky pixel-art pointer-events-none absolute inset-0 -z-1 overflow-hidden
        tall:[--ground:30%] phone-landscape:[--ground:12%] [&>div]:absolute"
      aria-hidden="true"
    >
      <Moonlight />
      <Stars />
      <div className="stratosphere inset-x-0 top-0 h-[min(4svh,42px)] max-[701px]:h-5" />
      <div
        className="cloudscape bottom-(--ground) h-[min(42%,29vw)] w-full bg-[url('/art/cloudscape.png')]
          bg-size-[100%_100%] bg-bottom bg-no-repeat tall:h-[min(27%,37vw)]"
      />
      <div
        className="horizon bottom-(--ground) h-[min(13%,11vw)] w-full bg-[url('/art/horizon.png')]
          bg-size-[auto_100%] bg-bottom bg-repeat-x tall:h-[9%]"
      />
      <div className="wolf-sleigh left-0 overflow-hidden" />
      <HowlingWolf />
      <Footprints />
      <div className="outpost">
        <span className="smoke" />
        <span className="smoke" />
        <span className="smoke" />
        <span className="night-sprite absolute inset-0 hidden" />
        <OutpostLights />
      </div>
      <div className="surveyor">
        <span className="night-sprite absolute inset-0 hidden" />
        <SurveyorLights />
      </div>
    </div>
  );
});
