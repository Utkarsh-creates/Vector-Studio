import { useEffect, useState } from 'react';
import { ArrowRight, CircleHelp, Database, Github, Image as ImageIcon, Layers3, LoaderCircle, Menu, Moon, Sun, Waypoints, X } from 'lucide-react';
import logo from '../logo/vector-studio-logo.svg';
import logoLight from '../logo/vector-studio-logo-light.svg';
import SearchExperience from './components/SearchExperience.jsx';
import { getCollection, getEngine, getHealth, isApiConfigured } from './services/vectorApi.js';

const repo = 'https://github.com/Utkarsh-creates/Vector/tree/main';

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [backend, setBackend] = useState(() => ({
    status: isApiConfigured() ? 'checking' : 'unconfigured',
    health: null,
    engine: null,
    collection: null,
    latencyMs: null,
    checkedAt: null,
    error: null,
  }));

  async function refreshBackend() {
    if (!isApiConfigured()) {
      setBackend((current) => ({ ...current, status: 'unconfigured', error: 'Set VITE_API_BASE_URL to connect to the backend.' }));
      return;
    }
    setBackend((current) => ({ ...current, status: 'checking', error: null }));
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 60000);
    const started = performance.now();
    try {
      const health = await getHealth({ signal: controller.signal });
      const latencyMs = Math.round(performance.now() - started);
      const [engineResult, collectionResult] = await Promise.allSettled([getEngine({ signal: controller.signal }), getCollection({ signal: controller.signal })]);
      setBackend((current) => ({
        ...current,
        status: health.status === 'healthy' ? (health.dataset_loaded ? 'connected' : 'starting') : 'unavailable',
        health,
        engine: engineResult.status === 'fulfilled' ? engineResult.value : current.engine,
        collection: collectionResult.status === 'fulfilled' ? collectionResult.value : current.collection,
        latencyMs,
        checkedAt: new Date(),
        error: health.status !== 'healthy' ? 'Health check returned an unhealthy status.' : null,
      }));
    } catch (error) {
      const status = error?.name === 'AbortError' ? 'timeout' : error?.status === 401 || error?.status === 403 ? 'auth-failed' : error?.status >= 500 ? 'server-unavailable' : 'connection-failed';
      setBackend((current) => ({ ...current, status, checkedAt: new Date(), error: error?.name === 'AbortError' ? 'The health check timed out after 60 seconds. Render may be waking from inactivity; retry shortly.' : error?.message || 'Could not reach the backend.' }));
    } finally {
      window.clearTimeout(timeout);
    }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101517' : '#f4f3ed');
    try {
      window.localStorage.setItem('vector-theme', theme);
    } catch {
      // The theme switch still works for this visit if storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    refreshBackend();
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll('[data-reveal]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -36px 0px' });

    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="VECTOR Studio home"><img src={theme === 'dark' ? logoLight : logo} alt="VECTOR Studio" /></a>
          <button className="menu-toggle" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</button>
          <nav className={mobileOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
            <div className={`header-connection connection-${backend.status}`} role="status" aria-live="polite" title={backend.error || 'Backend health status'}>
              <span className="connection-dot" aria-hidden="true" />
              <span>{backend.status === 'connected' ? 'Connected' : backend.status === 'checking' ? 'Connecting' : backend.status === 'unconfigured' ? 'Setup required' : backend.status === 'timeout' ? 'Timed out' : backend.status === 'auth-failed' ? 'Auth failed' : backend.status === 'server-unavailable' ? 'Server unavailable' : backend.status === 'starting' ? 'Starting' : backend.status === 'unavailable' || backend.status === 'connection-failed' ? 'Connection failed' : 'Disconnected'}</span>
              {backend.latencyMs !== null && backend.status === 'connected' && <span className="connection-latency">{backend.latencyMs} ms</span>}
              {(backend.status !== 'connected' && backend.status !== 'starting' && backend.status !== 'checking') && <button type="button" onClick={refreshBackend}>Retry</button>}
            </div>
            <a className="active" href="#top" onClick={() => setMobileOpen(false)}>Overview</a>
            <a href="#capabilities" onClick={() => setMobileOpen(false)}>Capabilities</a>
            <a href="#studio-preview" onClick={() => setMobileOpen(false)}>Search</a>
            <a href="#workflow" onClick={() => setMobileOpen(false)}>How it works</a>
            <a className="nav-github" href={repo} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
            <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={theme === 'dark'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}<span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero section-shell">
          <div className="hero-copy" data-motion-intro>
            <h1>Search by meaning.<br /><span>See it happen.</span></h1>
            <p className="hero-description">Search the Flickr8k image collection with natural language. CLIP encodes your query; VECTOR ranks the stored image embeddings.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#studio-preview">Start searching <ArrowRight size={17} /></a>
              <a className="button button-secondary" href={repo} target="_blank" rel="noreferrer"><Github size={17} /> VECTOR source</a>
            </div>
            <div className="hero-footnote"><span className="availability-dot" /> Studio interface <span className="footnote-divider">·</span> Powered by VECTOR</div>
          </div>
        </section>

        <SearchExperience backendStatus={backend.status} metric={backend.engine?.metric} />

        <section className="workflow-section" id="workflow">
          <div className="section-shell">
            <div className="section-heading" data-reveal><div><h2>From a query to a result.</h2></div><p>CLIP creates the query embedding. VECTOR searches stored Flickr8k embeddings and returns matching image metadata.</p></div>
            <div className="workflow-track">
              <article className="workflow-step" data-reveal style={{ '--reveal-delay': '0ms' }}><div className="workflow-icon"><Layers3 size={23} /></div><div><h3>CLIP encodes the query</h3><p>{backend.engine ? `${backend.engine.embedding_model} runs through ${backend.engine.inference_runtime} (${backend.engine.precision}, ${backend.engine.device}).` : 'CLIP converts the text query into an embedding for search.'}</p><span className="step-caption">QUERY EMBEDDING</span></div></article>
              <ArrowRight className="workflow-arrow" />
              <article className="workflow-step" data-reveal style={{ '--reveal-delay': '110ms' }}><div className="workflow-icon vector-icon"><Waypoints size={23} /></div><div><h3>VECTOR ranks the collection</h3><p>{backend.engine ? `${backend.engine.algorithm} with ${backend.engine.metric.toLowerCase()} ranks the stored embeddings.` : 'VECTOR performs exact nearest-neighbour search over stored embeddings.'}</p><span className="step-caption">VECTOR CORE</span></div></article>
              <ArrowRight className="workflow-arrow" />
              <article className="workflow-step" data-reveal style={{ '--reveal-delay': '220ms' }}><div className="workflow-icon"><ImageIcon size={23} /></div><div><h3>Images and captions return</h3><p>{backend.collection ? `${backend.collection.name} contains ${backend.collection.records.toLocaleString()} records.` : 'Matching image URLs and captions come back with each result.'}</p><span className="step-caption">IMAGE + METADATA</span></div></article>
            </div>
          </div>
        </section>

        <section className="capabilities-section section-shell" id="capabilities">
          <div className="section-heading capability-heading" data-reveal><div><h2>The search stack, from the backend.</h2></div><p>These details are read from the running API, not duplicated in the page.</p></div>
          <div className="backend-info-grid">
            <article className="backend-info-card" data-reveal>
              <div className="backend-info-icon"><Waypoints size={21} /></div><span>SEARCH ENGINE</span>
              <h3>{backend.engine?.name || 'Waiting for API'}</h3>
              <p>{backend.engine ? `${backend.engine.algorithm} · ${backend.engine.metric}` : 'Engine details load when VITE_API_BASE_URL is available.'}</p>
            </article>
            <article className="backend-info-card" data-reveal style={{ '--reveal-delay': '80ms' }}>
              <div className="backend-info-icon"><Layers3 size={21} /></div><span>QUERY EMBEDDING</span>
              <h3>{backend.engine?.embedding_model || 'CLIP'}</h3>
              <p>{backend.engine ? `${backend.engine.dimension} dimensions · ${backend.engine.inference_runtime} · ${backend.engine.precision} · ${backend.engine.device}` : 'CLIP generates text embeddings; VECTOR does not.'}</p>
            </article>
            <article className="backend-info-card" data-reveal style={{ '--reveal-delay': '160ms' }}>
              <div className="backend-info-icon"><Database size={21} /></div><span>VECTOR COLLECTION</span>
              <h3>{backend.collection?.name || 'Flickr8k'}</h3>
              <p>{backend.collection ? `${backend.collection.records.toLocaleString()} records · ${backend.collection.dimension} dimensions` : 'Collection details load from the backend API.'}</p>
            </article>
          </div>
          <div className="clarity-note" data-reveal><CircleHelp size={17} /><p><strong>Two distinct jobs.</strong> CLIP creates the query embedding. VECTOR performs exact cosine-similarity search over stored Flickr8k embeddings.</p></div>
        </section>

      </main>

      <footer className="site-footer"><div className="section-shell footer-inner"><a className="footer-brand" href="#top"><img src={theme === 'dark' ? logoLight : logo} alt="VECTOR Studio" /></a><p>Visual search with the VECTOR C++20 engine.</p><a href={repo} target="_blank" rel="noreferrer">VECTOR on GitHub <ArrowRight size={15} /></a><span className="footer-copy">© {new Date().getFullYear()} VECTOR Studio</span></div></footer>
    </>
  );
}

export default App;
