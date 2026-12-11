# faredeals

Latest cheap flight deals, tracked route fares, fare scoring and cabin guides, rebuilt. faredeals is a local forwarding client for the hosted MCP service at fridayflightdeals.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`open_friday_flight_deals`** — Open the Friday Flight Deals app, which shows the latest cheap flight deals.
- **`get_latest_deals`** — Fetch the latest cheap flight deals from the Friday Flight Deals newsletter (title, url, date, summary) to answer a question about them.
- **`score_flight_deal`** — Rate a flight price from 0 to 100 against the typical fare for that route and cabin. Required: `from`, `to`, `price`.
- **`check_hidden_city_ticket`** — Assess the risk of hidden-city ticketing: buying a ticket to a farther airport and getting off at the layover. Required: `from`, `to`, `beyond`, `direct`, `throwaway`.
- **`find_route_fares`** — Show the cheapest recent fares we track for an airport pair, by cabin, with the usual price and discount. Required: `from`, `to`.
- **`get_premium_cabin_guide`** — Typical price, airlines, lounges and booking tips for business or first class to a destination such as japan, dubai, london, europe or hawaii. Required: `destination`.
- **`get_booking_tips`** — Answer when to book, which day is cheapest to fly and how far ahead to buy, with data-backed tips.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/faredeals mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "faredeals": {
      "command": "npx",
      "args": ["-y", "@reneturcios/faredeals", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/faredeals
docker run --rm ghcr.io/cloudcorprecords/faredeals open_friday_flight_deals '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
faredeals open_friday_flight_deals '{}'
faredeals get_latest_deals '{}'
faredeals --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `FAREDEALS_MCP_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://fridayflightdeals.com/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so faredeals sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `faredeals error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 7 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
