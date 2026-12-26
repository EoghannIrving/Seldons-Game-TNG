/**
 * Decides when to save: no more often than every few seconds, and never two at once.
 */
export class SaveScheduler {
  private dirty = false;
  private running: Promise<void> | null = null;
  private lastStarted = -Infinity;

  constructor(
    private readonly save: () => Promise<void>,
    private readonly intervalMs: number,
    private readonly now: () => number = () => Date.now()
  ) {}

  /** The game has changed since it was last saved. */
  markDirty(): void {
    this.dirty = true;
  }

  /** Call regularly: saves if there is something to save and enough time has passed. */
  tick(): void {
    if (this.dirty && !this.running && this.now() - this.lastStarted >= this.intervalMs) {
      void this.start();
    }
  }

  /** Save now, after any save already under way. */
  async flush(): Promise<void> {
    while (this.running) await this.running;
    if (this.dirty) await this.start();
  }

  private start(): Promise<void> {
    this.dirty = false;
    this.lastStarted = this.now();
    this.running = this.save().finally(() => {
      this.running = null;
    });
    return this.running;
  }
}
