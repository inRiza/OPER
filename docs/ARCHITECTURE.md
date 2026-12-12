# Oper architecture

Oper runs as a single Next.js application. The interface and route handlers live in the same workspace. The simulated catalog, search rules, and AI helper functions come from two TypeScript packages used by the app.

| Workspace | Responsibility |
| --- | --- |
| [`oper-fe`](../oper-fe/) | React interface, Next.js route handlers, maps, and demo state stored in the browser. |
| [`oper-be`](../oper-be/) | Categories, areas, schedules, the simulated catalog, and service filtering rules. |
| [`oper-agent`](../oper-agent/) | Query parsing, recommendations, draft generation, rate checks, and the rule-based fallback. |

## How search works

1. The `/api/search` route turns what the user wrote into filters, using either the rule engine or an OpenAI model.
2. The search agent filters the catalog in the browser by category, area, and any other available filters. Results are ordered by approximate distance and take the user's saved providers into account.
3. The `/api/agent` route builds a recommendation from the candidates sent by the interface. Each number in the recommendation refers to the matching service card and map pin.
4. From a result card, the user can open the profile, start a chat, or tap **Pesan sekarang** (Order now). The agent can also prepare a question for up to three providers the user selects.

Rates on cards are starting rates. Rate details, units, and terms are shown in the packages on the service profile. Opening hours come from the schedules in the catalog.

## Route handlers

| Route | Purpose |
| --- | --- |
| `POST /api/search` | Parses a query into search filters. |
| `POST /api/agent` | Builds cited recommendations for the search agent. |
| `POST /api/assistant` | Answers questions based on the service data on screen. |
| `POST /api/need-card` | Tidies a need into a card the user can review. |
| `POST /api/services/draft` | Prepares a draft service profile and packages. |

## Data and third-party services

- Conversations, preferences, orders, and demo catalog changes are stored in `localStorage`. The initial data comes from the [simulated catalog](../oper-be/src/seed.ts). Shared storage and cross-device communication are planned.
- [Leaflet](https://leafletjs.com/) renders maps from [OpenStreetMap](https://www.openstreetmap.org/copyright). [OSRM](https://project-osrm.org/) calculates routes. When GPS is enabled, route requests may include the user's coordinates. Provider pins use approximate locations, and movement on the order screen is simulated.
- The OpenAI integration is optional. The rule engine handles AI features when the model is turned off or the API key is empty. The draft flow masks recognizable contact patterns before sending input to the model. Rate amounts are checked in the final recommendation text.

## Target architecture for the final (planned)

The final build replaces browser storage with shared persistence. This section describes the plan, not the current prototype.

| Concern | Plan | Ticket |
| --- | --- | --- |
| Data | Neon Postgres for users, services, needs, conversations, messages, quotes, jobs, payments and reviews | BE-01 |
| Identity | Auth.js sessions; every write route checks ownership or participation on the server | BE-03 |
| Sync | Cursor-based polling every 2–3 seconds with SWR; client-generated message IDs make retries idempotent | BE-06, FE-03 |
| Acceptance | One transaction guarded by unique indexes, so a need or quote can produce only one job | BE-08 |
| Contacts | Phone numbers leave the server only after a job is agreed, for both participants | BE-09 |
| Payments | Direct payment records, plus held and released funds in a payment-gateway sandbox | BE-13, BE-14 |
| Quality | Vitest and GitHub Actions, including concurrency, access and end-to-end tests for all ten categories | BE-21, DA-05 |

Details: [PRD](prd-oper-1.0.md#arsitektur-sistem) and [tickets](tickets/README.md).

See the [user flows](FLOWS.md) and the [guide to running the demo](../README.md#run-the-demo).
