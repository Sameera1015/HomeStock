# HomeStock – Household Inventory Management System

HomeStock is a full-stack household inventory management application built using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

It provides a centralized platform where users can create or join households, manage household inventory, organize items by category, track quantities, and manage their accounts.

## Project Links

- **Live Application:** https://home-stock-zeta.vercel.app/
- **Backend:** https://homestock-backend-kw5f.onrender.com
- **GitHub Repository:** https://github.com/Sameera1015/HomeStock

## 1. Problem Statement

Managing household inventory can become difficult when household members use separate notes, messages, or shopping lists to track their supplies.

HomeStock addresses this problem by providing a shared household inventory management system. Users can create a household or join an existing household and manage household items in one centralized application.

## 2. Features and Functionality

### User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Authenticated application access.
- Change password functionality.

### Household Management
- Create a new household.
- Join an existing household using an invite code.
- Share household inventory with other members.
- Manage household information and members.

### Inventory Management
- Add household inventory items.
- Specify item names and categories.
- Enter quantities and measurement units.
- Organize and view household inventory.

### Dashboard
- View household-related information.
- Access inventory and household features.
- View relevant household information in one place.

### Profile Management
- Manage account settings.
- Change account password.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| MongoDB | Database and persistent data storage |
| MongoDB Atlas | Cloud database hosting |
| Express.js | Backend API development |
| React.js | Frontend development |
| Node.js | Server-side runtime |
| JavaScript | Application programming |
| Vite | Frontend development and build tool |
| JWT | Authentication |
| bcrypt | Password hashing |
| Git and GitHub | Version control and source code management |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 4. Application Architecture

HomeStock follows a client-server architecture using the MERN stack.

```text
                 USER
                   |
                   v
            REACT FRONTEND
                (Vite)
                   |
                   | HTTP API Requests
                   v
           EXPRESS.JS BACKEND
              (Node.js)
                   |
                   | Database Operations
                   v
                MONGODB
             (MongoDB Atlas)
```

### Frontend – React.js

The frontend provides the user interface for registration, login, dashboard access, household management, inventory operations, and profile settings.

### Backend – Node.js and Express.js

The backend handles API requests, authentication, household operations, inventory operations, and communication with the database.

### Database – MongoDB

MongoDB stores application data persistently. The backend connects to MongoDB Atlas using a connection string configured through environment variables.

### Authentication

JWT is used for authentication, while bcrypt is used to securely hash passwords.

### Deployment

- Frontend is deployed on Vercel.
- Backend is deployed on Render.
- Database is hosted on MongoDB Atlas.

## 5. Project Structure

The application is organized into separate frontend and backend directories.

```text
HomeStock/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── package.json
│   └── ...
│
└── README.md
```

*This is a simplified overview. Refer to the repository for the complete project structure.*

## 6. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account or MongoDB instance

### Step 1: Clone the repository

```bash
git clone https://github.com/Sameera1015/HomeStock.git
cd HomeStock
```

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `backend` directory.

Add the following variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

**Environment variables:**

- `MONGO_URI`: MongoDB connection string used by the backend to connect to the database.
- `JWT_SECRET`: Secret key used to sign and verify authentication tokens.

Replace the placeholder values with your own credentials.

**Security:** Never upload actual database credentials, passwords, or JWT secret keys to a public GitHub repository. Keep them in your local `.env` file and configure them securely in Render.

### Step 4: Start the backend

Use the start script configured in `backend/package.json`.

```bash
npm start
```

For development, if the project has a development script configured:

```bash
npm run dev
```

### Step 5: Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

Keep the backend running while using the frontend. Make sure the frontend is configured with the correct backend API URL.

## 7. How to Use HomeStock

### Step 1: Register or Log In

Open the HomeStock application and register a new account. Existing users can log in using their credentials.

### Step 2: Create or Join a Household

After logging in, navigate to the Household section.

**Option A – Create a Household**

1. Select the Create Household option.
2. Enter the required household information.
3. Create the household.
4. Share the generated invite code with other members.

**Option B – Join an Existing Household**

1. Obtain an invite code from an existing household member.
2. Open the Household section.
3. Select the Join Household option.
4. Enter the invite code.
5. Join the household.

A valid invite code is required to join an existing household.

### Step 3: Access the Dashboard

After creating or joining a household, access the dashboard to view household-related information.

### Step 4: Add Inventory Items

1. Navigate to the inventory section.
2. Select Add Item.
3. Enter the item name.
4. Select a category.
5. Enter the quantity and unit.
6. Save the item.

Example:

- Item: Sugar
- Category: Pantry
- Quantity: 1 Kg

### Step 5: Manage Profile Settings

Open Profile Settings to manage account information and change your password.

## 8. Testing and Debugging

Important application workflows were tested during development to verify functionality and identify issues.

| Test area | Verification |
|---|---|
| Authentication | Registration and login workflows tested |
| Dashboard | Dashboard access after login tested |
| Household management | Household creation and joining checked |
| Inventory | Adding an inventory item tested |
| Profile settings | Password change tested |
| Live application | Login using the updated password verified |

### Bug Fixing: Password Change Functionality

During testing, an issue was identified in the password-change functionality. The frontend displayed a success message without properly completing the backend password-change request.

The issue was fixed by connecting the frontend form to the password-change API and implementing asynchronous request handling with appropriate success and error messages.

The backend password update was checked, and the updated password was verified by successfully logging in to the live application.

## 9. AI Development Experience – Code0

The Code0 VS Code Extension was used as an AI-assisted development tool during the development of HomeStock.

Code0 supported application understanding, frontend development, API integration, debugging, and code improvement.

**Code0 Extension:** https://marketplace.visualstudio.com/items?itemName=frigga.code0

### Activity 1: Understanding Application Structure

- **How Code0 helped:** Assisted with understanding the existing project structure and the responsibilities of frontend and backend components.
- **Independent verification:** Reviewed the project files and examined how the frontend and backend were organized.
- **Final outcome:** Improved understanding of the application architecture and development workflow.

### Activity 2: React Frontend Development

- **How Code0 helped:** Assisted with React component development and frontend improvements.
- **Independent verification:** Reviewed the code changes and checked the relevant application pages and functionality.
- **Final outcome:** Supported improvements to the frontend structure and user experience.

### Activity 3: Backend API Integration

- **How Code0 helped:** Assisted with understanding and working on communication between the React frontend and Express backend.
- **Independent verification:** Reviewed API helper functions and tested the corresponding application workflows.
- **Final outcome:** Supported frontend-to-backend integration.

### Activity 4: Password Change Debugging

- **How Code0 helped:** Assisted with investigating the password-change issue and identifying the missing API integration.
- **Independent verification:** Checked the frontend API request, backend route and controller behavior, and tested the updated password through login.
- **Final outcome:** Fixed the password-change workflow so that success feedback depended on the actual API response.

### Activity 5: Application Testing and Debugging

- **How Code0 helped:** Assisted with reviewing application behavior and identifying areas requiring further testing.
- **Independent verification:** Tested authentication, dashboard access, household operations, inventory addition, and password changes.
- **Final outcome:** Helped verify important application workflows and improve application reliability.

### Learning from Code0

Code0 provided practical experience with AI-assisted software development. It helped with understanding code, developing components, integrating APIs, and debugging issues.

AI-generated suggestions were reviewed, and important functionality was independently tested to understand and verify the implementation.

## 10. Known Limitations

- Joining a household requires a valid invite code.
- Application functionality depends on backend and database availability.
- Additional functionality and security improvements may be needed before production use.

## 11. Future Enhancements

Possible future improvements include:

- Inventory search and advanced filtering.
- Low-stock notifications.
- Inventory activity history.
- Improved household member permissions.
- Additional dashboard statistics.
- More advanced household management features.

## 12. Conclusion

HomeStock demonstrates the development of a full-stack household inventory management application using MongoDB, Express.js, React.js, and Node.js.

The application addresses a practical household management problem through authentication, household management, inventory operations, database integration, and cloud deployment.

The development process also provided practical experience using Code0 as an AI development assistant while reviewing code, debugging issues, and independently testing application functionality.

---

**Project:** HomeStock

**GitHub Repository:** https://github.com/Sameera1015/HomeStock

**Live Application:** https://home-stock-zeta.vercel.app/

**Backend:** https://homestock-backend-kw5f.onrender.com
