# bepay money - Unified Global Payment Infrastructure

bepay money is a unified global payment infrastructure platform that enables users and merchants to transact seamlessly across fiat and crypto. This repository contains the MVP implementation of the platform, featuring organization management, KYC flow, beneficiary management, and payouts.

## Project Structure

- **backend/**: Node.js (Express) + TypeScript + Prisma + SQLite (dev) / PostgreSQL (prod)
- **frontend/**: Next.js + TypeScript + Tailwind CSS + Shadcn/UI

## Features

- **Authentication**: User registration and login with JWT.
- **Organization**: Create organization, update profile, and submit KYC.
- **Beneficiaries**: Add and manage beneficiaries (integrated with Mesta API).
- **Payouts**: Initiate payouts to beneficiaries and track status.
- **Dashboard**: Overview of balance and recent activity.

## Prerequisites

- Node.js (v18+)
- npm (v9+)
- Docker (optional, for PostgreSQL - currently using SQLite for local dev)

## Setup Instructions

1.  **Clone the repository**
    ```bash
    git clone <repo-url>
    cd bepay-platform
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    npm install
    # Create .env file (see .env.example or use provided defaults)
    npx prisma migrate dev --name init
    npm run build
    npm start
    ```
    Backend runs on `http://localhost:5000`.

3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    Frontend runs on `http://localhost:3000`.

## API Documentation

- **POST /api/auth/register**: Register new user & organization
- **POST /api/auth/login**: Login
- **GET /api/payouts**: List payouts
- **POST /api/payouts**: Create payout

## Mesta Integration

The platform integrates with Mesta APIs for:
- Creating beneficiaries
- initiating payouts
- Receiving webhooks (simulated)

## License

Private - bepay money
