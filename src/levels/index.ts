import {
  maze,
  passage,
  station,
  hotel,
  auditorium,
  village,
  club,
} from "./annexes";
import { courtyard } from "./neighborhood";
import { school, sanatorium } from "./institutions";
import { World } from "../world/world";
import { offices } from "./offices";
import { pools } from "./pools";
import { mall } from "./mall";
import { park } from "./park";
const builders = [
  offices,
  mall,
  pools,
  park,
  courtyard,
  school,
  sanatorium,
  maze,
  passage,
  station,
  hotel,
  courtyard,
  auditorium,
  auditorium,
  school,
  village,
  village,
  village,
  club,
];
export function createWorld(id: number, seed: number) {
  const w = new World(id, seed);
  builders[id](w);
  w.finish();
  return w;
}
