# HexBank Frontend

Modern banking dashboard built with **Next.js 16**, **Tailwind CSS 4**, and **shadcn/ui** components.

## Tech Stack

- **Next.js 16** - React framework with App Router
- **Tailwind CSS 4** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **Lucide React** - Icon library
- **next-themes** - Light/dark mode toggle
- **TypeScript** - Type safety

## Getting Started

### Prerequisites

- Node.js 18+
- HexBank backend running on `http://localhost:3000`

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Build

```bash
npm run build
npm start
```

## Features

- **Authentication** - Login with API credentials or onboard as a new fintech/bank
- **Dashboard** - Overview of balance, accounts, and recent transactions
- **Accounts** - View and create bank accounts with KYC verification
- **Transfers** - Send money with name enquiry and transaction history
- **KYC** - Validate BVN/NIN identity documents
- **Settings** - Account details, API credentials, and theme preferences
- **Dark/Light Mode** - Toggle between themes

## Project Structure

```
src/
├── app/                      # Next.js App Router
│   ├── dashboard/            # Protected dashboard routes
│   │   ├── accounts/         # Account management
│   │   ├── kyc/              # KYC verification
│   │   ├── settings/         # User settings
│   │   └── transfers/        # Transfer & history
│   ├── login/                # Login page
│   ├── onboard/              # Registration page
│   └── layout.tsx            # Root layout with providers
├── components/
│   ├── dashboard/            # Dashboard layout components
│   └── ui/                   # shadcn/ui components
└── lib/
    ├── api.ts                # API client
    ├── auth-context.tsx      # Authentication context
    ├── types.ts              # TypeScript types
    └── utils.ts              # Utility functions
```
