# Oper user flows

Oper brings together two ways to get a service done. Requesters can search for providers in the catalog or post a request on the **Sekitar** (Nearby) board.

## Searching for a service

1. Open **Cari** (Search) and describe what you need, for example “cari jasa print dekat Sekeloa” (a print shop near Sekeloa).
2. Browse providers on the map and in the result cards. A service profile lists packages, starting rates, schedule, and service area.
3. Choose **Chat** to ask for details, **Pesan sekarang** (Order now) to create a demo order, or **Simpan** (Save) so the provider is considered in your next search.
4. To ask several providers about availability at once, review the search agent's draft question, pick up to three providers, and approve sending it. The agent summarizes the simulated replies. The requester confirms the chosen offer themselves.

## Posting a need

1. Choose **Posting kebutuhan** (Post a need) and describe the job.
2. Check the category, area, time, and budget on the card before publishing it.
3. From the **Sekitar** board, a provider taps **Tawarkan bantuan** (Offer help). The conversation includes the referenced need.
4. The requester accepts or declines the offer with the rate and schedule agreed in chat.

## Following the job status

An accepted offer card records the agreement in the chat. The demo status controls show the job as agreed, in progress, done, and confirmed by the requester. The requester can also leave a recommendation once the job is done.

**Pesan sekarang** opens the order page. The prototype simulates the provider accepting the order and, for services that come to the user, their movement on the map. For services the user has to visit, the order page shows a route to the provider's approximate location.

## Offering a service

Providers can describe their service in everyday language. Oper prepares a draft title, packages, rates, area, and schedule to review and edit before the profile is published in the local catalog.

## Provider side: current gaps and the final plan

In the current prototype, providers reach requesters only through the **Sekitar** board. Questions and orders sent to a provider's own service do not reach a provider account, orders are accepted automatically, and payment happens outside Oper. For the final we are adding an incoming inbox, accept or decline for orders, a job dashboard, service editing and pausing, payment records and replies to reviews. See the [PRD](prd-oper-1.0.md#m14-dasbor-dan-inbox-penyedia) and [tickets](tickets/README.md). These are planned until they are listed as working in the README.

All examples in the [gallery](SCREENSHOTS.md) use simulated data. See the [architecture](ARCHITECTURE.md) for where the data comes from and how search works.
