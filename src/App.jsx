import { useEffect, useState } from 'react';
import { ArrowRight, Check, CircleHelp, Database, Github, Image as ImageIcon, Layers3, Menu, Moon, Search, Sun, Waypoints, X } from 'lucide-react';
import logo from '../logo/vector-studio-logo.svg';
import logoLight from '../logo/vector-studio-logo-light.svg';
import resultStrip from '../assets/plates/result-strip.webp';

const repo = 'https://github.com/Utkarsh-creates/Vector/tree/main';

function StudioPreview() {
  const [query, setQuery] = useState('A red bicycle under a tree');
  const [notice, setNotice] = useState('');

  function submitSearch(event) {
    event.preventDefault();
    setNotice('Sample mode: the search backend is in development, so this query does not change the results yet.');
  }

  return (
    <div className="studio-window" aria-label="VECTOR Studio image search interface in sample mode">
      <div className="window-topline">
        <div className="window-product"><span className="mini-mark">V</span><span>VECTOR Studio</span><span className="preview-pill">Sample mode</span></div>
        <span className="illustrative-label"><span className="status-dot" /> Backend in development <CircleHelp size={15} /></span>
      </div>
      <form className="query-form" onSubmit={submitSearch}>
        <label htmlFor="query">Search images by description</label>
        <div className="query-row"><input id="query" type="search" placeholder="Try “a red bicycle under a tree”" value={query} onChange={(event) => setQuery(event.target.value)} /><button aria-label="Search sample workspace" type="submit"><Search size={17} /><span>Search</span></button></div>
      </form>
      <div className="pipeline">
        <div className="pipeline-step embed-step"><span className="step-icon"><Layers3 size={22} /></span><div><strong>External embedding</strong><small>Model connection is in development.</small></div></div>
        <ArrowRight className="pipeline-arrow" size={20} />
        <div className="pipeline-step vector-step"><span className="step-icon"><Waypoints size={21} /></span><div><strong>VECTOR retrieval</strong><small>Search integration is in development.</small></div></div>
      </div>
      <div className="preview-lower">
        <div className="embedding-panel">
          <div className="panel-title">Vector space <span>sample view</span></div>
          <div className="embedding-plot" aria-hidden="true">
            {Array.from({ length: 34 }, (_, index) => <i key={index} className={`embedding-point point-${index % 6}`} style={{ left: `${9 + ((index * 17) % 79)}%`, top: `${14 + ((index * 29 + index * index * 7) % 70)}%` }} />)}
            <i className="query-point" /><i className="result-point result-one" /><i className="result-point result-two" /><i className="result-point result-three" />
          </div>
          <div className="plot-legend"><span><i className="legend-query" /> Query</span><span><i className="legend-result" /> Top-K</span><span><i className="legend-other" /> Other vectors</span></div>
        </div>
        <div className="results-panel">
          <div className="panel-title">Sample results <span>fixed content</span></div>
          <div className="result-images" role="list" aria-label="Sample image results">
            {[0, 1, 2].map((index) => <div className={`result-photo photo-${index + 1}`} key={index} role="listitem"><img src={resultStrip} alt={index === 0 ? 'Sample image of a red bicycle in a park' : ''} /><span>{index === 0 ? 'Bicycle in the park' : index === 1 ? 'Under the trees' : 'Red bicycle'}</span></div>)}
          </div>
          <p className="results-note" role="status" aria-live="polite">{notice || 'These sample images stay fixed until search is connected.'}</p>
        </div>
      </div>
      <div className="window-footer"><span><i className="footer-dot" /> Exact Top-K integration in development</span><span>Sample search workspace</span></div>
    </div>
  );
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1210' : '#f4f3ed');
    try {
      window.localStorage.setItem('vector-theme', theme);
    } catch {
      // The theme switch still works for this visit if storage is unavailable.
    }
  }, [theme]);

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
            <a className="active" href="#top" onClick={() => setMobileOpen(false)}>Overview</a>
            <a href="#capabilities" onClick={() => setMobileOpen(false)}>Capabilities</a>
            <a href="#studio-preview" onClick={() => setMobileOpen(false)}>Studio preview</a>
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
            <p className="hero-description">VECTOR Studio makes the retrieval path visible—from an external model’s embeddings to exact Top-K search with VECTOR.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#workflow">Explore the workflow <ArrowRight size={17} /></a>
              <a className="button button-secondary" href={repo} target="_blank" rel="noreferrer"><Github size={17} /> VECTOR source</a>
            </div>
            <div className="hero-footnote"><span className="availability-dot" /> Studio interface <span className="footnote-divider">·</span> Powered by VECTOR</div>
          </div>
        </section>

        <section className="studio-demo-section" id="studio-preview">
          <div className="section-shell">
            <div className="studio-demo-heading" data-reveal><span>VECTOR STUDIO</span><h2>Image search</h2><p>Search controls are ready. Sample content stays fixed while the backend is in development.</p></div>
            <div className="hero-visual studio-demo-visual" data-reveal><StudioPreview /><div className="visual-caption"><span>QUERY → EMBEDDING → VECTOR SEARCH</span><span>Sample workspace</span></div></div>
          </div>
        </section>

        <section className="workflow-section" id="workflow">
          <div className="section-shell">
            <div className="section-heading" data-reveal><div><h2>From a query to a result.</h2></div><p>Bring your own embeddings. Keep each step visible, from the external model to the exact search.</p></div>
            <div className="workflow-track">
              <article className="workflow-step" data-reveal style={{ '--reveal-delay': '0ms' }}><div className="workflow-icon"><Layers3 size={23} /></div><div><h3>Embed outside VECTOR</h3><p>Use a model such as CLIP to turn text, images, or other content into vectors.</p><span className="step-caption">EXTERNAL MODEL</span></div></article>
              <ArrowRight className="workflow-arrow" />
              <article className="workflow-step" data-reveal style={{ '--reveal-delay': '110ms' }}><div className="workflow-icon vector-icon"><Waypoints size={23} /></div><div><h3>Search with VECTOR</h3><p>Store vectors in an in-memory collection and search with exact Top-K.</p><span className="step-caption">C++20 · VECTOR CORE</span></div></article>
              <ArrowRight className="workflow-arrow" />
              <article className="workflow-step" data-reveal style={{ '--reveal-delay': '220ms' }}><div className="workflow-icon"><ImageIcon size={23} /></div><div><h3>Retrieve your items</h3><p>Use returned vector IDs to map matches back to your application data.</p><span className="step-caption">YOUR APPLICATION</span></div></article>
            </div>
          </div>
        </section>

        <section className="capabilities-section section-shell" id="capabilities">
          <div className="section-heading capability-heading" data-reveal><div><h2>Search, with the details in view.</h2></div><p>VECTOR keeps the core retrieval path straightforward and understandable.</p></div>
          <div className="capability-layout">
            <div className="capability-lead" data-reveal><div className="capability-symbol"><Database size={27} /></div><h3>Powered by VECTOR.</h3><p>The core source behind Studio is VECTOR, the open-source C++20 search engine I built for exact Top-K retrieval.</p><a href={repo} target="_blank" rel="noreferrer">Explore VECTOR on GitHub <ArrowRight size={16} /></a></div>
            <div className="capability-list">
              <div className="capability-row" data-reveal style={{ '--reveal-delay': '0ms' }}><div><h3>Exact Top-K retrieval</h3><p>Search vectors directly and get the nearest results for a query.</p></div><Check size={17} /></div>
              <div className="capability-row" data-reveal style={{ '--reveal-delay': '65ms' }}><div><h3>Four distance metrics</h3><p>Euclidean, squared Euclidean, cosine similarity, and dot product.</p></div><Check size={17} /></div>
              <div className="capability-row" data-reveal style={{ '--reveal-delay': '130ms' }}><div><h3>Simple collection operations</h3><p>Fixed dimensions, automatic IDs, and add, retrieve, and remove.</p></div><Check size={17} /></div>
              <div className="capability-row" data-reveal style={{ '--reveal-delay': '195ms' }}><div><h3>Binary .vec import</h3><p>Bring vector data into a collection using the binary .vec format.</p></div><Check size={17} /></div>
            </div>
          </div>
          <div className="clarity-note" data-reveal><CircleHelp size={17} /><p><strong>Bring your own embeddings.</strong> VECTOR searches precomputed vectors; it does not generate embeddings. CLIP is an external model used in the Studio example.</p></div>
        </section>

      </main>

      <footer className="site-footer"><div className="section-shell footer-inner"><a className="footer-brand" href="#top"><img src={theme === 'dark' ? logoLight : logo} alt="VECTOR Studio" /></a><p>Visual search with the VECTOR C++20 engine.</p><a href={repo} target="_blank" rel="noreferrer">VECTOR on GitHub <ArrowRight size={15} /></a><span className="footer-copy">© {new Date().getFullYear()} VECTOR Studio</span></div></footer>
    </>
  );
}

export default App;
