export type Signal = "green" | "yellow" | "red";

export function computeSignal(input: {
  change24hPct: number | null;
  change7dPct: number | null;
}): {
  signal: Signal;
  label: "Going up" | "Risky" | "Going down";
  beginnerLine: string;
} {
  const c24 = input.change24hPct ?? 0;
  const c7 = input.change7dPct ?? 0;

  // Simple, beginner-friendly rules:
  // Green = overall up (short + weekly not negative)
  // Red = clearly down (either strongly negative)
  // Yellow = mixed / unstable = risky
  const isGreen = c24 >= 1 && c7 >= 0;
  const isRed = c24 <= -2 || c7 <= -4;

  if (isGreen) {
    return {
      signal: "green",
      label: "Going up",
      beginnerLine: "Momentum looks positive right now.",
    };
  }

  if (isRed) {
    return {
      signal: "red",
      label: "Going down",
      beginnerLine: "Momentum looks negative right now.",
    };
  }

  return {
    signal: "yellow",
    label: "Risky",
    beginnerLine: "Signals are mixed, so risk is higher.",
  };
}
