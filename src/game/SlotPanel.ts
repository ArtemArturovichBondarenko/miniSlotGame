import { Container, Graphics } from "pixi.js";

export class SlotPanel {
  public readonly view = new Container();

  private readonly padding = 18;

  public constructor(
    private readonly contentWidth: number,
    private readonly contentHeight: number,
  ) {
    this.draw();
  }

  public get contentOffset(): number {
    return this.padding;
  }

  private draw(): void {
    const panelWidth = this.contentWidth + this.padding * 2;
    const panelHeight = this.contentHeight + this.padding * 2;

    const shadow = new Graphics()
      .roundRect(8, 10, panelWidth, panelHeight, 20)
      .fill({
        color: "#05070d",
        alpha: 0.45,
      });

    const background = new Graphics()
      .roundRect(0, 0, panelWidth, panelHeight, 20)
      .fill("#1d2533")
      .stroke({
        color: "#5d6e89",
        width: 3,
      });

    const innerBorder = new Graphics()
      .roundRect(8, 8, panelWidth - 16, panelHeight - 16, 14)
      .stroke({
        color: "#334157",
        width: 2,
      });

    this.view.addChild(shadow, background, innerBorder);
  }
}
