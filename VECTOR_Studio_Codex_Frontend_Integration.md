# Codex Task: Final VECTOR Studio Frontend Integration and Search Experience

## Objective

Finish the VECTOR Studio frontend so it is connected to the deployed FastAPI backend, works locally, and is ready to deploy on Vercel.

Replace the current **Demo** section with a polished, production-style **Search** experience. The search interface should be the central product experience, with large, clear visual elements and a professional visual hierarchy—not a small demo widget.

Do not merely provide recommendations or a plan. Inspect the existing repository, implement the changes, run the available checks, and report exactly what was changed and what still requires manual configuration.

---

## Project context

VECTOR Studio is a text-to-image semantic search application.

### Backend architecture

- FastAPI backend.
- C++20 VECTOR engine exposed to Python through pybind11.
- VECTOR currently uses exact nearest-neighbour search with cosine similarity.
- CLIP text embeddings are generated using `openai/clip-vit-base-patch32`.
- Text inference runs through ONNX Runtime using the FP16 ONNX model on CPU.
- Embedding dimension: 512.
- Dataset: Flickr8k, with 8,000 image embeddings and metadata records.
- Vector data and metadata are downloaded from the public Hugging Face dataset:
  `UtkarshCreates/vector-studio-flickr8k`
- Image files are hosted in the public GitHub repository and served through GitHub Raw URLs. They are not served by the FastAPI backend.

### Backend API

The backend exposes:

- `GET /` — API welcome/status response.
- `GET /api/health` — health and dataset-loaded status.
- `GET /api/engine` — engine and inference configuration.
- `GET /api/collection` — collection record count and vector dimension.
- `POST /api/search` — semantic text-to-image search.

The search request currently uses:

```json
{
  "query": "a man riding a bicycle",
  "top_k": 5
}
```

The response contains a `query` and a `results` array. Each result includes fields such as `id`, `score`, `image_file`, `image_url`, and `captions`.

An example `image_url` is:

`https://raw.githubusercontent.com/Utkarsh-creates/Vector-Studio/main/backend/img/images/flickr8k_007934.jpg`

Use the actual response and Pydantic schemas in the repository as the source of truth. Do not assume field names or response structure if the implementation differs.

### Deployment

- Backend is deployed separately as a Render Web Service using a prebuilt Docker image from GHCR.
- Frontend will be deployed separately on Vercel.
- The actual backend URL is not included in this brief. Do not invent it.
- Configure the frontend to read the backend origin from the Vite environment variable `VITE_API_BASE_URL`.
- Add a frontend `.env.example` with:
  `VITE_API_BASE_URL=https://YOUR-RENDER-SERVICE.onrender.com`
- Do not commit secrets or environment-specific production URLs unless already present and clearly intended to be public configuration.
- Render's `FRONTEND_ORIGINS` must be updated to the final Vercel origin after the Vercel URL is known.

---

## Phase 1 — Inspect the existing codebase before editing

1. Inspect the complete frontend structure, package manager, scripts, routing, components, styling system, and current Demo section.
2. Inspect backend route definitions, request/response schemas, and CORS configuration to confirm the real API contract.
3. Identify the existing design language and preserve useful brand elements, typography, colors, and components.
4. Identify mock data, hardcoded demo results, placeholder search handlers, and local image paths that must be removed.
5. Do not rewrite the application from scratch unless the current architecture makes integration impossible.
6. Do not modify the backend unnecessarily. It is already deployed and has passed local Docker tests.

Briefly summarize the discovered frontend structure and exact API contract, then proceed with implementation. Do not stop after the summary.

---

## Phase 2 — Integrate the frontend with the real backend

### API configuration

- Create or update one central API client/service module.
- Read the backend origin from `import.meta.env.VITE_API_BASE_URL`.
- Normalize the base URL so trailing slashes do not create malformed endpoint URLs.
- Do not hardcode `localhost`, the Render URL, or another backend origin in components.
- Add `.env.example` at the correct frontend root.
- Never expose secrets in client-side configuration.

### API methods

Implement typed, reusable functions for:

- `GET /api/health`
- `GET /api/engine`
- `GET /api/collection`
- `POST /api/search`

Use actual backend response schemas. If the project uses TypeScript, define accurate interfaces/types. Avoid `any` unless strongly justified.

### Search behavior

- Send the user's query to `POST /api/search`.
- Support a sensible `top_k` value and make it easy to adjust in the UI if appropriate.
- Trigger search through the search button and Enter key.
- Prevent empty or whitespace-only searches.
- Show a loading state while a request is in progress.
- Prevent accidental duplicate submissions while loading.
- Handle network errors, HTTP errors, malformed responses, and empty result sets gracefully.
- Prevent stale responses from overwriting newer searches.
- Do not fabricate results when the API is unavailable.
- Render each image directly from the absolute `image_url` returned by the backend.
- Do not prepend the backend URL to `image_url`.
- Do not reconstruct image URLs from IDs or filenames.
- Add a useful fallback UI for failed image loads.
- Use `captions` as supporting semantic context. If multiple captions exist, display a restrained selection or expandable set rather than dumping all captions into each card.
- Display similarity scores only if useful. Label them accurately; they are not probabilities.

### API health and status

- Add a subtle backend connection status where it improves the experience.
- Use `/api/health` to check service availability.
- Do not poll repeatedly without a clear need.
- A nonessential status request failure must not make the entire page unusable.
- Do not claim the backend is online unless the API confirms it.

---

## Phase 3 — Replace the Demo section with a real Search experience

The current Demo section must become the actual semantic search interface. It should feel like a core product feature, not a tutorial/demo panel.

### Search section design direction

Create a professional, modern interface with:

- A prominent heading such as **Search your visual universe**, or another concise product-appropriate title.
- A short explanation that users can search Flickr8k images using natural-language descriptions.
- A large, visually dominant search input.
- A clear primary Search button.
- Optional example prompts as clickable chips, using realistic Flickr8k queries.
- A clear result count and query context after a successful search.
- A responsive image result grid with large image cards.
- Consistent image aspect ratios and clean cropping.
- Thoughtful hover/focus states and restrained transitions.
- Clear loading skeletons or another polished loading treatment.
- Empty, error, and no-results states.
- Responsive layouts for desktop, tablet, and mobile.

### Results presentation

Each result card should:

- Show the actual image from `image_url`.
- Use a strong, consistent image presentation.
- Show a relevant caption or short description from returned captions.
- Optionally show similarity score with an accurate label.
- Have useful hover/focus interactions, but never hide essential information behind hover.
- Be keyboard accessible if interactive.
- Avoid unnecessary borders, badges, decoration, or clutter.

If clicking a result image opens a larger image view or modal/lightbox, make it keyboard accessible, closable with Escape, and provide a visible close control. Do not add a modal if it complicates the app disproportionately.

### Visual quality

- Preserve the current VECTOR Studio identity where possible.
- Use deliberate typography, spacing, and a consistent grid.
- Make the search input and results the visual focus.
- Prefer a refined, restrained palette over excessive gradients, glows, glass effects, or decoration.
- Avoid generic dashboard styling.
- Avoid tiny controls and oversized empty areas.
- Do not make the page look like a template or admin panel.
- Reuse existing dependencies where possible. Do not add a large UI library for a few components.
- Use icons consistently; avoid emoji as interface icons.
- Ensure focus indicators, contrast, semantic HTML, and accessible labels.

---

## Phase 4 — Product information and technical transparency

Where the existing site displays engine information, connect it to `/api/engine` and `/api/collection` rather than hardcoding values.

Present the system accurately:

- VECTOR: exact search, cosine similarity.
- Embeddings: CLIP ViT-B/32.
- Inference: ONNX Runtime, FP16, CPU.
- Vector dimension: 512.
- Dataset: Flickr8k, 8,000 records.

Do not imply that VECTOR generates embeddings. CLIP generates the query embedding; VECTOR performs vector search over stored embeddings.

Do not claim HNSW, approximate nearest-neighbour search, GPU inference, real-time image embedding, or capabilities that are not implemented.

Preserve and update existing architecture, features, or about sections only where necessary for technical accuracy.

---

## Phase 5 — Vercel readiness

1. Confirm the frontend builds using its existing package manager and scripts.
2. Ensure all API calls use `VITE_API_BASE_URL`.
3. Ensure no frontend request points to `localhost` in production.
4. Check route fallback behavior if the app uses client-side routing. Add a Vercel rewrite only if required by the actual routing setup.
5. Check that public image URLs are used directly.
6. Add or update `.env.example`.
7. Document the Vercel variable:
   `VITE_API_BASE_URL=https://YOUR-RENDER-SERVICE.onrender.com`
8. Document that Render's `FRONTEND_ORIGINS` must be updated to the final Vercel origin after deployment.
9. Do not invent Render or Vercel URLs.
10. Do not commit `.env` files containing secrets.

---

## Phase 6 — Verification

Run the checks supported by the repository:

- Install dependencies only if necessary.
- Lint.
- Type-check, if configured.
- Run tests, if configured.
- Run the production build.

Fix issues introduced by your changes. Do not silently ignore failing checks.

If a live backend URL is not configured locally, verify the frontend build and clearly identify the remaining manual live-integration test. Do not invent successful API results.

If possible, test the real API using the configured environment variable. Verify:

1. Health endpoint returns healthy status.
2. Engine endpoint reports VECTOR and the actual inference setup.
3. Collection endpoint reports 8,000 records and 512 dimensions.
4. Search endpoint returns actual results.
5. Result images load from the returned GitHub Raw URLs.

---

## Deliverables

At completion, provide:

1. A concise summary of frontend files changed.
2. The API endpoints integrated.
3. The new Search section and its user-facing behavior.
4. The environment variable required for local development and Vercel.
5. Exact commands used for lint, type-check, tests, and production build, with results.
6. Manual steps still required before Vercel deployment.
7. Known limitations or backend dependencies.

## Critical constraints

- Inspect first; do not assume the frontend framework or directory structure.
- Use the existing backend API contract and actual schemas.
- Do not change backend behavior unless a concrete integration defect requires it.
- Do not invent endpoints, response fields, URLs, data, or capabilities.
- Do not hardcode production URLs in source code.
- Do not use mock results as if they came from the real backend.
- Do not leave the Search button as a visual-only control.
- Do not leave the Demo section wired to fake data.
- Do not claim integration is complete unless the real request/response path is implemented and tested to the extent possible.
- Keep the implementation maintainable, responsive, accessible, and visually polished.

**The goal is a finished VECTOR Studio frontend that can be deployed to Vercel and connected to the already deployed Render backend by setting one environment variable and the matching Render CORS origin.**
