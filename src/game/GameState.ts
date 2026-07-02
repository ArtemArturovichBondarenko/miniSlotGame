import type { GameConfig } from "./types/slot.types";

export class GameState {
  private balance: number;

  private currentWin = 0;

  public constructor(private readonly gameConfig: GameConfig) {
    this.balance = gameConfig.balance;
  }

  public getBalance(): number {
    return this.balance;
  }

  public getBet(): number {
    return this.gameConfig.bet;
  }

  public getCurrentWin(): number {
    return this.currentWin;
  }

  public canSpin(): boolean {
    return this.balance >= this.gameConfig.bet;
  }

  public placeBet(): boolean {
    if (!this.canSpin()) {
      return false;
    }

    this.balance -= this.gameConfig.bet;
    this.currentWin = 0;

    return true;
  }

  public addWin(amount: number): void {
    this.currentWin = amount;
    this.balance += amount;
  }
}
