const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();

const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isApiConfigured() {
  return API_BASE_URL.length > 0;
}

function endpoint(path) {
  if (!API_BASE_URL) {
    throw new ApiError('Set VITE_API_BASE_URL in .env.local to connect to the VECTOR Studio API.');
  }

  return `${API_BASE_URL}${path}`;
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function ensureObject(value, label) {
  if (!isObject(value)) {
    throw new ApiError(`The API returned an invalid ${label} response.`);
  }

  return value;
}

async function requestJson(path, options = {}) {
  const url = endpoint(path);
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the VECTOR Studio API. Check the API URL and Render CORS settings.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('The VECTOR Studio API returned an unreadable response.', response.status);
  }

  if (!response.ok) {
    const detail = payload?.detail;
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((item) => item?.msg).filter(Boolean).join(' ')
        : `The request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return payload;
}

/** @returns {Promise<{status: string, service: string, dataset_loaded: boolean}>} */
export async function getHealth({ signal } = {}) {
  const data = ensureObject(await requestJson('/api/health', { signal }), 'health');
  if (typeof data.status !== 'string' || typeof data.service !== 'string' || typeof data.dataset_loaded !== 'boolean') {
    throw new ApiError('The API health response is missing required fields.');
  }
  return data;
}

/** @returns {Promise<{name: string, algorithm: string, metric: string, embedding_model: string, inference_runtime: string, precision: string, device: string, dimension: number}>} */
export async function getEngine({ signal } = {}) {
  const data = ensureObject(await requestJson('/api/engine', { signal }), 'engine');
  const stringFields = ['name', 'algorithm', 'metric', 'embedding_model', 'inference_runtime', 'precision', 'device'];
  if (stringFields.some((field) => typeof data[field] !== 'string') || !Number.isInteger(data.dimension)) {
    throw new ApiError('The API engine response is missing required fields.');
  }
  return data;
}

/** @returns {Promise<{name: string, records: number, dimension: number}>} */
export async function getCollection({ signal } = {}) {
  const data = ensureObject(await requestJson('/api/collection', { signal }), 'collection');
  if (typeof data.name !== 'string' || !Number.isInteger(data.records) || !Number.isInteger(data.dimension)) {
    throw new ApiError('The API collection response is missing required fields.');
  }
  return data;
}

/**
 * @typedef {Object} SearchResult
 * @property {number} id
 * @property {number} score
 * @property {string} image_file
 * @property {string} image_url Absolute public image URL returned by the API.
 * @property {string[]} captions
 * @property {string | null} best_caption
 */

/**
 * @typedef {Object} SearchResponse
 * @property {string} query
 * @property {SearchResult[]} results
 * @property {number} total
 * @property {string} engine
 */

/** @returns {Promise<SearchResponse>} */
export async function searchImages(query, topK = 12, { signal } = {}) {
  const data = ensureObject(await requestJson('/api/search', {
    method: 'POST',
    body: JSON.stringify({ query, top_k: topK }),
    signal,
  }), 'search');

  if (typeof data.query !== 'string' || typeof data.engine !== 'string' || !Number.isInteger(data.total) || !Array.isArray(data.results)) {
    throw new ApiError('The API search response is missing required fields.');
  }

  const results = data.results.map((result) => {
    if (!isObject(result)
      || !Number.isInteger(result.id)
      || typeof result.score !== 'number'
      || !Number.isFinite(result.score)
      || typeof result.image_file !== 'string'
      || typeof result.image_url !== 'string'
      || !Array.isArray(result.captions)
      || !result.captions.every((caption) => typeof caption === 'string')
      || !(typeof result.best_caption === 'string' || result.best_caption === null)) {
      throw new ApiError('The API returned an invalid search result.');
    }

    let imageUrl;
    try {
      imageUrl = new URL(result.image_url);
    } catch {
      throw new ApiError('The API returned an invalid image URL.');
    }
    if (!['http:', 'https:'].includes(imageUrl.protocol)) {
      throw new ApiError('The API returned an unsupported image URL.');
    }

    return result;
  });

  return { ...data, results };
}
