import { Application } from "pixi.js";
import "./style.css";
import { Game } from "./game/Game";

async function bootstrap(): Promise<void> {
  const app = new Application();

  await app.init({
    background: "#151922",
    resizeTo: window,
    antialias: true,
  });

  const root = document.querySelector<HTMLDivElement>("#app");

  if (!root) {
    throw new Error("Not found html element #app");
  }

  root.appendChild(app.canvas);

  const game = new Game(app);

  game.init();
}

void bootstrap();
