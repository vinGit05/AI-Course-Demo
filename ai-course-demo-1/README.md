# Sahaay: customer-support demo

Live site: https://sahaay-demo.vercel.app

A small practice website made with React and Vite. The shop, orders and answers
are fictional. Replies are pre-written and chosen by matching words, so there is
no AI or login. The FAQ cards come from a Supabase table that visitors can only
read. Messages are not saved and disappear when you refresh.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer. In a terminal, starting
from the `ai-course-demo-1` folder:

```
npm install
npm run dev
```

Open the address it shows, usually http://localhost:5173. Press Ctrl+C to stop.
If PowerShell blocks `npm`, type `npm.cmd` instead.

## Connect Supabase

1. In Supabase, open the SQL Editor, paste in `supabase/setup.sql` and click Run.
2. Copy `.env.example` to `.env` and fill in your Project URL and publishable key.
   Never use a database password or an `sb_secret_` key here.

Without this, the page shows a built-in copy of the FAQs.

## Change it

- Supabase Table Editor, `sahaay_faqs`: questions, answers and keywords
- `src/demoData.js`: greeting, "sorry" message and the backup FAQs
- `src/App.jsx`: what is on the page
- `src/styles.css`: colours and layout
