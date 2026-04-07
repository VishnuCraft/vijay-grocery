# Setup Instructions - Vijay Grocery eCommerce

Follow these steps to run the project locally.

## 1. Database Setup
- Install MySQL if not already installed.
- Create a database named `vijay_grocery`.
- Run the SQL script located at `backend/src/models/schema.sql` to create the tables.
- **Create your Admin account**:
  - Open terminal and go to `backend` folder.
  - Run: `npm run create-admin`
  - This will create an admin with username: `admin` and password: `password123`.

## 4. Run the Project
- **One command for both**:
  - From the project root, run: `npm run dev`
  - This will start the backend (Port 5000) and frontend (Port 3000) simultaneously.

## 5. Usage
- **Customer Side**: Visit `http://localhost:3000`
- **Admin Panel**: Visit `http://localhost:3000/admin/login`
- **Admin Setup**: Run `npm run create-admin` from the root or backend folder to create your first login.

## 5. Directory Structure
```
/vijay-grocery
  /backend
    /src
      /config      # DB connection
      /controllers # Route logic
      /middlewares # Auth protection
      /models      # SQL schema
      /routes      # API endpoints
      /utils       # JWT utility
  /frontend
    /src
      /app         # Next.js pages
      /components  # UI components
      /context     # Auth & Cart state
      /styles      # Global CSS
```
