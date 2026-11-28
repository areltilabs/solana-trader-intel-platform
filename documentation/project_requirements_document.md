# Project Requirements Document: solana-trader-intel-platform

## 1. Project Overview

The solana-trader-intel-platform is a full-stack Next.js 15 starter template designed to serve as the frontend foundation for a memecoin analysis and automated trading ecosystem on Solana. Out of the box, it provides secure user authentication, a protected interactive dashboard, a rich component library, and a type-safe database layer—all powered by modern TypeScript and Tailwind CSS. While it doesn’t implement Solana-specific trading logic yet, it gives you a battle-tested scaffold so you can focus entirely on plugging in the “Twin-Turbine” backend services (Rust execution engine and Python AI advisor) and Web3 wallet integrations.

This platform is being built to accelerate development of a production-grade trading interface that can ingest high-frequency data, present real-time signals and charts, manage user preferences, and execute trades via Solana protocols. Key objectives include: delivering a secure, responsive UI; enabling live data streams through WebSockets or gRPC-Web; enforcing end-to-end type safety; and establishing a scalable monorepo-ready architecture that can be extended with advanced AI-driven insights.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (v1)
- **User Authentication**: Email/password sign-up, sign-in, sign-out via Better Auth library. Basic session management.  
- **Dashboard Shell**: Protected dashboard page with static JSON mock data to be replaced by live feeds.  
- **UI Component Library**: Built with React 18, shadcn/ui, and Tailwind CSS (dark gradient theme with neon accents).  
- **Type-Safe Persistence**: Drizzle ORM integration with PostgreSQL for user data (profiles, filter presets, trade history).  
- **Real-Time Layer Stub**: Placeholder code for WebSocket or gRPC-Web connection and a global Zustand store.  
- **Containerization**: Docker + docker-compose configuration for the frontend service.  
- **Project Structure**: `/app`, `/components`, `/lib`, `/db` directories scaffolded for expansion.

### Out-of-Scope (Phase 2+)
- **Wallet-Based Authentication**: Sign-In With Solana (SIWS) and on-chain wallet sessions.  
- **Live Data Feeds**: Actual integration with Rust execution engine, Python AI advisor, NATS, or Solana RPC.  
- **Trading Execution Logic**: Jupiter swaps, Jito bundles, orderbook interactions.  
- **Advanced Analytics DB**: ClickHouse for tick data and Redis for real-time state management.  
- **AI Advisor UI**: OrbAdvisor overlays, Zer0 Score calculation display.  
- **Comprehensive Testing**: Full integration and E2E test suites (basic Jest setup only).

## 3. User Flow

A new user lands on the marketing homepage (future build) and clicks “Sign Up.” They enter their email and password and confirm via email link. Once authenticated, they’re redirected to the protected dashboard. The left sidebar shows navigation links (Dashboard, Token Scanner, Portfolio, Settings). The main area displays mock token data, price charts, and an alerts panel. A placeholder “Connect Wallet” button sits in the header for later Solana wallet integration.

As the user explores, they click “Token Scanner” and see a virtualized list of tokens powered by static JSON. They filter by volume and market cap presets. Selecting a token opens a detail page with a larger chart and an orderbook placeholder. Meanwhile, the global Zustand store would handle real-time updates once the WebSocket connection is live. They can navigate to “Settings” to manage API keys, update profile information stored in the PostgreSQL database, and log out securely.

## 4. Core Features

- **Authentication Module**  
  • Email/password sign-up, sign-in, sign-out (Better Auth)  
  • Session handling and protected routes  

- **Dashboard & Navigation**  
  • Protected `/dashboard` route with sidebar navigation  
  • Mock data panels for portfolio overview and alerts  

- **Token Scanner**  
  • Virtualized token list component  
  • Filter presets and search input  

- **UI Component Library**  
  • shadcn/ui primitives extended via `/components/ui`  
  • Themed charts, panels, buttons, modals  

- **Database Layer**  
  • Drizzle ORM schema for PostgreSQL  
  • User profiles, settings, saved filters  

- **Real-Time Communication Stub**  
  • WebSocket/gRPC-Web manager placeholder  
  • Global Zustand store for state updates  

- **Containerization & Configuration**  
  • Dockerfile and docker-compose.yml  
  • .env management for secrets  

## 5. Tech Stack & Tools

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript  
- **UI & Styling**: shadcn/ui component library, Tailwind CSS (JIT mode)  
- **Authentication**: Better Auth (email/password sessions)  
- **State Management**: Zustand  
- **Real-Time Comm**: Placeholder for WebSocket or gRPC-Web  
- **Database**: Drizzle ORM + PostgreSQL (persistent user data)  
- **Containerization**: Docker, docker-compose  
- **Testing (Scaffold)**: Jest for unit tests (integration/E2E phased)  
- **Future Backends**: Rust execution engine (NATS), Python AI advisor  
- **Optional DBs**: ClickHouse (analytics), Redis (real-time state)  

## 6. Non-Functional Requirements

- **Performance**:  Initial page load ≤ 1 second (SSRed), dashboard updates < 200 ms (with mock data).  
- **Scalability**: UI must handle rendering thousands of tokens via virtualization.  
- **Security**:  
  • HTTPS-only cookies for sessions  
  • Input sanitization to prevent XSS  
  • Environment variable management for API keys  
- **Usability**:  
  • Dark mode with high-contrast neon accents  
  • Accessible components (ARIA roles)  
- **Reliability**:  
  • 99.9% uptime target  
  • Graceful error handling in UI (retry buttons)  

## 7. Constraints & Assumptions

- **Backend Availability**: Assume Solana nodes, NATS server, Rust and Python services will be available in a later phase.  
- **Wallet Integration**: SIWS and on-chain wallet sessions are deferred to Phase 2.  
- **API Rate Limits**: External API quotas (Helius, Birdeye) will require backoff logic in the client.  
- **Developer Environment**: Node.js 20+, Docker Desktop, and a Postgres instance via docker-compose.  
- **Monorepo Structure**: This codebase will live in `frontend/` of a larger monorepo alongside backend-rust/ and backend-python/.

## 8. Known Issues & Potential Pitfalls

- **WebSocket Overload**: High-frequency data streams can overwhelm the client—use msgpack or binary protocols to shrink payloads.  
- **API Rate Limits**: Without retry/backoff, calls to Solana RPC or third-party APIs may get throttled.  Suggest a client-side queue or debounce.  
- **State Management**: Poorly scoped Zustand stores could trigger unnecessary re-renders—use selectors and shallow compares.  
- **Virtualization Edge Cases**: Very tall lists (10k+ items) might experience scroll jank—ensure fixed item heights or windowing.  
- **Type Drift**: Shared types between frontend, Rust, and Python must be kept in sync—establish a `/shared` types package.  

---

This PRD lays out a clear roadmap for the AI model to generate subsequent technical documents—Tech Stack details, Frontend Guidelines, Backend Structure, App Flows, and File Structures—without ambiguity or missing information.