import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ImageOff, LoaderCircle, RotateCcw, Search } from 'lucide-react';
import { searchImages } from '../services/vectorApi';

const TOP_K = 12;
const EXAMPLE_QUERIES = [
  'A dog playing in the snow',
  'A child flying a kite',
  'A man riding a bicycle',
];

function ResultCard({ result, metric }) {
  const [imageFailed, setImageFailed] = useState(false);
  const primaryCaption = result.best_caption || result.captions.find(Boolean) || result.image_file;
  const extraCaptions = result.captions.filter((caption) => caption && caption !== primaryCaption).slice(0, 4);

  return (
    <article className="search-result-card">
      <div className="search-result-image">
        {imageFailed ? (
          <div className="result-image-fallback" role="img" aria-label={`Image unavailable: ${primaryCaption}`}>
            <ImageOff size={25} aria-hidden="true" />
            <span>Image unavailable</span>
          </div>
        ) : (
          <img
            src={result.image_url}
            alt={primaryCaption}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        )}
        {metric && <span className="similarity-score" title="Similarity score, not a probability.">{metric} <strong>{result.score.toFixed(3)}</strong></span>}
      </div>
      <div className="search-result-copy">
        <p>{primaryCaption}</p>
        {extraCaptions.length > 0 && (
          <details className="result-captions">
            <summary>More captions</summary>
            <ul>{extraCaptions.map((caption, index) => <li key={`${result.id}-${index}`}>{caption}</li>)}</ul>
          </details>
        )}
      </div>
    </article>
  );
}

function SearchSkeletons() {
  return (
    <div className="search-results-grid" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="search-skeleton-card" key={index}>
          <div className="skeleton-image" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-line-short" />
        </div>
      ))}
    </div>
  );
}

function BackendStatus({ status }) {
  const labels = {
    checking: 'Checking backend',
    connected: 'Backend ready',
    starting: 'Backend is starting',
    unavailable: 'Backend unavailable',
    unconfigured: 'API URL not configured',
  };

  return (
    <div className={`backend-status backend-status-${status}`} role="status" aria-live="polite">
      <span className="backend-status-dot" aria-hidden="true" />
      <span>{labels[status] || labels.unavailable}</span>
      {status === 'connected' && <span className="backend-status-detail">Render · free instance</span>}
    </div>
  );
}

export default function SearchExperience({ backendStatus, metric }) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');
  const activeRequest = useRef(null);
  const latestRequestId = useRef(0);
  const inputRef = useRef(null);

  useEffect(() => () => {
    latestRequestId.current += 1;
    activeRequest.current?.controller.abort();
  }, []);

  async function runSearch(rawQuery) {
    const normalizedQuery = rawQuery.trim();
    if (!normalizedQuery) {
      latestRequestId.current += 1;
      activeRequest.current?.controller.abort();
      activeRequest.current = null;
      setIsLoading(false);
      setResponse(null);
      setHasSearched(false);
      setError('Enter a description to search Flickr8k.');
      inputRef.current?.focus();
      return;
    }

    if (activeRequest.current?.query === normalizedQuery) return;

    activeRequest.current?.controller.abort();
    const controller = new AbortController();
    const requestId = ++latestRequestId.current;
    activeRequest.current = { controller, query: normalizedQuery, requestId };

    setQuery(normalizedQuery);
    setError('');
    setResponse(null);
    setHasSearched(true);
    setIsLoading(true);

    try {
      const data = await searchImages(normalizedQuery, TOP_K, { signal: controller.signal });
      if (requestId !== latestRequestId.current) return;
      setResponse(data);
    } catch (searchError) {
      if (searchError?.name === 'AbortError' || requestId !== latestRequestId.current) return;
      setError(searchError?.message || 'Search failed. Please try again.');
    } finally {
      if (requestId === latestRequestId.current) {
        activeRequest.current = null;
        setIsLoading(false);
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    runSearch(query);
  }

  function useExample(prompt) {
    setQuery(prompt);
    runSearch(prompt);
  }

  const results = response?.results || [];

  return (
    <section className="search-section" id="studio-preview" aria-labelledby="search-title">
      <div className="section-shell">
        <div className="search-section-heading">
          <div>
            <span className="search-eyebrow">VECTOR STUDIO · FLICKR8K</span>
            <h2 id="search-title">Search your visual universe.</h2>
            <p>Describe a scene in natural language. CLIP encodes your query; VECTOR finds the closest images in the collection.</p>
          </div>
          <BackendStatus status={backendStatus} />
        </div>

        <aside className="render-wakeup-note" aria-label="Render free tier response time">
          <span className="render-note-mark" aria-hidden="true"><LoaderCircle size={16} /></span>
          <p><strong>First search may take a moment.</strong> This backend runs on Render’s free tier and can spin down when idle. The first request after inactivity may take 50 seconds or more. If a search fails while the connection looks healthy, wait a little and try again.</p>
        </aside>

        <form className="semantic-search-form" onSubmit={handleSubmit} aria-busy={isLoading}>
          <label className="visually-hidden" htmlFor="image-search-query">Describe the image you are looking for</label>
          <div className="semantic-search-input-wrap">
            <Search size={22} aria-hidden="true" />
            <input
              ref={inputRef}
              id="image-search-query"
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setError(''); }}
              placeholder="Try “a man riding a bicycle”"
              maxLength={500}
              autoComplete="off"
            />
            <span className="search-k-limit">{query.length}/500</span>
          </div>
          <button className="semantic-search-button" type="submit" disabled={isLoading}>
            {isLoading ? <LoaderCircle className="search-spinner" size={19} aria-hidden="true" /> : <Search size={19} aria-hidden="true" />}
            <span>{isLoading ? 'Searching' : 'Search images'}</span>
            {!isLoading && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>

        <div className="search-examples" aria-label="Example searches">
          <span>Try a search</span>
          {EXAMPLE_QUERIES.map((prompt) => (
            <button key={prompt} type="button" onClick={() => useExample(prompt)} disabled={isLoading}>{prompt}</button>
          ))}
        </div>

        {error && (
          <div className="search-error" role="alert">
            <p>{error}</p>
            {hasSearched && query.trim() && <button type="button" onClick={() => runSearch(query)} disabled={isLoading}><RotateCcw size={15} aria-hidden="true" /> Try again</button>}
          </div>
        )}

        {isLoading && (
          <div className="search-response-area" aria-busy="true">
            <p className="search-live-message" role="status">Searching Flickr8k for “{query}” …</p>
            <SearchSkeletons />
          </div>
        )}

        {!isLoading && !error && !response && (
          <div className="search-empty-state">
            <div className="search-empty-mark"><Search size={24} aria-hidden="true" /></div>
            <div><h3>Start with a description</h3><p>Search the Flickr8k image collection using natural language.</p></div>
          </div>
        )}

        {!isLoading && !error && response && results.length === 0 && (
          <div className="search-empty-state search-no-results" role="status">
            <div className="search-empty-mark"><Search size={24} aria-hidden="true" /></div>
            <div><h3>No images found</h3><p>VECTOR returned no matches for “{response.query}”. Try describing the scene another way.</p></div>
          </div>
        )}

        {!isLoading && !error && response && results.length > 0 && (
          <div className="search-response-area">
            <div className="search-results-heading" aria-live="polite">
              <div><span className="search-results-kicker">SEARCH RESULTS</span><h3>{response.total.toLocaleString()} images for “{response.query}”</h3></div>
              <span className="search-engine-label">{response.engine} · Top {TOP_K}</span>
            </div>
            <ul className="search-results-grid" aria-label="Image search results">
              {results.map((result) => (
                <li key={result.id}><ResultCard result={result} metric={metric} /></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
