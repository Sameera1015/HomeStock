# HomeStock

## Overview

HomeStock is a responsive household inventory frontend built with React and Vite. It provides a shared workspace for tracking household stock, managing household members, recording stock and member activities, and editing a browser-local profile.

The frontend is currently completed. Backend development has not started, and the application does not yet connect to a server or database.

## Problem Statement

Households often manage groceries and essential supplies across messages, notes, or separate shopping lists. This makes it difficult to know what is available, who changed the inventory, and which family members have access to the shared list.

HomeStock addresses this by providing a single frontend workspace for household stock management, inventory updates, member roles, and recent household activity.

## Objectives

- Display household stock in a clear, searchable inventory view.
- Support adding, editing, removing, and adjusting stock items.
- Provide an organized Household view for members and invitations.
- Support frontend-only member roles and Admin management actions.
- Show recent household activity with stock and member updates.
- Provide responsive navigation for desktop and mobile layouts.

## Implemented Frontend Features

### Authentication and Profiles

- Login and registration forms with basic validation.
- Browser-local registered profile storage.
- Profile name editing.
- Immediate Dashboard welcome-name updates.
- Logout functionality.
- Change Password marked as Coming Soon.

### Dashboard

- Stock item, household member, and category summary counts.
- Quick actions for inventory, household, and history.
- Recently added stock items.
- Stock category summary.
- Latest household activity preview.

### Stock Management

- Inventory search and category filtering.
- Add and edit stock item forms.
- Stock item deletion.
- Quantity increase and decrease controls.
- Existing item validation and navigation behavior.

### Household Management

- Household member listing with names, available emails, and roles.
- Local household invitation preparation and invitation-code copy behavior.
- Member removal using a custom confirmation dialog.
- Promote Member to Admin using a custom confirmation dialog.
- Multiple Admin support in the frontend state.
- Regular members do not see Admin management actions.
- No Remove Admin or demotion behavior.

### Notifications and Confirmation

- Reusable custom confirmation dialog.
- Reusable timed toast notifications.
- Feedback for stock actions and household member removal/promotion.
- No native `alert()` or `confirm()` dialogs for implemented actions.

### History

- Stock added, updated, removed, and quantity activity entries.
- Member added, removed, and promoted-to-Admin activity entries.
- Natural-language activity descriptions.
- Activity date and time display.
- Newest-first ordering.
- Initial display of 10 records with Load More batches of 10.

### Layout and Responsiveness

- Shared authenticated workspace layout.
- Desktop sidebar and mobile hamburger navigation.
- Responsive Dashboard, inventory, household, history, auth, and profile layouts.

## Technologies Used

- React 19
- React DOM 19
- React Router DOM 7
- Vite 8
- JavaScript with JSX
- CSS
- Browser `localStorage`
- Oxlint

The frontend does not currently use a UI component library or additional runtime dependencies.

## Project Folder Structure

```text
FiggaCloud/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── ToastProvider.jsx
│   │   │   └── WorkspaceLayout.jsx
│   │   ├── context/
│   │   │   └── StockContext.jsx
│   │   ├── data/
│   │   │   └── demoInventory.js
│   │   ├── pages/
│   │   │   ├── AddItem.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── History.jsx
│   │   │   ├── Household.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ProfileSettings.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Stock.jsx
│   │   ├── utils/
│   │   │   ├── activity.js
│   │   │   ├── householdProfile.js
│   │   │   └── userProfile.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── backend/
    └── (not started)
```

## Installation

### Prerequisites

- Node.js
- npm

### Setup

```powershell
cd frontend
npm install
```

## Running the Frontend

Start the Vite development server:

```powershell
cd frontend
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Frontend Commands

Build the production frontend:

```powershell
cd frontend
npm run build
```

Run the configured linter:

```powershell
cd frontend
npm run lint
```

Preview the production build locally:

```powershell
cd frontend
npm run preview
```

## Current Limitations

- No backend server has been implemented.
- MongoDB is not integrated.
- Authentication is frontend-only and does not verify real passwords securely.
- Stock items, member roles, invitations, and History are temporary frontend state.
- Some data and profile information may reset or remain browser-local after refresh.
- Change Password is a disabled Coming Soon feature.
- Household invitations are prepared locally and do not send emails or join users through a server.
- Browser `localStorage` is not a secure account or data management system.

## Future Enhancements

- Add a Node.js and Express backend.
- Integrate MongoDB for persistent household, stock, member, profile, and History data.
- Implement secure registration and login.
- Add password hashing and password reset/change functionality.
- Add authenticated API routes and server-side role authorization.
- Implement real household invitations and member joining.
- Persist notifications, household preferences, and activity records.
- Add server-side validation and synchronized updates across household members.
