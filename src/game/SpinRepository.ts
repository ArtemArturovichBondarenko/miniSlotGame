import { slotGameData } from "./data/slotData";
import type { GameConfig, SpinResult } from "./types/slot.types";

export class SpinRepository {
  private currentSpinIndex = -1;

  public getGameConfig(): GameConfig {
    return slotGameData.gameConfig;
  }

  public getNextSpin(): SpinResult {
    const spins = slotGameData.spins;

    if (spins.length === 0) {
      throw new Error("JSON does not contain any spin results");
    }

    this.currentSpinIndex = (this.currentSpinIndex + 1) % spins.length;

    const nextSpin = spins[this.currentSpinIndex];

    if (!nextSpin) {
      throw new Error("Unable to find the next spin result");
    }

    return nextSpin;
  }
}
