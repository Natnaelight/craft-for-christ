# Craft for Christ

Online store for a faith-inspired clothing brand. Built with Next.js (App Router),
TypeScript, Tailwind CSS v4, Prisma 7 with PostgreSQL (Neon), Cloudinary for images,
and Chapa for payments (planned).

## Getting started

1. Install Node.js 22 LTS and Git.
2. `npm install`
3. Copy `.env.example` to `.env` and fill in every value.
4. `npx prisma migrate dev` to create the tables, then `npm run db:seed` for sample data.
5. `npm run dev` and open http://localhost:3000

## Useful commands

| Command                 | What it does                                       |
| ----------------------- | -------------------------------------------------- |
| `npm run dev`           | Local development server                           |
| `npm run build`         | Production build (run before every push)           |
| `npm run lint`          | Code quality checks                                |
| `npm run db:seed`       | Reset sample products and stock (development only) |
| `npm run db:studio`     | Visual database browser                            |
| `npm run images:upload` | Upload photos from `product-images/` to Cloudinary |
| `npm run test:cart`     | Cart logic tests                                   |

## Project layout

- `app/` pages and routes (folders become URLs)
- `components/` reusable interface pieces
- `lib/` shared logic: database client, data helpers, validation, cart rules
- `prisma/` database schema, migrations, seed script
- `scripts/` one-off command-line scripts

## Rules we follow

- Money is stored in santim (1 ETB = 100 santim), never as decimals.
- Prices and stock are always checked on the server.
- Colors come only from `app/globals.css`; copy comes from `lib/site.ts`.
- Secrets live in `.env` and in Vercel, never in Git.
