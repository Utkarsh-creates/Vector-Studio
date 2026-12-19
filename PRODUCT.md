# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite with React (user-selected)

## Users

C++ developers, systems engineers, AI/ML engineers, and students or researchers exploring vector databases and similarity search. They want to understand, experiment with, and build retrieval systems.

## Product Purpose

VECTOR Studio is a visual interface for exploring the retrieval workflow of VECTOR, an open-source C++20 vector search engine built by Utkarsh. The Studio page should lead with the visual workflow and identify the VECTOR GitHub repository as the core source.

## Positioning

VECTOR Studio makes the retrieval path understandable: external model embeddings enter VECTOR, exact Top-K search finds nearby vectors, and returned IDs map back to application data. The engine itself remains the separate VECTOR C++20 source project.

## Operating Context

Developers build or study applications that generate embeddings with an external model, store and search vectors with VECTOR, then map returned vector IDs back to application content. The first Studio demonstration uses external CLIP embeddings and the Flickr8k demonstration dataset for natural-language text-to-image retrieval.

## Capabilities and Constraints

Confirmed capabilities: C++20 implementation; in-memory vector collections with fixed dimensionality; automatic vector IDs; add, retrieve, and remove operations; Euclidean distance, squared Euclidean distance, cosine similarity, and dot product; exact Top-K search; binary `.vec` import.

VECTOR Core is the search engine. VECTOR Studio is the visual application and search interface, backed by the separately deployed FastAPI service. CLIP generates each query embedding through ONNX Runtime using FP16 on CPU; VECTOR performs exact cosine-similarity search over stored Flickr8k embeddings. Search results include metadata, captions, raw public image URLs, and cosine-similarity scores. Do not fabricate results or scores, or invent benchmarks, customers, pricing, or unsupported capabilities. Documentation destination and license are not established in this repository.

## Brand Commitments

Product name: VECTOR. Studio name: VECTOR Studio. Existing logo assets: `logo/vector-studio-logo.svg` and `logo/vector-studio-logo-light.svg`. The user selected a familiar developer-product landing page as the standing convention, at the craft level of Qdrant, Weaviate, and Pinecone. The core engine source is `https://github.com/Utkarsh-creates/Vector/tree/main`.

## Evidence on Hand

The workspace contains the two VECTOR Studio logo SVGs, the React/Vite frontend, and the FastAPI search API contract. The frontend requires `VITE_API_BASE_URL`; the final Render service origin and Vercel origin must be configured during deployment. The user confirmed the core source at `https://github.com/Utkarsh-creates/Vector/tree/main`.

## Product Principles

- Make implementation decisions understandable.
- Support exploration of similarity-search methods.
- Keep the engine extensible for experimentation with data structures and indexing strategies.
- Help developers learn through implementation and benchmarking.
- Keep application integration open to precomputed embeddings from different models.

