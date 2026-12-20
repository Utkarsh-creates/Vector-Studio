import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Check, CircleHelp, Database, Github, Layers3, LoaderCircle, Menu, Moon, Sun, Waypoints, X } from 'lucide-react';
import logo from '../logo/vector-studio-logo.svg';
import logoLight from '../logo/vector-studio-logo-light.svg';
import SearchExperience from './components/SearchExperience.jsx';
import VectorNetwork from './components/VectorNetwork.jsx';
import { getCollection, getEngine, getHealth, isApiConfigured } from './services/vectorApi.js';

const repo = 'https://github.com/Utkarsh-creates/Vector/tree/main';
const initialBackend = () => ({ status: isApiConfigured() ? 'checking' : 'unconfigured', health: null, engine: null, collection: null, latencyMs: null, checkedAt: null, error: null });

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [backend, setBackend] = useState(initialBackend);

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
      const [engine, collection] = await Promise.allSettled([getEngine({ signal: controller.signal }), getCollection({ signal: controller.signal })]);
      setBackend((current) => ({ ...current, status: health.status === 'healthy' ? (health.dataset_loaded ? 'connected' : 'starting') : 'unavailable', health, engine: engine.status === 'fulfilled' ? engine.value : current.engine, collection: collection.status === 'fulfilled' ? collection.value : current.collection, latencyMs, checkedAt: new Date(), error: health.status === 'healthy' ? null : 'The health endpoint responded, but reports that the service is unhealthy.' }));
    } catch (error) {
      const status = error?.name === 'AbortError' ? 'timeout' : error?.status === 401 || error?.status === 403 ? 'auth-failed' : error?.status >= 500 ? 'server-unavailable' : 'connection-failed';
      setBackend((current) => ({ ...current, status, checkedAt: new Date(), error: error?.name === 'AbortError' ? 'The health check timed out after 60 seconds. The free Render instance may be waking from inactivity; retry shortly.' : error?.message || 'Could not reach the backend.' }));
    } finally { window.clearTimeout(timeout); }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101419' : '#f2f5f6');
    try { window.localStorage.setItem('vector-theme', theme); } catch { /* Keep the selected theme for this visit. */ }
  }, [theme]);
  useEffect(() => { refreshBackend(); }, []);
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('entered'); observer.unobserve(entry.target); } }), { threshold: 0.12 });
    document.querySelectorAll('[data-enter]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const stateLabel = { checking: 'Connecting', connected: 'Connected', starting: 'Starting', unconfigured: 'Setup required', timeout: 'Timed out', 'auth-failed': 'Authentication failed', 'server-unavailable': 'Server unavailable', 'connection-failed': 'Connection failed', unavailable: 'Disconnected' }[backend.status] || 'Disconnected';
  return <div className="app-frame" id="top">
    <header className="app-header">
      <a className="brand" href="#top" aria-label="VECTOR Studio home"><img src={theme === 'dark' ? logoLight : logo} alt="VECTOR Studio" /></a>
      <nav className={mobileOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        <a href="#search" onClick={() => setMobileOpen(false)}>Search</a><a href="#architecture" onClick={() => setMobileOpen(false)}>Architecture</a><a href="#collection" onClick={() => setMobileOpen(false)}>Collection</a>
        <a className="nav-source" href={repo} target="_blank" rel="noreferrer"><Github size={16} /> Source</a>
        <div className={`connection-pill state-${backend.status}`} title={backend.error || 'Backend health status'} role="status" aria-live="polite"><span className="connection-light"/><span>{stateLabel}</span>{backend.latencyMs !== null && backend.status === 'connected' && <span className="latency">{backend.latencyMs} ms</span>}{backend.status !== 'connected' && backend.status !== 'checking' && backend.status !== 'starting' && <button type="button" onClick={refreshBackend}>Retry</button>}</div>
        <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={theme === 'dark'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}<span>{theme === 'dark' ? 'Light' : 'Dark'}</span></button>
      </nav>
      <div className={`mobile-connection state-${backend.status}`} role="status" aria-live="polite"><span className="connection-light"/><span>{stateLabel}</span></div>
      <button className="menu-toggle" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
    </header>

    <main>
      <section className="search-stage" id="search">
        <div className="stage-atmosphere" aria-hidden="true"><VectorNetwork /></div>
        <div className="stage-inner">
          <div className="stage-copy" data-enter><p className="product-kicker"><span className="kicker-mark"/> Vector Studio <span className="kicker-divider">/</span> semantic image search</p><h1>Find the image<br/>you <em>mean.</em></h1><p className="stage-description">Search 8,000 Flickr images in plain language. Every result follows the same precise path: text, embedding, nearest match.</p><a className="text-link" href="#architecture">See how retrieval works <ArrowDown size={15}/></a></div>
          <div className="search-workspace" data-enter><SearchExperience backendStatus={backend.status} metric={backend.engine?.metric}/></div>
        </div>
        <div className="stage-foot"><span>VECTOR Studio</span><span>CLIP · exact vector search</span></div>
      </section>

      <section className="connection-context" aria-label="Connection information">
        <div className="connection-context-inner"><div className="context-state"><span className={`context-dot state-${backend.status}`}/><div><strong>{stateLabel}</strong><span>{backend.error || (backend.checkedAt ? `Health checked ${backend.checkedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Checking backend health…')}</span></div></div><p><strong>Render free instance</strong> may spin down when idle. The first search can take 50 seconds or more to wake. If a search fails while the backend appears connected, wait briefly and retry.</p></div>
      </section>

      <section className="architecture-section" id="architecture">
        <div className="section-head" data-enter><div><p className="section-label">The retrieval path</p><h2>Meaning in.<br/>Nearest images out.</h2></div><p>CLIP interprets the sentence as a 512-dimensional vector. VECTOR compares it against the stored collection using exact cosine similarity.</p></div>
        <div className="architecture-flow"><article className="flow-node" data-enter><span className="flow-index">01</span><Layers3/><h3>Encode</h3><p>CLIP turns text into a query embedding.</p><small>{backend.engine?.embedding_model || 'OpenAI CLIP ViT-B/32'}</small></article><div className="flow-connector"><span/></div><article className="flow-node" data-enter><span className="flow-index">02</span><Waypoints/><h3>Search</h3><p>VECTOR ranks stored image embeddings.</p><small>{backend.engine ? `${backend.engine.algorithm} · ${backend.engine.metric}` : 'Exact nearest-neighbour search'}</small></article><div className="flow-connector"><span/></div><article className="flow-node" data-enter><span className="flow-index">03</span><Database/><h3>Inspect</h3><p>Review matches with their original captions.</p><small>{backend.collection ? `${backend.collection.records.toLocaleString()} images · ${backend.collection.dimension} dimensions` : 'Flickr8k collection'}</small></article></div>
      </section>

      <section className="collection-band" id="collection"><div className="collection-title"><p className="section-label">The index</p><h2>A collection with<br/>clear provenance.</h2></div><div className="collection-facts"><div><span>Collection</span><strong>{backend.collection?.name || 'Flickr8k'}</strong></div><div><span>Vectors</span><strong>{backend.collection ? backend.collection.records.toLocaleString() : '8,000'}</strong></div><div><span>Dimensions</span><strong>{backend.collection?.dimension || 512}</strong></div><div><span>Inference</span><strong>{backend.engine ? `${backend.engine.inference_runtime} · ${backend.engine.precision} · ${backend.engine.device}` : 'ONNX Runtime · FP16 · CPU'}</strong></div></div></section>
    </main>
    <footer className="app-footer"><a href={repo} target="_blank" rel="noreferrer"><Github size={15}/> VECTOR source on GitHub <ArrowRight size={14}/></a><span>Built for precise retrieval.</span></footer>
  </div>;
}

export default App;
