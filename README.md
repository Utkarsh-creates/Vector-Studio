# VECTOR Studio landing page

## Run locally

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; serve the generated `dist/` directory with a static host.

## Product notes

The search interface currently runs in sample mode: its images are fixed local examples, and submitting a query does not retrieve results. The Studio backend is in development. VECTOR searches precomputed embeddings; CLIP is an external model and VECTOR does not generate embeddings. See [PRODUCT.md](PRODUCT.md) for confirmed capabilities and constraints.

The landing page introduces VECTOR Studio and links to the [VECTOR C++20 core source](https://github.com/Utkarsh-creates/Vector/tree/main). Studio deployment, documentation destination, and license are not established yet.
