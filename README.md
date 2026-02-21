<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1QDWcr2i-N2xte5I3QxiBe0CKVnvFUuPS


## Deploy to Vercel

1. [Sign up for Vercel](https://vercel.com/signup) if you don't have an account.
2. Push your project to a GitHub repository.
3. Go to [Vercel Dashboard](https://vercel.com/dashboard) and import your repository.
4. Vercel will auto-detect your frontend (Vite/React) and backend (API routes in backend/).
5. Set any environment variables (e.g., `DATABASE_URL`, `GEMINI_API_KEY`) in the Vercel dashboard.
6. Deploy!

### Project Structure for Vercel
- Frontend: Served from root (Vite build)
- Backend: API routes in `backend/` (serverless functions)
- Configuration: `vercel.json` for custom routing

### Local Development

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
