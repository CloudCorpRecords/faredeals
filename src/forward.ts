/**
 * faredeals core: a forwarding client for the hosted
 * MCP server at https://fridayflightdeals.com/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://fridayflightdeals.com/mcp
 * and may be replaced with the FAREDEALS_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `faredeals error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://fridayflightdeals.com/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/fridayflights-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "open_friday_flight_deals",
    "title": "Friday Flight Deals",
    "description": "Open the Friday Flight Deals app, which shows the latest cheap flight deals. If you call this, do not also call get_latest_deals.",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "get_latest_deals",
    "title": "Get latest flight deals",
    "description": "Fetch the latest cheap flight deals from the Friday Flight Deals newsletter (title, url, date, summary) to answer a question about them. It shows a deals widget, so skip it if open_friday_flight_deals was already called.",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "score_flight_deal",
    "title": "Score a flight deal",
    "description": "Rate a flight price from 0 to 100 against the typical fare for that route and cabin. Use when someone asks if a fare is a good deal.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "from": {
          "type": "string",
          "enum": [
            "JFK",
            "EWR",
            "LAX",
            "SFO",
            "ORD",
            "MIA",
            "BOS",
            "IAD",
            "IAH",
            "DFW",
            "ATL",
            "SEA",
            "DEN",
            "PHX",
            "MSP",
            "LHR",
            "CDG",
            "FCO",
            "BCN",
            "MAD",
            "AMS",
            "FRA",
            "DUB",
            "LIS",
            "ATH",
            "IST",
            "KEF",
            "NRT",
            "HND",
            "ICN",
            "SIN",
            "HKG",
            "BKK",
            "TPE",
            "DEL",
            "SYD",
            "DOH",
            "DXB",
            "GRU",
            "BOG",
            "LIM",
            "SCL",
            "MEX",
            "CUN"
          ],
          "description": "Origin airport IATA code, e.g. JFK"
        },
        "to": {
          "type": "string",
          "enum": [
            "JFK",
            "EWR",
            "LAX",
            "SFO",
            "ORD",
            "MIA",
            "BOS",
            "IAD",
            "IAH",
            "DFW",
            "ATL",
            "SEA",
            "DEN",
            "PHX",
            "MSP",
            "LHR",
            "CDG",
            "FCO",
            "BCN",
            "MAD",
            "AMS",
            "FRA",
            "DUB",
            "LIS",
            "ATH",
            "IST",
            "KEF",
            "NRT",
            "HND",
            "ICN",
            "SIN",
            "HKG",
            "BKK",
            "TPE",
            "DEL",
            "SYD",
            "DOH",
            "DXB",
            "GRU",
            "BOG",
            "LIM",
            "SCL",
            "MEX",
            "CUN"
          ],
          "description": "Destination airport IATA code, e.g. LHR"
        },
        "price": {
          "type": "number",
          "description": "Round-trip price in USD"
        },
        "cabin": {
          "type": "string",
          "enum": [
            "economy",
            "business",
            "first"
          ],
          "description": "Cabin class. Defaults to economy."
        }
      },
      "required": [
        "from",
        "to",
        "price"
      ]
    }
  },
  {
    "name": "check_hidden_city_ticket",
    "title": "Check a hidden-city ticket",
    "description": "Assess the risk of hidden-city ticketing: buying a ticket to a farther airport and getting off at the layover. Returns the saving, a verdict, deal-breakers, risks and the airline's policy.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "from": {
          "type": "string",
          "enum": [
            "JFK",
            "EWR",
            "LAX",
            "SFO",
            "ORD",
            "MIA",
            "BOS",
            "IAD",
            "IAH",
            "DFW",
            "ATL",
            "SEA",
            "DEN",
            "PHX",
            "MSP",
            "LHR",
            "CDG",
            "FCO",
            "BCN",
            "MAD",
            "AMS",
            "FRA",
            "DUB",
            "LIS",
            "ATH",
            "IST",
            "KEF",
            "NRT",
            "HND",
            "ICN",
            "SIN",
            "HKG",
            "BKK",
            "TPE",
            "DEL",
            "SYD",
            "DOH",
            "DXB",
            "GRU",
            "BOG",
            "LIM",
            "SCL",
            "MEX",
            "CUN"
          ],
          "description": "Origin airport IATA code, e.g. JFK"
        },
        "to": {
          "type": "string",
          "enum": [
            "LHR",
            "CDG",
            "FRA",
            "AMS",
            "FCO",
            "MAD",
            "BCN",
            "IST",
            "DXB",
            "DOH",
            "NRT",
            "HND",
            "ICN",
            "SIN",
            "HKG",
            "BKK",
            "DEL",
            "GRU",
            "SYD"
          ],
          "description": "Hub airport where you would actually get off, e.g. LHR"
        },
        "beyond": {
          "type": "string",
          "description": "Final airport on the cheaper ticket, e.g. DUB, EDI, MAN, BRU, AMS for LHR"
        },
        "direct": {
          "type": "number",
          "description": "Price of the normal ticket to your real destination, USD"
        },
        "throwaway": {
          "type": "number",
          "description": "Price of the cheaper ticket to the airport beyond, USD"
        },
        "airline": {
          "type": "string",
          "enum": [
            "AA",
            "UA",
            "WN",
            "LH",
            "DL",
            "AS",
            "BA",
            "AF",
            "KL",
            "IB",
            "EK",
            "QR",
            "TK",
            "EI",
            "SQ",
            "CX",
            "NH",
            "JL",
            "KE",
            "AC",
            "VS",
            "IZ"
          ],
          "description": "Airline code. Defaults to IZ (other)."
        },
        "bag": {
          "type": "boolean",
          "description": "True if you would check a bag"
        },
        "round_trip": {
          "type": "boolean",
          "description": "True if the ticket is a return"
        },
        "loyalty": {
          "type": "boolean",
          "description": "True if a frequent flyer number is on the booking"
        }
      },
      "required": [
        "from",
        "to",
        "beyond",
        "direct",
        "throwaway"
      ]
    }
  },
  {
    "name": "find_route_fares",
    "title": "Find tracked fares for a route",
    "description": "Show the cheapest recent fares we track for an airport pair, by cabin, with the usual price and discount. Use when someone asks what a route costs right now.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "from": {
          "type": "string",
          "enum": [
            "JFK",
            "EWR",
            "LAX",
            "SFO",
            "ORD",
            "MIA",
            "BOS",
            "IAD",
            "IAH",
            "DFW",
            "ATL",
            "SEA",
            "DEN",
            "PHX",
            "MSP",
            "LHR",
            "CDG",
            "FCO",
            "BCN",
            "MAD",
            "AMS",
            "FRA",
            "DUB",
            "LIS",
            "ATH",
            "IST",
            "KEF",
            "NRT",
            "HND",
            "ICN",
            "SIN",
            "HKG",
            "BKK",
            "TPE",
            "DEL",
            "SYD",
            "DOH",
            "DXB",
            "GRU",
            "BOG",
            "LIM",
            "SCL",
            "MEX",
            "CUN"
          ],
          "description": "Origin airport IATA code, e.g. JFK"
        },
        "to": {
          "type": "string",
          "enum": [
            "JFK",
            "EWR",
            "LAX",
            "SFO",
            "ORD",
            "MIA",
            "BOS",
            "IAD",
            "IAH",
            "DFW",
            "ATL",
            "SEA",
            "DEN",
            "PHX",
            "MSP",
            "LHR",
            "CDG",
            "FCO",
            "BCN",
            "MAD",
            "AMS",
            "FRA",
            "DUB",
            "LIS",
            "ATH",
            "IST",
            "KEF",
            "NRT",
            "HND",
            "ICN",
            "SIN",
            "HKG",
            "BKK",
            "TPE",
            "DEL",
            "SYD",
            "DOH",
            "DXB",
            "GRU",
            "BOG",
            "LIM",
            "SCL",
            "MEX",
            "CUN"
          ],
          "description": "Destination airport IATA code, e.g. LHR"
        }
      },
      "required": [
        "from",
        "to"
      ]
    }
  },
  {
    "name": "get_premium_cabin_guide",
    "title": "Business and first class guide",
    "description": "Typical price, airlines, lounges and booking tips for business or first class to a destination such as japan, dubai, london, europe or hawaii.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "destination": {
          "type": "string",
          "enum": [
            "japan",
            "dubai",
            "london",
            "europe",
            "tokyo",
            "maldives",
            "paris",
            "thailand",
            "hawaii",
            "singapore",
            "bali"
          ],
          "description": "Destination slug, e.g. japan"
        },
        "cabin": {
          "type": "string",
          "enum": [
            "business",
            "first"
          ],
          "description": "Cabin class. Defaults to business."
        }
      },
      "required": [
        "destination"
      ]
    }
  },
  {
    "name": "get_booking_tips",
    "title": "Flight booking tips",
    "description": "Answer when to book, which day is cheapest to fly and how far ahead to buy, with data-backed tips. Optionally filter by topic keywords.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "topic": {
          "type": "string",
          "description": "Optional keywords to filter tips, e.g. cheapest day, how far in advance"
        }
      }
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `faredeals error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class FaredealsClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).FAREDEALS_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "faredeals", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): FaredealsClient {
  return new FaredealsClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new FaredealsClient(deps).callTool(name, args);
}
