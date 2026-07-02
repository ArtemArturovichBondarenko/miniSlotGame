import { Container, Graphics, Rectangle, Text } from "pixi.js";

export class SpinButton {
  public readonly view = new Container();

  private readonly width = 220;
  private readonly height = 64;

  private readonly background = new Graphics();

  private readonly label = new Text({
    text: "SPIN",
    style: {
      fontFamily: "Arial",
      fontSize: 24,
      fontWeight: "bold",
      fill: "#ffffff",
    },
  });

  private isDisabled = false;

  constructor(private readonly onClick: () => void) {
    this.view.eventMode = "static";
    this.view.cursor = "pointer";

    this.view.hitArea = new Rectangle(0, 0, this.width, this.height);

    this.label.anchor.set(0.5);
    this.label.x = this.width / 2;
    this.label.y = this.height / 2;

    this.view.addChild(this.background, this.label);

    this.draw();

    this.view.on("pointertap", this.handlePointerTap);
  }

  public setDisabled(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    this.view.cursor = isDisabled ? "default" : "pointer";

    this.draw();
  }

  public setLabel(text: string): void {
    this.label.text = text;
  }

  private handlePointerTap = (): void => {
    if (this.isDisabled) {
      return;
    }

    this.onClick();
  };

  private draw(): void {
    const backgroundColor = this.isDisabled ? "#4d5666" : "#d35400";

    this.background
      .clear()
      .roundRect(0, 0, this.width, this.height, 12)
      .fill(backgroundColor)
      .stroke({
        color: "#ffffff",
        width: 2,
      });
  }
}
