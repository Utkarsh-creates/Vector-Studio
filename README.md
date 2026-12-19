# VECTOR Studio

## Run locally

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the origin of the deployed Render API. The example contains a placeholder, not a live service URL.

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; Vercel can deploy the generated `dist/` directory using its Vite preset.

## Product notes

The Search section calls the FastAPI endpoints at the configured API origin: `/api/health`, `/api/engine`, `/api/collection`, and `POST /api/search`. Search results use the absolute `image_url` and captions returned by the backend. CLIP creates the query embedding; VECTOR performs exact cosine-similarity search over stored Flickr8k embeddings.

The site links to the [VECTOR C++20 core source](https://github.com/Utkarsh-creates/Vector/tree/main).

## Vercel and Render

- Add `VITE_API_BASE_URL` to Vercel's project environment variables and set it to the Render service origin. Vite embeds this public URL at build time; do not put secrets in it.
- After the Vercel URL is known, update the Render service's `FRONTEND_ORIGINS` environment variable to include the final frontend origin. The API will reject browser requests from origins that are not allowed by CORS.
- This frontend uses in-page anchors and does not have client-side routes, so it does not need an SPA rewrite.

For local work, `.env.local` is git-ignored. Restart Vite after changing it.
