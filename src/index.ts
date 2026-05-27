import express, { Request, Response, NextFunction } from "express";
import crypto from "crypto";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ShortenRequestBody {
  url: string;
}

// ERROR 1: ShortenResponse is missing — used below but never declared
// (removed the interface entirely)

interface AnalyticsResponse {
  count: number; // ERROR 2: wrong field name, and mismatched with usage below
}

interface UrlRecord {
  originalUrl: string;
  clicks: number;
  createdAt: Date;
}

// ─── In-memory store ──────────────────────────────────────────────────────────

const store = new Map<string, UrlRecord>();

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateShortCode(): string {
  return crypto.randomBytes(4).toString("hex");
}

// ERROR 3: return type says boolean but function returns a string in one branch
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return true;
    }
    return "invalid protocol"; // Type 'string' is not assignable to type 'boolean'
  } catch {
    return false;
  }
}

// ─── App ──────────────────────────────────────────────────────────────────────

const app = express();
app.use(express.json());

app.get("/", (_req: Request, res: Response): void => {
  res.status(200).json({ status: "ok" });
});

// ERROR 4: ShortenResponse referenced but not declared — TS2304
app.post("/shorten", (req: Request<{}, ShortenResponse, ShortenRequestBody>, res: Response): void => {
  const { url } = req.body;

  if (!url || typeof url !== "string") {
    res.status(400).json({ error: "Missing url" });
    return;
  }

  if (!isValidUrl(url)) {
    res.status(400).json({ error: "Invalid URL." });
    return;
  }

  const shortCode = generateShortCode();

  // ERROR 5: object literal has extra property 'label' not in UrlRecord — TS2353
  store.set(shortCode, {
    originalUrl: url,
    clicks: 0,
    createdAt: new Date(),
    label: "user-submitted", // Object literal may only specify known properties
  });

  res.status(201).json({ short_code: shortCode });
});

app.get("/:short_code", (req: Request<{ short_code: string }>, res: Response): void => {
  const { short_code } = req.params;

  const record = store.get(short_code);
  if (!record) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  record.clicks += 1;
  res.redirect(301, record.originalUrl);
});

// ERROR 6: parameter type mismatch — req typed as Request<{}> but destructures
// short_code which doesn't exist on empty params object — TS2339
app.get("/analytics/:short_code", (req: Request<{}>, res: Response): void => {
  const { short_code } = req.params; // Property 'short_code' does not exist on type '{}'

  const record = store.get(short_code);
  if (!record) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  // ERROR 7: AnalyticsResponse has field 'count' but we're assigning 'clicks' — TS2322
  const response: AnalyticsResponse = { clicks: record.clicks };
  res.status(200).json(response);
});

app.use((_req: Request, res: Response): void => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = parseInt(process.env.PORT ?? "3000", 10);

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});

export default app;
