# Seismic Visualizer - Earthquake Focal Mechanisms

## Overview

This is a web-based 3D visualization application for earthquake focal mechanisms and moment tensors. The application fetches real-time earthquake data from the USGS (United States Geological Survey) API and renders interactive 3D visualizations of seismic events, including "beach ball" diagrams that represent the fault plane orientations and stress patterns of earthquakes.

The application provides an educational and scientific tool for understanding earthquake mechanics by visualizing:
- Recent earthquakes with magnitude 5.5 and above
- Moment tensor data and focal mechanisms
- 3D geological cross-sections showing subsurface fault structures
- Principal stress axes (tension, pressure, and null axes)
- Nodal plane orientations

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript running in a single-page application (SPA) architecture.

**3D Rendering**: The application uses React Three Fiber (R3F) as a declarative wrapper around Three.js for WebGL-based 3D graphics. This choice enables:
- Component-based 3D scene composition
- React's state management for 3D objects
- Performance optimization through React's reconciliation
- Easy integration with the React ecosystem

**UI Framework**: Combines Radix UI primitives with Tailwind CSS for a modern, accessible interface. Radix provides unstyled, accessible components while Tailwind handles styling with utility classes.

**State Management**: Uses a minimal approach with React's built-in hooks (useState, useEffect) for component-local state. The application also includes Zustand stores for game-like features (suggesting this may have been adapted from a game template).

**Styling**: Tailwind CSS configured with a custom design system featuring:
- Dark mode support via CSS custom properties
- HSL-based color system for consistent theming
- Custom border radius and spacing scales

### Backend Architecture

**Server Framework**: Express.js running on Node.js with TypeScript in ESM (ES Module) mode.

**API Design**: RESTful API structure acting as a proxy/aggregator for USGS earthquake data:
- `/api/earthquakes/recent` - Fetches and filters recent earthquakes with moment tensors
- `/api/earthquakes/:eventId` - Retrieves detailed event data including moment tensor information

The backend serves as a middleware layer between the frontend and external USGS API, providing:
- Data filtering and transformation
- Error handling and validation
- Simplified interface for frontend consumption

**Development Server**: Vite in middleware mode for development, providing:
- Hot module replacement (HMR)
- Fast refresh for React components
- Optimized development builds
- GLSL shader support for advanced 3D graphics

**Production Build**: Uses esbuild for server bundling and Vite for client bundling, creating optimized production assets.

### Data Storage Solutions

**Database ORM**: Drizzle ORM configured for PostgreSQL, though currently the application uses an in-memory storage implementation (`MemStorage` class) for user data.

**Database Schema**: Minimal schema with a users table supporting basic authentication structure (username/password). This suggests the application may have been scaffolded from a template with authentication features not yet fully implemented.

**Migration Strategy**: Drizzle Kit configured to generate migrations from schema definitions with a push-based deployment model (`db:push` command).

**Data Source**: Primary data comes from external USGS earthquake API rather than local database storage. The application fetches real-time seismic data on demand.

### External Dependencies

**USGS Earthquake API**: 
- Primary external dependency for earthquake data
- Provides GeoJSON format responses with seismic event details
- Includes moment tensor data for significant earthquakes (M5.5+)
- No authentication required (public API)

**Neon Database**: 
- PostgreSQL-compatible serverless database service
- Configured via `@neondatabase/serverless` package
- Connection managed through DATABASE_URL environment variable
- Currently not actively used but infrastructure is in place

**Three.js Ecosystem**:
- `@react-three/fiber` - React renderer for Three.js
- `@react-three/drei` - Helper components and abstractions
- `@react-three/postprocessing` - Visual effects and rendering enhancements

**Build Tools**:
- Vite for frontend bundling with React plugin
- esbuild for server-side bundling
- TypeScript for type checking across the stack
- PostCSS with Tailwind for CSS processing

**UI Component Libraries**:
- Radix UI - Comprehensive set of accessible, unstyled components
- Lucide React - Icon library
- Framer Motion - Animation library for UI transitions
- cmdk - Command palette component

**Type Safety**: 
- Shared TypeScript types between client and server via `@shared` path alias
- Zod schemas for runtime validation (integrated with Drizzle)
- Path aliases configured for clean imports (`@/` for client, `@shared/` for shared code)