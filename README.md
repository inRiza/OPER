# Oper

![Oper demo showing service search on a map, the needs board, an offer card, and order status.](docs/screenshots/oper-demo.gif)

**Find services nearby and keep the agreement in one conversation.**

Oper helps residents, students, and small businesses find everyday services such as laundry, moving help, and repairs. Describe what you need in plain language, compare rates and service areas, then contact a provider. If nothing in the catalog fits, post a request on the **Sekitar** (Nearby) board so providers can offer to help.

The prototype uses the areas around **ITB Ganesha and Jatinangor** as its example.

**Try it live:** [operin.vercel.app](https://operin.vercel.app) · sign in instantly with a demo account at [operin.vercel.app/masuk?demo=sari](https://operin.vercel.app/masuk?demo=sari)

[Run locally](#run-the-demo) · [Screenshots](docs/SCREENSHOTS.md) · [Architecture](docs/ARCHITECTURE.md)

## How it works

| Step | What happens in Oper |
| --- | --- |
| **Search for a service** | The search agent shows nearby providers on a map. Each number in a recommendation links to a service card with the approximate distance and starting rate. |
| **Post a need** | A requester publishes a card with the job, area, time, and budget. Providers can respond through chat. |
| **Agree on an offer** | An offer card records the rate, schedule, and terms. The requester reviews offers and accepts the one they choose. |
| **Track the order** | **Pesan sekarang** (Order now) shows the acceptance flow and order status. A simulated route is shown for services that come to the requester. |

Providers can also draft a profile from a short description, then review and edit packages, rates, and schedules before publishing. See the [user flows](docs/FLOWS.md) for a screen-by-screen walkthrough.

## Prototype status

Search, service profiles, need cards, and the order flow can be tried with simulated data. Provider replies, phone verification, track records, and trip tracking use demo data or behavior. Changes are saved in the browser. Shared storage, verified accounts, and cross-device chat are planned. Payment happens outside Oper.

## Toward the final (in progress)

We are building toward the STACK 2026 final submission on 18 December 2026. None of the items below are claimed as done until they appear in the prototype status above.

- Shared Neon Postgres database and Auth.js accounts, so a requester and a provider on two devices can complete a real exchange.
- Atomic offer acceptance (one job per need), contact details revealed to both sides only after an offer is accepted, and server-checked job states.
- An end-to-end provider side: incoming requests, accept or decline orders, job dashboard, managing services, payment records and replies to reviews.
- An offer comparison report built from provider replies, payment recorded directly or through a payment-gateway sandbox, and reviews from confirmed jobs.
- Automated tests in CI and user testing with real providers and requesters.

Product spec: [docs/prd-oper-1.0.md](docs/prd-oper-1.0.md) (Indonesian) · Tickets: [docs/tickets/](docs/tickets/README.md)

## Run the demo

The production build is available at [https://operin.vercel.app](https://operin.vercel.app) with nothing to install. Demo accounts use the password `oper2026`. To run it on your own machine, use **Node.js 22** and **npm** from the repository root.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), choose **Coba sekarang** (Try now), and sign in with one of the demo accounts. The rule engine works out of the box. To try the Gemini models, copy [`oper-fe/.env.example`](oper-fe/.env.example) to `oper-fe/.env.local` and set `GEMINI_API_KEY` (from Google AI Studio).

| Workspace | Contents |
| --- | --- |
| [`oper-fe`](oper-fe/) | Web interface (Next.js). Serves the backend at `/api` through one catch-all route. |
| [`oper-be`](oper-be/) | Backend built with [Hono](https://hono.dev/): API routes, database, sessions, the AI agent (`src/agent`), categories, areas, and search. |

The backend can also run on its own with `npm run dev:be` (port 8787). To point the web app at it, set `OPER_API_URL=http://localhost:8787` before starting or building `oper-fe`.

## Credits

Oper is built by **Gedagedigedagedahack** for GDGoC ITB STACK 2026, Case 2 *Stronger Communities and Everyday Services*. The local exchange concept is inspired by ZonaUang (2025), and the numbered references in recommendations are inspired by [alphaXiv](https://www.alphaxiv.org/).

Maps use [OpenStreetMap](https://www.openstreetmap.org/copyright) data and routes from [OSRM](https://project-osrm.org/). ChatGPT helped edit the proposal and documentation. ImageGen was used for the proposal cover illustration. Codex helped organize the public documentation and assemble the demo GIF from Oper screenshots.
