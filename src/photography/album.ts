export type Photo = { stamp: number; id: number; blob: Blob };
function album<T>(operation: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const req = indexedDB.open("between-album", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("photos", { keyPath: "stamp" });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction("photos", "readwrite");
      const item = operation(tx.objectStore("photos"));
      tx.oncomplete = () => {
        db.close();
        resolve(item.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export const photos = () => album<Photo[]>((s) => s.getAll());
export const removePhoto = (stamp: number) => album((s) => s.delete(stamp));
export function dateLabel() {
  return (
    new Intl.DateTimeFormat("ru", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
      .format(new Date())
      .slice(0, 6) + "2007"
  );
}
export async function shoot(
  canvas: HTMLCanvasElement,
  id: number,
  retro: boolean,
) {
  const c = document.createElement("canvas");
  c.width = canvas.width;
  c.height = canvas.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(canvas, 0, 0);
  if (retro) {
    ctx.font = "bold " + c.height * 0.036 + "px monospace";
    ctx.fillStyle = "#ffae48";
    ctx.shadowColor = "#43210d";
    ctx.shadowBlur = 3;
    ctx.textAlign = "right";
    ctx.fillText(dateLabel(), c.width * 0.961, c.height * 0.945);
  }
  const blob = await new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject()), "image/png"),
  );
  await album((s) => s.put({ stamp: Date.now(), id, blob }));
}
