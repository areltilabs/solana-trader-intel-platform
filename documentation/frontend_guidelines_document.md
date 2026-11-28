# Frontend Guideline Document

This document outlines the frontend architecture, design principles, and technologies used in the `solana-trader-intel-platform` project. It is written in clear, everyday language so that anyone can understand how the frontend is set up and why certain choices were made.

## 1. Frontend Architecture

We’ve built our frontend on a modern, scalable stack that balances performance and maintainability.

**Frameworks and Libraries**
- **Next.js 15 (App Router)**: Provides both Server Components (for initial data fetches) and Client Components (for interactive elements). It also handles routing, code splitting, and image optimization out of the box.
- **React 18**: Powers the UI layer with hooks, concurrent features, and a component-driven model.
- **TypeScript**: Ensures type safety across the codebase, reducing runtime errors and improving code readability.
- **Tailwind CSS + shadcn/ui**: A utility-first CSS framework paired with a set of accessible, prebuilt UI primitives to speed up styling.
- **Better Auth**: Manages user sign-up, sign-in, and sign-out flows securely. It can be extended with wallet-based authentication (Sign-In with Solana) when needed.
- **Drizzle ORM + PostgreSQL**: Handles type-safe, relational data for user profiles, saved filters, and trade histories.
- **Docker & docker-compose**: Containerize the frontend for consistent development and production environments.

**How It Supports Scalability & Maintainability**
- **Modular structure**: Clear directories (`/app`, `/components`, `/lib`, `/db`) keep code organized by feature.
- **Component-driven development**: Each UI piece lives in its own folder, making reuse and testing straightforward.
- **Server/Client boundary**: Next.js Server Components handle data loading, reducing bundle size and boosting initial load speed.
- **Type sharing**: Shared type definitions can be reused across frontend, Rust, and Python services to prevent mismatches.

## 2. Design Principles

Our design focuses on three pillars: usability, accessibility, and responsiveness.

- **Usability**: Simple interactions, clear calls-to-action (e.g., neon-accented buttons for trading actions), and consistent layouts guide users through the trading process.
- **Accessibility**: All UI elements follow ARIA guidelines, support keyboard navigation, and maintain high color contrast ratios. `shadcn/ui` components come with built-in accessibility checks.
- **Responsiveness**: Tailwind’s mobile-first utilities ensure layouts adapt from phones to widescreen monitors. Key panels collapse gracefully, and hidden menus slide in on small screens.

These principles show up in:
- Color contrast for chart lines and text
- Focus outlines on interactive elements
- Responsive grids for the dashboard and token lists

## 3. Styling and Theming

**Approach**
- We use **Tailwind CSS** (utility-first) alongside **shadcn/ui** primitives.
- For any custom CSS, we follow a lightweight **BEM-inspired** naming scheme to avoid clashes.
- No separate pre-processor—Tailwind handles nesting, variables, and dark mode.

**Theming**
- Dark mode is the default. A toggle switches to a slightly lighter theme.
- Theme variables (colors, shadows) live in `tailwind.config.js`, so adjustments are centralized.

**Visual Style**
- **Style**: Modern, cyberpunk-inspired with subtle glassmorphism overlays on key panels (slight blur and transparency). Neon accents highlight active elements.
- **Color Palette**:
  • Background Gradient: #0A0A0A → #1A1A1A
  • Primary Accent: #00FFFF (cyan)
  • Secondary Accent: #FF00FF (magenta)
  • Success: #10B981 (emerald)
  • Info: #3B82F6 (blue)
  • Neutrals: #F3F4F6 (light), #E5E7EB (mid)
  • Alerts: #EF4444 (red)

**Font**
- We use **Inter** for its clarity at small sizes and modern feel. Headings use a slightly bolder weight; body text remains regular.

## 4. Component Structure

Components live in the `/components` folder, organized by feature:
- `/components/ui/` – Base primitives from shadcn (Button, Modal, Input).
- `/components/wallet/` – WalletConnectButton, SignInWithSolana, AccountMenu.
- `/components/trading/` – QuickTradePanel, OrderbookTable, TradeHistory.
- `/components/charts/` – PriceChart (uses Web Worker), VolumeSparkline.
- `/components/advisor/` – OrbAdvisorOverlay, SignalAlert.

Why component-based? 
- **Reusability**: Build once, use everywhere (e.g., a Button always looks and acts the same).
- **Testability**: Each component has its own unit tests.
- **Maintainability**: Isolation means bug fixes in one component don’t ripple across the app.

## 5. State Management

We use **Zustand** for global state and local component state as needed.
- **Global store**: Manages user session, live market data, AI signals, and UI preferences.
- **WebSocket manager**: A service in `/lib/services` opens a socket to the backend, listens for events, and updates the Zustand store.
- **Server state**: Next.js data fetching (via Server Components or React Query) handles initial loads like user profile and saved filters.

This blend ensures real-time updates without overloading components with prop drilling or complex context trees.

## 6. Routing and Navigation

**Next.js App Router** handles routing:
- `/app/layout.tsx` defines the main layout (header, sidebar, footer).
- `/app/page.tsx` is the protected dashboard landing page.
- Dynamic routes:
  • `/app/token/[mint]/page.tsx` – Token detail view
  • `/app/trenches/page.tsx` – Scanner view

**Navigation**
- **Sidebar**: Collapsible menu with links to Dashboard, Trenches, Settings.
- **Breadcrumbs**: Show the current path (e.g., Dashboard > Token > SOL).
- Page transitions use **framer-motion** (optional) for smooth fades.

## 7. Performance Optimization

We optimize for speed and smooth UX:

- **Code Splitting & Lazy Loading**: Dynamic `import()` for heavy components like charts and trading panels.
- **Server Components**: Fetch initial data on the server to reduce client bundle sizes.
- **Web Workers**: Offload chart calculations to a worker.
- **Virtualized Lists**: Use TanStack Virtual for large token lists in the Trenches view.
- **Asset Optimization**: Next.js Image and Font Optimization, `tailwindcss-purge` removes unused styles.
- **Protocol Optimization**: Use MessagePack over WebSockets to cut payload size in half.

## 8. Testing and Quality Assurance

We maintain high frontend quality with multiple testing layers:

- **Unit Tests** (Jest + React Testing Library): Test individual components (buttons, modals), utility functions, and Zustand store logic.
- **Integration Tests**: Verify flows between components (e.g., the WebSocket manager updating the store and triggering a chart update).
- **End-to-End Tests** (Playwright): Automate critical user journeys such as:
  • Sign up / Sign in with Solana
  • Viewing the dashboard
  • Executing a trade with simulated funds
  • Checking real-time alerts
- **Linting & Formatting**: ESLint (with TypeScript rules) and Prettier enforce code style. Husky pre-commit hooks run lint and tests.
- **CI/CD**: GitHub Actions in a monorepo setup runs tests and linting on every pull request. Path-based triggers ensure only changed services are retested.

## 9. Conclusion and Overall Frontend Summary

This frontend setup delivers a solid foundation for a high-performance, real-time trading application. By combining **Next.js**, **React**, **TypeScript**, **Tailwind CSS**, and **Zustand**, we achieve a balance of speed, scalability, and developer happiness. 

Key highlights:
- **Modular, component-driven** structure for easy expansion as new trading features arrive.
- **Dark, neon-accented theme** that fits a modern trading interface.
- **Real-time data flow** with WebSockets and MessagePack, keeping traders up to date.
- **Robust testing** across unit, integration, and E2E layers.

With these guidelines, any developer—regardless of background—can understand, run, and extend the frontend. It’s ready to plug into your Twin-Turbine backend and deliver an elite Solana trading experience.