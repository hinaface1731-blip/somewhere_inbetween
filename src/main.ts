import { Game } from "./core/game";
const game = new Game();
if (import.meta.env.DEV && location.search === "?inspect")
  Object.assign(window, { game });
