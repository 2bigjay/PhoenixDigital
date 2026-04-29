# PhoenixDigital
<<<<<<< HEAD

A Node.js backend application that integrates with the NIBSS by Phoenix API for identity management, fintech onboarding, account operations, and fund transfers.

## Prerequisites

- Node.js (v18+)
- npm

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```env
NIBSS_BASE_URL=https://nibssbyphoenix.onrender.com
PORT=3000
```

## Running the Project

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/onboard | None | Fintech onboarding |
| POST | /api/auth/token | None | Login |

### Identity

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/identity/insertBvn | None | Create BVN |
| POST | /api/identity/insertNin | None | Create NIN |
| POST | /api/identity/validateBvn | None | Validate BVN |
| POST | /api/identity/validateNin | None | Validate NIN |

### Accounts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/account/create | JWT | Create account |
| GET | /api/account/name-enquiry/:accountNumber | JWT | Name enquiry |
| GET | /api/accounts | JWT | Get all accounts |
| GET | /api/account/balance/:accountNumber | JWT | Get account balance |

### Transfers

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/transfer | JWT | Fund transfer |
| GET | /api/transaction/:transactionId | JWT | Transaction status |

## Example Request Bodies

### Fintech Onboarding
```json
{
  "name": "Fintech Company",
  "email": "fintech@example.com"
}
```

### Login
```json
{
  "apiKey": "your-api-key",
  "apiSecret": "your-api-secret"
}
```

### Create Account
```json
{
  "kycType": "bvn",
  "kycID": "12345678901",
  "dob": "1990-01-01"
}
```

### Fund Transfer
```json
{
  "from": "1234567890",
  "to": "0987654321",
  "amount": "1000"
}
```

## Response Format

Success:
```json
{
  "success": true,
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Error description",
  "error": {}
}
```
=======
PhoenixDigital is a banking system built with a configuration of a third-party API...this is just an assignment
>>>>>>> 3d27765fffcda6b2f97a4dbc7db0c45fc66427e1
