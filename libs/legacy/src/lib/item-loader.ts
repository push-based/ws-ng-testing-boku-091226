export type ItemsCallback = (items: string[]) => void;

/** Callback-style loader, as found in older code bases. */
export class ItemLoader {
  load(callback: ItemsCallback): void {
    setTimeout(() => {
      try {
        callback(['Tripod', 'Drone', 'Tent']);
      } catch (error) {
        // a failing listener must not break the loader
        console.error('item listener failed', error);
      }
    }, 10);
  }
}
