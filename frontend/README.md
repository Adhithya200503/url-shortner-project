# LinkFlow Frontend

Modern React 18 + Vite + Tailwind CSS frontend for the LinkFlow URL Shortener SaaS application.

## Tech Stack
- React 18 & Vite
- Tailwind CSS (Light & Dark themes)
- React Router DOM
- Axios (`withCredentials: true` + CSRF token handling)
- Recharts
- Lucide React
- React Hot Toast
- Vitest & React Testing Library

## Local Development

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```

## Testing & Production Build

```bash
npm test
npm run build
```
