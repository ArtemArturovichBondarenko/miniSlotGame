import { Container, Graphics, Text } from "pixi.js";
import { getSymbolPresentation } from "./symbols/symbolPresentation";
import type { GridPosition } from "./types/slot.types";

type SymbolMatrix = string[][];

export class SlotGrid {
  public readonly view = new Container();

  private readonly cellWidth = 120;

  private readonly cellHeight = 110;

  private readonly gap = 8;

  private readonly spinningSymbols = ["A", "B", "C", "D", "WILD", "SCATTER"];

  public constructor(
    private readonly columns: number,
    private readonly rows: number,
  ) {}

  public get width(): number {
    return this.columns * this.cellWidth + (this.columns - 1) * this.gap;
  }

  public get height(): number {
    return this.rows * this.cellHeight + (this.rows - 1) * this.gap;
  }

  public renderSpinningFrame(frameIndex: number): void {
    const spinningMatrix: SymbolMatrix = Array.from(
      { length: this.rows },
      (_, row) =>
        Array.from(
          { length: this.columns },
          (_, column) =>
            this.spinningSymbols[
              (row * this.columns + column + frameIndex) %
                this.spinningSymbols.length
            ],
        ),
    );

    this.render(spinningMatrix);
  }

  public render(
    matrix: SymbolMatrix,
    highlightedPositions: GridPosition[] = [],
  ): void {
    this.view.removeChildren();

    const highlightedCells = new Set(
      highlightedPositions.map(([column, row]) => `${column}:${row}`),
    );

    for (let row = 0; row < this.rows; row += 1) {
      for (let column = 0; column < this.columns; column += 1) {
        const symbolId = matrix[row][column] ?? "";

        const isHighlighted = highlightedCells.has(`${column}:${row}`);

        const cell = this.createCell(symbolId, isHighlighted);

        cell.x = column * (this.cellWidth + this.gap);
        cell.y = row * (this.cellHeight + this.gap);

        this.view.addChild(cell);
      }
    }
  }

  private createCell(symbolId: string, isHighlighted: boolean): Container {
    const cell = new Container();

    const symbol = getSymbolPresentation(symbolId);

    const backgroundColor = isHighlighted ? "#f3c13a" : symbol.backgroundColor;

    const borderColor = isHighlighted ? "#fff4b8" : "#4d5b72";

    const textColor = isHighlighted ? "#1b1b1b" : symbol.textColor;

    const background = new Graphics()
      .roundRect(0, 0, this.cellWidth, this.cellHeight, 12)
      .fill(backgroundColor)
      .stroke({
        color: borderColor,
        width: isHighlighted ? 4 : 2,
      });

    const symbolText = new Text({
      text: symbol.label,
      style: {
        fontFamily: "Arial",
        fontSize: symbol.fontSize,
        fontWeight: "bold",
        fill: textColor,
      },
    });

    symbolText.anchor.set(0.5);
    symbolText.x = this.cellWidth / 2;
    symbolText.y = this.cellHeight / 2;

    cell.addChild(background, symbolText);

    return cell;
  }
}
