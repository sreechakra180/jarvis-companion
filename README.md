# JarvisEvolved - Desktop AI Companion Client

A responsive, high-fidelity React frontend dashboard for a desktop AI companion, utilizing TypeScript, Tailwind CSS, and Shadcn UI.

# Overview
Most AI companion apps utilize basic chat screens that lack desktop integration, dashboard analytics, or clean settings interfaces. `JarvisEvolved` provides a modular React client for desktop AI agents. Built with React, Vite, and Tailwind, it integrates Shadcn UI widgets to structure dashboard views, Google OAuth screens, and chat interfaces, establishing a modern UI framework for desktop assistant software.

# Core Engineering Highlights
* **Shadcn UI Widget Grid**: Deploys modern dashboard grids displaying connection logs, assistant statuses, and controls.
* **Google OAuth Integration**: Configures client-side authentication screens (`GoogleAuth.tsx`) to manage user profiles securely.
* **Vite React TS Build System**: Optimized bundler configurations featuring strict TypeScript types across component boundaries.

# System Architecture
```mermaid
graph TD
    Client[React Frontend] --> |OAuth Token| Google[Google Authentication]
    Client --> |Manage Views| Layout[Dashboard Layout]
    Layout --> |State Updates| Widgets[Shadcn UI Widgets]
```
* **Auth Gateway**: Handles user profiles and session configurations.
* **UI Grid Layer**: Interactive dashboard components styled with Tailwind CSS.

# Tech Stack & Engineering Rationale
* **React + Vite** -> Fast-refresh local development server and optimized build outputs.
* **TypeScript** -> Guarantees type-safety across component states and API endpoints.
* **TailwindCSS + Shadcn** -> Modern, responsive design components with custom styling rules.
* **Bun Tooling** -> High-speed package locks and build executions.

# Future Expansion
* **WebSocket Integration**: Connect the frontend to a local Node.js server via WebSockets to stream voice telemetry.
* **Dynamic Theme Engines**: Add dark mode layouts matching futuristic desktop control panels.

# Developer Notes
This dashboard was built to prototype AI client interfaces. Development focused on dashboard structures and auth integrations, showing how utility-first CSS frameworks can simplify interface development.
