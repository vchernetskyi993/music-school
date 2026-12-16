declare global {
  interface Window {
    __fakeMic: {
      tone: (frequency: number) => void;
      silence: () => void;
    };
  }
}

/**
 * Runs in the page (via `page.addInitScript`), so it must stay self-contained.
 * Replaces the microphone with an oscillator stream that is silent until `tone` is called.
 */
export function installFakeMic() {
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const destination = context.createMediaStreamDestination();
  gain.gain.value = 0;
  oscillator.connect(gain).connect(destination);
  oscillator.start();

  navigator.mediaDevices.getUserMedia = async () => destination.stream;

  window.__fakeMic = {
    tone(frequency) {
      oscillator.frequency.value = frequency;
      // Loud enough to pass the app's `detector.minVolumeDecibels = -15`.
      gain.gain.value = 0.8;
    },
    silence() {
      gain.gain.value = 0;
    },
  };
}
