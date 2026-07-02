export type GridPosition = [column: number, row: number];

export interface GameConfig {
  rows: number;
  columns: number;
  bet: number;
  balance: number;
}

export interface SlotSymbol {
  id: string;
  type: string;
  payout?: Record<string, number>;
}

export interface Payline {
  id: number;
  positions: GridPosition[];
}

export interface WinningLine {
  payline: number;
  symbol: string;
  count: number;
  positions: GridPosition[];
}

export interface SpinWin {
  amount: number;
  lines?: WinningLine[];
  scatterCount?: number;
  bonusTriggered?: boolean;
}

export interface SpinResult {
  id: number;
  matrix: string[][];
  win: SpinWin;
}

export interface SlotGameData {
  gameConfig: GameConfig;
  symbols: SlotSymbol[];
  paylines: Payline[];
  spins: SpinResult[];
}
