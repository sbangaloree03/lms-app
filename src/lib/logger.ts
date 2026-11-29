// Tiny logger: readable in dev, one JSON line per log in production
// (Vercel's log viewer can search/filter JSON logs).
type Level = "info" | "warn" | "error";
type Meta = Record<string, unknown>;

function write(level: Level, message: string, meta: Meta = {}) {
  const out = level === "error" ? console.error : console.log;
  if (process.env.NODE_ENV === "production") {
    out(JSON.stringify({ level, message, time: new Date().toISOString(), ...meta }));
  } else {
    out(`[${level.toUpperCase()}] ${message}`, meta);
  }
}

export const logger = {
  info: (msg: string, meta?: Meta) => write("info", msg, meta),
  warn: (msg: string, meta?: Meta) => write("warn", msg, meta),
  error: (msg: string, meta?: Meta) => write("error", msg, meta),
};
