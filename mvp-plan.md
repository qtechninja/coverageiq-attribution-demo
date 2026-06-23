# MVP Plan: CoverageIQ Attribution Demo

## Description
A PR coverage attribution dashboard demo showing press event timelines correlated with business metrics (traffic, leads, conversions) plus a mock HubSpot integration and automated PDF report export.

## Tech Stack
- **frontend**: React + TypeScript + TanStack Router + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Coverage Timeline — press mentions plotted on a timeline with correlated traffic/lead spikes
2. Attribution Dashboard — metrics tiles (sessions, leads, conversions) with before/after coverage deltas
3. HubSpot Integration mock — deals and contacts created within 7 days of a coverage event surfaced as attributed revenue
4. Automated Report — one-click PDF summary of coverage impact per client campaign
5. Mobile-responsive layout — full-viewport charts and navigation that collapses cleanly on mobile

## Pages
- Dashboard
- Coverage Items
- Integrations
- Reports

## API Endpoints
- GET /api/coverages
- POST /api/coverages
- GET /api/coverages/:id/attribution
- GET /api/metrics/summary
- GET /api/integrations/hubspot/deals
- GET /api/reports/:campaignId
- POST /api/reports/:campaignId/export

## Data Models
### Coverage
Fields: id, title, publication, publishedAt, url, clientId, createdAt

### MetricSnapshot
Fields: id, coverageId, date, sessions, leads, conversions, source

### Attribution
Fields: id, coverageId, dealId, dealValue, contactCount, source, windowDays, createdAt

### Client
Fields: id, name, slug, industry, createdAt
