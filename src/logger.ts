export class Logger {
  private readonly _prefix = "[GNOME Audio Mixer]: ";

  info(message: string): void {
    process.stderr.write(this._prefix + message + "\n");
  }

  warn(message: string): void {
    console.warn(this._prefix + message);
  }

  error(message: string, error?: unknown): void {
    if (error === undefined) {
      console.error(this._prefix + message);
    } else {
      console.error(this._prefix + message, error);
    }
  }
}

export const logger = new Logger();
