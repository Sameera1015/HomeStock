# HomeStock Frontend

## Overview

HomeStock is a responsive React frontend for household stock management. The application currently includes inventory browsing and management, household member management, role controls, profile settings, confirmation dialogs, toast notifications, and household activity history.

This repository currently contains only the frontend. Backend integration is pending, so authentication, stock, members, roles, and history are not connected to a server or MongoDB.

## Technologies

- React 19
- React DOM 19
- React Router DOM 7
- Vite 8
- JavaScript and JSX
- CSS
- Oxlint
- Browser `localStorage` for the current frontend-only profile data

## Prerequisites

- Node.js
- npm

## Installation

From the frontend directory:

```powershell
npm install
```

## Development

Start the Vite development server:

```powershell
npm run dev
```

## Production Build

Create a production build:

```powershell
npm run build
```

## Lint

Run the configured frontend linter:

```powershell
npm run lint
```
