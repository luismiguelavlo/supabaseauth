# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 application (App Router) with React 19 and TypeScript, designed for authentication using Supabase. The project uses Tailwind CSS v4 for styling.

## Development Commands

```bash
# Start development server (runs on http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Architecture

### App Router Structure (Next.js 16)
- **App Directory**: All routes and pages are in the `app/` directory following Next.js App Router conventions
- **Root Layout**: `app/layout.tsx` defines the HTML structure with Geist font integration (Sans and Mono variants)
- **Home Page**: `app/page.tsx` contains the main landing page with Google login UI

### Styling Architecture
- **Tailwind CSS v4**: Configured with PostCSS plugin (`@tailwindcss/postcss`)
- **Global Styles**: `app/globals.css` contains root-level CSS variables and Tailwind import
- **CSS Variables**: Uses CSS custom properties for theming (background, foreground colors)
- **Dark Mode**: Automatic dark mode support via `prefers-color-scheme` media query
- **Theme System**: Inline `@theme` directive in globals.css defines theme tokens from CSS variables

### TypeScript Configuration
- **Path Aliases**: `@/*` maps to project root for cleaner imports
- **Compiler Target**: ES2017
- **Module Resolution**: Bundler mode (optimized for Next.js)
- **Strict Mode**: Enabled

## Key Files
- `next.config.ts`: Next.js configuration (currently minimal)
- `postcss.config.mjs`: PostCSS setup for Tailwind v4
- `tsconfig.json`: TypeScript compiler options with Next.js plugin

## Current Implementation
The app currently has a basic Google login button UI (not yet functional) on the home page. The authentication integration with Supabase appears to be in progress.
