import { useRef, useState } from "react";
import { GameSound, melodies } from "./sounds";

export function useSound() {
  const [muted, setMuted] = useState(false);
  const context = useRef<AudioContext | null>(null);

  function play(sound: GameSound, enabled = !muted) {
    if (!enabled || !window.AudioContext) return;
    const audio = (context.current ??= new AudioContext());
    void audio.resume();

    melodies[sound].forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.085;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = "square";
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.025, start);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.17);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 0.18);
    });
  }

  function toggleSound() {
    setMuted(!muted);
    if (muted) play(GameSound.Next, true);
  }

  return { muted, toggleSound, play };
}
