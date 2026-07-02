import { Application, Container, Text } from "pixi.js";
import { GameState } from "./GameState";
import { SlotGrid } from "./SlotGrid";
import { SlotPanel } from "./SlotPanel";
import { SpinButton } from "./SpinButton";
import type { GridPosition, SpinResult } from "./types/slot.types";
import { SpinRepository } from "./SpinRepository";

export class Game {
  private readonly rootContainer = new Container();

  private readonly spinRepository = new SpinRepository();

  private readonly gameConfig = this.spinRepository.getGameConfig();

  private readonly gameState = new GameState(this.gameConfig);

  private readonly slotGrid = new SlotGrid(
    this.gameConfig.columns,
    this.gameConfig.rows,
  );

  private readonly slotPanel = new SlotPanel(
    this.slotGrid.width,
    this.slotGrid.height,
  );

  private readonly balanceText = this.createInfoText("", 40, 88);

  private readonly betText = this.createInfoText("", 250, 88);

  private readonly winText = this.createInfoText("", 420, 88);

  private readonly resultText = new Text({
    text: "PRESS SPIN TO PLAY",
    style: {
      fontFamily: "Arial",
      fontSize: 22,
      fontWeight: "bold",
      fill: "#f3c13a",
    },
  });

  private isSpinning = false;

  private handleSpin = async (): Promise<void> => {
    if (this.isSpinning) {
      return;
    }

    const canPlaceBet = this.gameState.placeBet();

    if (!canPlaceBet) {
      this.spinButton.setDisabled(true);
      return;
    }

    this.isSpinning = true;

    this.spinButton.setDisabled(true);
    this.spinButton.setLabel("SPINNING...");

    this.setResultMessage("SPINNING...", "#aab3c5");

    this.updateHud();

    const stopSpinAnimation = this.startSpinAnimation();

    try {
      await this.waitForSpinResult();

      stopSpinAnimation();

      const nextSpin = this.spinRepository.getNextSpin();

      const highlightedPositions = this.getHighlightedPositions(nextSpin);

      this.slotGrid.render(nextSpin.matrix, highlightedPositions);

      this.gameState.addWin(nextSpin.win.amount);

      this.updateResultMessage(nextSpin);
      this.updateHud();
    } finally {
      stopSpinAnimation();

      this.isSpinning = false;

      this.spinButton.setLabel("SPIN");
      this.spinButton.setDisabled(!this.gameState.canSpin());
    }
  };

  private readonly spinButton = new SpinButton(this.handleSpin);

  public constructor(private readonly app: Application) {}

  public init(): void {
    this.app.stage.addChild(this.rootContainer);

    this.createHeader();
    this.createSlotGrid();
    this.createResultText();
    this.createSpinButton();

    this.centerGame();

    window.addEventListener("resize", this.handleWindowResize);
  }

  private handleWindowResize = (): void => {
    window.requestAnimationFrame(this.centerGame);
  };

  private centerGame = (): void => {
    const bounds = this.rootContainer.getLocalBounds();

    const screenWidth = this.app.renderer.width;
    const screenHeight = this.app.renderer.height;

    const centeredX = (screenWidth - bounds.width) / 2 - bounds.x;
    const centeredY = (screenHeight - bounds.height) / 2 - bounds.y;

    this.rootContainer.position.set(
      Math.max(16, centeredX),
      Math.max(16, centeredY),
    );
  };

  private createHeader(): void {
    const title = new Text({
      text: "MINI SLOT",
      style: {
        fontFamily: "Arial",
        fontSize: 36,
        fontWeight: "bold",
        fill: "#ffffff",
      },
    });

    title.x = 260;
    title.y = 32;

    this.updateHud();

    this.rootContainer.addChild(
      title,
      this.balanceText,
      this.betText,
      this.winText,
    );
  }

  private createSlotGrid(): void {
    const emptyMatrix = Array.from({ length: this.gameConfig.rows }, () =>
      Array.from({ length: this.gameConfig.columns }, () => ""),
    );

    const panelX = 22;
    const panelY = 116;

    this.slotPanel.view.x = panelX;
    this.slotPanel.view.y = panelY;

    this.slotGrid.view.x = panelX + this.slotPanel.contentOffset;
    this.slotGrid.view.y = panelY + this.slotPanel.contentOffset;

    this.slotGrid.render(emptyMatrix);

    this.rootContainer.addChild(this.slotPanel.view, this.slotGrid.view);
  }

  private createResultText(): void {
    this.resultText.anchor.set(0.5);

    this.resultText.x = 356;
    this.resultText.y = 525;

    this.rootContainer.addChild(this.resultText);
  }

  private createSpinButton(): void {
    this.spinButton.view.x = 246;
    this.spinButton.view.y = 554;

    this.rootContainer.addChild(this.spinButton.view);
  }

  private startSpinAnimation(): () => void {
    let frameIndex = 0;

    this.slotGrid.renderSpinningFrame(frameIndex);

    const intervalId = window.setInterval(() => {
      frameIndex += 1;

      this.slotGrid.renderSpinningFrame(frameIndex);
    }, 90);

    return () => {
      window.clearInterval(intervalId);
    };
  }

  private waitForSpinResult(): Promise<void> {
    return new Promise((resolve) => {
      window.setTimeout(resolve, 900);
    });
  }

  private updateHud(): void {
    this.balanceText.text = `BALANCE: ${this.gameState.getBalance()}`;
    this.betText.text = `BET: ${this.gameState.getBet()}`;
    this.winText.text = `WIN: ${this.gameState.getCurrentWin()}`;
  }

  private createInfoText(text: string, x: number, y: number): Text {
    const infoText = new Text({
      text,
      style: {
        fontFamily: "Arial",
        fontSize: 18,
        fontWeight: "bold",
        fill: "#aab3c5",
      },
    });

    infoText.x = x;
    infoText.y = y;

    return infoText;
  }

  private updateResultMessage(spin: SpinResult): void {
    if (spin.win.bonusTriggered) {
      this.setResultMessage(
        `BONUS TRIGGERED! WIN: ${spin.win.amount}`,
        "#f3c13a",
      );

      return;
    }

    if (spin.win.amount > 0) {
      this.setResultMessage(`WIN: ${spin.win.amount}`, "#68d391");

      return;
    }

    this.setResultMessage("NO WIN", "#aab3c5");
  }

  private setResultMessage(message: string, color: string): void {
    this.resultText.text = message;
    this.resultText.style.fill = color;
  }

  private getHighlightedPositions(spin: SpinResult): GridPosition[] {
    const linePositions =
      spin.win.lines?.flatMap((winningLine) => winningLine.positions) ?? [];

    const isScatterWin =
      spin.win.scatterCount !== undefined || spin.win.bonusTriggered === true;

    const scatterPositions = isScatterWin
      ? this.getSymbolPositions(spin.matrix, "SCATTER")
      : [];

    return [...linePositions, ...scatterPositions];
  }

  private getSymbolPositions(
    matrix: string[][],
    searchedSymbolId: string,
  ): GridPosition[] {
    const positions: GridPosition[] = [];

    for (let row = 0; row < matrix.length; row += 1) {
      for (let column = 0; column < matrix[row].length; column += 1) {
        if (matrix[row][column] === searchedSymbolId) {
          positions.push([column, row]);
        }
      }
    }

    return positions;
  }
}
