# AidMatch — Khidmat Community Welfare MVP

AidMatch connects available community donations with welfare organizations' posted needs.

## Features

- Add donor donation listings.
- Post welfare organization needs.
- Search donations and needs.
- Match items using category, quantity, city, area and urgency.
- Accept, decline and complete suggested matches.
- Local browser storage keeps demo data after refresh.
- Optional Gemini API endpoint for AI-generated match recommendations.
- Works without a Gemini API key using the built-in matching engine.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

1. Extract the ZIP.
2. Open the extracted `aidmatch` folder in VS Code or a terminal.
3. Install packages:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## Enable Gemini (optional)

1. Copy `.env.example` to `.env.local`.
2. Add your Gemini API key:

   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

3. Restart the dev server.

If no key is configured, the app still works with its built-in matching engine.

## Demo flow

1. Open **Donations** and add a donation.
2. Open **Welfare Needs** and post a request.
3. Open **AI Matches** and click **Run basic matching** or **Try Gemini AI**.
4. Accept a suggested match, then mark the handover completed.

## Important prototype limitations

- This is a hackathon MVP, not a production welfare management system.
- Data is stored in the current browser's localStorage. It is not shared between different users or devices.
- Demo records are illustrative and are not verified real-world requests.
- There is no real authentication, payment processing, messaging, or geocoding.
- AI recommendations are suggestions only. Welfare organizations must verify requests and approve each handover.
- Do not enter sensitive beneficiary identity or medical information in this demo.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS v4, Lucide icons, optional Gemini API.
