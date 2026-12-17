// Stable across browsers and independent of the order in which worlds load.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const names = [
  ["Жёлтые комнаты", "Yellow Rooms"],
  ["Торговый центр", "Shopping Mall"],
  ["Бассейны", "Pools"],
  ["Парк культуры и отдыха", "Amusement Park"],
  ["Двор детства", "Childhood Courtyard"],
  ["Школа после уроков", "After School"],
  ["Санаторий", "Sanatorium"],
  ["Детский лабиринт", "Play Maze"],
  ["Подземный переход", "Underpass"],
  ["Вокзал", "Railway Station"],
  ["Бесконечная гостиница", "Endless Hotel"],
  ["Зимний город", "Winter City"],
  ["Кинотеатр", "Cinema"],
  ["Дом культуры", "Cultural Centre"],
  ["Поликлиника", "Outpatient Clinic"],
  ["Летний лагерь", "Summer Camp"],
  ["Дачный посёлок", "Summer Cottages"],
  ["Гаражи", "Garages"],
  ["Компьютерный клуб", "Internet Café"],
];
export const routes = [
  [1, 2],
  [3, 7],
  [4, 5],
  [4, 0],
  [10, 5],
  [2, 6],
  [0, 8],
  [8, 3],
  [9, 1],
  [10, 4],
  [11, 1],
  [12, 4],
  [13, 7],
  [14, 6],
  [15, 5],
  [16, 2],
  [17, 3],
  [18, 8],
  [0, 9],
];
// Rooms share edges only along matching cells. Keep both long promenades clear.
export function offices(seed: number) {
  const roll = random(seed),
    parts: { x: number; z: number; w: number; d: number }[] = [];
  for (let row = 0; row < 6; row++)
    for (let col = -3; col <= 3; col++) {
      const x = col * 6,
        z = 15 - row * 6,
        type = Math.floor(roll() * 6);
      if (col === 0 && (row === 0 || row === 5)) continue;
      if (type < 2) parts.push({ x, z, w: 0.84, d: 0.84 });
      if (type === 2 || type === 3)
        parts.push({ x: x - 1.6, z, w: 0.3, d: 4.7 });
      if (type === 3 || type === 4)
        parts.push({ x, z: z - 2, w: 3.5, d: 0.32 });
      if (type === 5 && col !== 0) parts.push({ x, z, w: 4, d: 2.1 });
    }
  return parts;
}
