This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Tech Stack

- Next.js 16 — App Router and API Route Handlers
- React 19 — User interface
- TypeScript — Type safety
- Tailwind CSS 4 — Styling
- shadcn/ui — Reusable UI components
- Axios — HTTP client
- React Hook Form + Zod — Form handling and validation
- jose — Server-side JWT verification

## UI Pages & Routes

The following pages can be accessed through the browser after starting the frontend application.

**Base URL:** `http://localhost:3000`

| Page             | Route           | URL                                                                      | Description                                      |
| ---------------- | --------------- | ------------------------------------------------------------------------ | ------------------------------------------------ |
| Home             | `/`             | [http://localhost:3000/](http://localhost:3000/)                         | Application entry page                           |
| Login            | `/login`        | [http://localhost:3000/login](http://localhost:3000/login)               | User login form                                  |
| Register         | `/register`     | [http://localhost:3000/register](http://localhost:3000/register)         | User registration form                           |
| Dashboard        | `/dashboard`    | [http://localhost:3000/dashboard](http://localhost:3000/dashboard)       | Protected dashboard page                         |
| Session Recovery | `/auth/restore` | [http://localhost:3000/auth/restore](http://localhost:3000/auth/restore) | Restores the session using a valid refresh token |
