import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { openCertificatePdf } from './certificatePdf';
import { ArrowDown, ArrowUpRight, CodeXml, Lock, Mail, Menu, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const projects = [
  { number: '01', type: 'Private project / Telegram commerce', title: 'Commerce Bot', description: 'A Telegram store that runs itself: catalog by category, QRIS and balance payments, deposits, withdrawals, an admin panel, and per-user transaction history. Real orders, real money, running on my own server.', stack: ['Python', 'Telegram Bot API', 'SQLite', 'QRIS'] },
  { number: '02', type: 'Private project / Go userbot', title: 'Multi-Account Watcher', description: 'A Go userbot that keeps 50+ Telegram accounts connected at once and reacts to group events in milliseconds. One process, one SQLite file, per-account queues and workers, built for races where a slow reply loses.', stack: ['Go', 'MTProto', 'SQLite', 'Linux'] },
  { number: '03', type: 'Open source / Documentation', title: 'DocForge', description: 'A documentation tool that turns scattered project notes into structured, readable output instead of another folder of half-finished markdown.', stack: ['TypeScript', 'React', 'Node.js'], link: 'https://github.com/ptraxzy/docforge', linkLabel: 'Open repository' },
  { number: '04', type: 'Open source / Linux desktop', title: 'Hyprland Slate', description: 'My Hyprland desktop setup: a tailored shell, system components, and a visual language that stays out of the way while I work.', stack: ['QML', 'Quickshell', 'Linux'], link: 'https://github.com/ptraxzy/hyprland-slate', linkLabel: 'Open repository' },
  { number: '05', type: 'Open source / Web', title: 'Photobox', description: 'A web photobox: open the page, take the shot, get the strip. Small, fast, and built to be used, not admired.', stack: ['TypeScript', 'React', 'Vite'], link: 'https://github.com/ptraxzy/photobox', linkLabel: 'Open repository' },
];

const LOGOS: Record<string, string> = {
  Go: '/logos/go.svg', Python: '/logos/python.svg', TypeScript: '/logos/typescript.svg', 'C#': '/logos/csharp.svg',
  React: '/logos/react.svg', Vite: '/logos/vite.svg', 'Node.js': '/logos/nodedotjs.svg',
  'Telegram Bot API': '/logos/telegram.svg', MTProto: '/logos/telegram.svg', SQLite: '/logos/sqlite.svg',
  Linux: '/logos/linux.svg', Nginx: '/logos/nginx.svg', Git: '/logos/git.svg', QML: '/logos/qt.svg', Quickshell: '/logos/hyprland.svg',
  Claude: '/logos/claude.svg', Codex: '/logos/codex.svg', Antigravity: '/logos/antigravity.svg', Figma: '/logos/figma.svg', Muse: '/logos/muse.svg', TanStack: '/logos/tanstack.svg',
};

const tools: { name: string; x: number; y: number; r: number }[] = [
  { name: 'Go', x: 2, y: 4, r: -6 }, { name: 'Python', x: 20, y: 0, r: 4 }, { name: 'TypeScript', x: 39, y: 6, r: -3 },
  { name: 'C#', x: 58, y: 1, r: 6 }, { name: 'React', x: 77, y: 5, r: -5 },
  { name: 'Vite', x: 8, y: 34, r: 5 }, { name: 'Node.js', x: 27, y: 30, r: -4 }, { name: 'Telegram Bot API', x: 46, y: 36, r: 3 },
  { name: 'SQLite', x: 65, y: 31, r: -6 }, { name: 'Linux', x: 84, y: 35, r: 4 },
  { name: 'Nginx', x: 3, y: 65, r: 4 }, { name: 'Git', x: 22, y: 61, r: -5 }, { name: 'Claude', x: 41, y: 67, r: 6 },
  { name: 'Codex', x: 60, y: 62, r: -3 }, { name: 'Antigravity', x: 79, y: 66, r: 5 }, { name: 'Figma', x: 30, y: 84, r: -4 },
  { name: 'Muse', x: 55, y: 85, r: 4 }, { name: 'TanStack', x: 74, y: 84, r: -5 },
];

function ToolsBoard() {
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [top, setTop] = useState(tools.length);
  const [z, setZ] = useState<Record<string, number>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ name: string; startX: number; startY: number; baseX: number; baseY: number; active: boolean; timer: number } | null>(null);
  useEffect(() => {
    const el = boardRef.current; if (!el) return;
    const block = (ev: TouchEvent) => { if (drag.current?.active) ev.preventDefault(); };
    el.addEventListener('touchmove', block, { passive: false });
    return () => el.removeEventListener('touchmove', block);
  }, []);
  const activate = () => {
    const d = drag.current; if (!d || d.active) return;
    d.active = true; setDragging(d.name);
    if (navigator.vibrate) navigator.vibrate(10);
  };
  const onDown = (name: string) => (e: ReactPointerEvent<HTMLDivElement>) => {
    const base = offsets[name] ?? { x: 0, y: 0 };
    const isTouch = e.pointerType === 'touch';
    drag.current = { name, startX: e.clientX, startY: e.clientY, baseX: base.x, baseY: base.y, active: !isTouch, timer: 0 };
    if (isTouch) drag.current.timer = window.setTimeout(activate, 350);
    else { setDragging(name); (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId); }
    setTop((t) => t + 1); setZ((m) => ({ ...m, [name]: top + 1 }));
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.startX; const dy = e.clientY - d.startY;
    if (!d.active) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) { window.clearTimeout(d.timer); activate(); }
      else if (Math.abs(dy) > 12) { window.clearTimeout(d.timer); drag.current = null; return; }
      else return;
    }
    setOffsets((m) => ({ ...m, [d.name]: { x: d.baseX + dx, y: d.baseY + dy } }));
  };
  const onUp = () => { if (drag.current) window.clearTimeout(drag.current.timer); drag.current = null; setDragging(null); };
  return (
    <div>
      <div className="tools-board" ref={boardRef} aria-label="Tools, drag the cards around">
        {tools.map((tool, i) => {
          const o = offsets[tool.name] ?? { x: 0, y: 0 };
          return (
            <div key={tool.name} className={`tool-polaroid${dragging === tool.name ? ' dragging' : ''}`} role="img" aria-label={tool.name}
              style={{ left: `${tool.x}%`, top: `${tool.y}%`, zIndex: z[tool.name] ?? i + 1, transform: `translate(${o.x}px, ${o.y}px)` }}
              onPointerDown={onDown(tool.name)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onContextMenu={(e) => e.preventDefault()}>
              <div className="tool-polaroid-inner" style={{ transform: `rotate(${tool.r}deg)` }}>
                <img src={LOGOS[tool.name]} alt="" draggable={false} />
                <span>{tool.name.replace(' Bot API', '')}</span>
              </div>
            </div>
          );
        })}
      </div>
      <button className="tools-reset" onClick={() => { setOffsets({}); setZ({}); }}>Reset tools</button>
    </div>
  );
}

const PREVIEWS: Record<string, { img?: string; title: string; desc: string }> = {
  'https://github.com/ptraxzy': { img: '/previews/github-profile.svg', title: 'github.com/ptraxzy', desc: 'GitHub profile, public repos and contributions.' },
  'https://github.com/ptraxzy/docforge': { img: '/previews/docforge.svg', title: 'ptraxzy/docforge', desc: 'Documentation tool on GitHub.' },
  'https://github.com/ptraxzy/hyprland-slate': { img: '/previews/hyprland-slate.svg', title: 'ptraxzy/hyprland-slate', desc: 'Hyprland desktop setup on GitHub.' },
  'https://github.com/ptraxzy/photobox': { img: '/previews/photobox.svg', title: 'ptraxzy/photobox', desc: 'Web photobox on GitHub.' },
  'mailto:putraagifary12@gmail.com': { title: 'putraagifary12@gmail.com', desc: 'Send me an email about a project.' },
};

function PreviewLink({ href, className, children, label, align = 'center' }: { href: string; className?: string; children: React.ReactNode; label?: string; align?: 'center' | 'left' | 'right' }) {
  const [show, setShow] = useState(false);
  const preview = PREVIEWS[href];
  const enabled = () => window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 721px)').matches;
  return (
    <a href={href} className={`preview-link ${className ?? ''}`} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" aria-label={label}
      onMouseEnter={() => { if (preview && enabled()) setShow(true); }}
      onMouseLeave={() => setShow(false)}
      onFocus={() => { if (preview && enabled()) setShow(true); }}
      onBlur={() => setShow(false)}>
      {children}
      {preview && show && (
        <span className={`link-preview link-preview-${align}`} role="tooltip">
          {preview.img && <img src={preview.img} alt="" loading="lazy" />}
          <strong>{preview.title}</strong>
          <small>{preview.desc}</small>
        </span>
      )}
    </a>
  );
}
function TechTag({ name }: { name: string }) {
  const logo = LOGOS[name];
  return <li>{logo && <img src={logo} alt="" width={14} height={14} loading="lazy" />}<span>{name}</span></li>;
}

function Hero({ onScrollToProjects }: { onScrollToProjects: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.editorial-frame', { y: 32, opacity: 0, duration: 0.9 })
        .from('.editorial-nav', { y: -18, opacity: 0, duration: 0.55 }, '-=0.55')
        .fromTo('.editorial-portrait', { scale: 1.12, clipPath: 'inset(100% 0 0 0)' }, { scale: 1, clipPath: 'inset(0% 0 0 0)', duration: 1.25 }, '-=0.35')
        .from('.editorial-name span', { yPercent: 115, opacity: 0, stagger: 0.12, duration: 0.95 }, '-=0.85')
        .from('.editorial-meta, .editorial-socials, .editorial-scroll-cue', { y: 18, opacity: 0, stagger: 0.1, duration: 0.55 }, '-=0.5')
        .from('.editorial-statement > *', { y: 24, opacity: 0, stagger: 0.12, duration: 0.6 }, '-=0.35');
      gsap.to('.editorial-portrait', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.editorial-name', { yPercent: -18, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="editorial-hero" ref={ref} aria-labelledby="editorial-title">
      <div className="editorial-frame">
        <header className="editorial-nav">
          <a className="editorial-wordmark" href="#top">PUTRA / PORTFOLIO</a>
          <nav aria-label="Primary navigation">
            <a href="#about">About</a><a href="#projects">Work</a><a href="#stack">Stack</a><a href="#contact">Contact</a>
          </nav>
          <button className="editorial-menu" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>
        {open && (
          <nav className="editorial-mobile-nav" aria-label="Mobile navigation">
            <a href="#about" onClick={() => setOpen(false)}>About</a>
            <a href="#projects" onClick={() => setOpen(false)}>Work</a>
            <a href="#stack" onClick={() => setOpen(false)}>Stack</a>
            <a href="#contact" onClick={() => setOpen(false)}>Contact</a>
          </nav>
        )}
        <div className="editorial-portrait-wrap">
          <img className="editorial-portrait" src="/profile-hero.svg" alt="Portrait of Muhammad Putra" width={727} height={965} />
        </div>
        <h1 className="editorial-name" id="editorial-title" aria-label="Muhammad Putra">
          <span>MUHAMMAD</span><span>PUTRA</span>
        </h1>
        <div className="editorial-socials" aria-label="Contact links">
          <PreviewLink href="https://github.com/ptraxzy" label="GitHub" align="left"><CodeXml size={17} /></PreviewLink>
          <PreviewLink href="mailto:putraagifary12@gmail.com" label="Email" align="left"><Mail size={17} /></PreviewLink>
        </div>
        <div className="editorial-meta">
          <p>SOFTWARE DEVELOPER, MALANG</p>
          <p>Telegram bots, Go services,<br />and web tools that run in production.</p>
        </div>
        <button className="editorial-scroll-cue" onClick={onScrollToProjects}>
          <span>Selected work</span><ArrowDown size={18} />
        </button>
      </div>
      <div className="editorial-statement">
        <p>I build bots and tools people<br />actually pay to use.</p>
        <button onClick={onScrollToProjects}>See the work <ArrowDown size={18} /></button>
      </div>
    </section>
  );
}

function Sections() {
  const [certOpen, setCertOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.editorial-reveal:not(.editorial-project)').forEach((item) => {
        gsap.fromTo(item, { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 88%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('.editorial-project').forEach((row) => {
        gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 90%', once: true } })
          .fromTo(row, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 })
          .from(row.querySelectorAll('.editorial-project-topline, .editorial-project-core > *, .editorial-project-footer'), { y: 18, autoAlpha: 0, stagger: 0.09, duration: 0.65, ease: 'power3.out', clearProps: 'transform' }, '-=0.15');
      });
      gsap.from('.tool-polaroid-inner', { scale: 0.5, autoAlpha: 0, y: 40, stagger: { each: 0.05, from: 'random' }, duration: 0.7, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.tools-board', start: 'top 85%', once: true }, clearProps: 'scale,translate' });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <div className="editorial-page" ref={ref}>
      <div className="editorial-marquee" aria-hidden="true"><div className="editorial-marquee-track">{Array.from({ length: 2 }).map((_, i) => <span key={i}>TELEGRAM BOTS&nbsp;&nbsp;·&nbsp;&nbsp;QRIS PAYMENTS&nbsp;&nbsp;·&nbsp;&nbsp;GO SERVICES&nbsp;&nbsp;·&nbsp;&nbsp;WEB TOOLS&nbsp;&nbsp;·&nbsp;&nbsp;RUNNING IN PRODUCTION&nbsp;&nbsp;·&nbsp;&nbsp;</span>)}</div></div>
      <section className="editorial-section editorial-about" id="about">
        <p className="editorial-kicker editorial-reveal">About / Malang, Indonesia</p>
        <div className="editorial-about-layout">
          <h2 className="editorial-reveal">SMALL SYSTEMS,<br /><em>KEPT RUNNING.</em></h2>
          <div className="editorial-about-copy editorial-reveal">
            <p>I am Putra, a software developer from Malang. Most of my work is Telegram bots and the services behind them: payments, stock, admin panels, and the boring parts that decide whether a system survives real users.</p>
            <p>I run my own server, read my own logs, and fix what breaks. If it is on this page, it either runs in production or the code is public.</p>
            <PreviewLink className="editorial-text-link" href="https://github.com/ptraxzy">github.com/ptraxzy <ArrowUpRight size={17} /></PreviewLink>
          </div>
        </div>
      </section>
      <section className="editorial-achievements" id="achievements" aria-label="Achievements">
        <div className="achievement-row editorial-reveal">
          <button type="button" className="achievement-thumb" onClick={() => setCertOpen(true)} aria-label="Besarkan sertifikat JHIC 2026">
            <img src="/certificate.svg" alt="Sertifikat Grand Finalist JHIC 2026 Web Development" loading="lazy" />
          </button>
          <div className="achievement-copy">
            <p className="editorial-kicker">Achievements</p>
            <strong>Grand Finalist, Web Development</strong>
            <small>Jagoan Hosting Innovation Competition (JHIC) 2026. 12 September sampai 30 November 2026. Klik sertifikatnya buat membesarkan.</small>
          </div>
        </div>
      </section>
      <section className="editorial-section editorial-work" id="projects">
        <div className="editorial-section-heading editorial-reveal">
          <p className="editorial-kicker">Selected work</p>
          <h2>THINGS THAT<br /><em>RUN.</em></h2>
          <p className="editorial-heading-copy">Two private systems that handle real users and payments, plus the open source work around them.</p>
        </div>
        <div className="editorial-work-list">
          {projects.map((project) => (
            <article className="editorial-project editorial-reveal" key={project.number}>
              <div className="editorial-project-topline"><span>{project.number}</span><span>{project.type}</span></div>
              <div className="editorial-project-core"><h3>{project.title}</h3><p>{project.description}</p></div>
              <div className="editorial-project-footer">
                <ul>{project.stack.map((item) => <TechTag key={item} name={item} />)}</ul>
                {project.link ? (
                  <PreviewLink className="editorial-project-link" href={project.link} align="right">{project.linkLabel} <ArrowUpRight size={16} /></PreviewLink>
                ) : (
                  <span className="editorial-project-private"><Lock size={14} /> Private project</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="editorial-stack" id="stack">
        <div className="editorial-stack-inner">
          <p className="editorial-kicker editorial-reveal">Stack</p>
          <h2 className="editorial-reveal">WHAT I<br /><em>USE.</em></h2>
          <ToolsBoard />
        </div>
      </section>
      <section className="editorial-contact" id="contact">
        <div className="editorial-contact-top editorial-reveal"><span>Open to selected work</span><span>Bots, tools, web</span></div>
        <h2 className="editorial-reveal">HAVE A PROJECT<br /><em>IN MIND?</em></h2>
        <PreviewLink className="editorial-contact-link editorial-reveal" href="mailto:putraagifary12@gmail.com">Email me <ArrowUpRight size={28} /></PreviewLink>
        <div className="editorial-contact-links editorial-reveal">
          <PreviewLink href="https://github.com/ptraxzy"><CodeXml size={18} /> github.com/ptraxzy <ArrowUpRight size={15} /></PreviewLink>
          <PreviewLink href="mailto:putraagifary12@gmail.com"><Mail size={18} /> putraagifary12@gmail.com <ArrowUpRight size={15} /></PreviewLink>
        </div>
        <footer className="editorial-footer editorial-reveal">
          <span>© {new Date().getFullYear()} Muhammad Putra</span>
          <a href="#top">Back to top</a>
          <span>Malang, Indonesia</span>
        </footer>
      </section>
      {certOpen && (
        <div className="cert-lightbox" role="dialog" aria-modal="true" aria-label="Sertifikat JHIC 2026" onClick={() => setCertOpen(false)}>
          <button type="button" className="cert-close" aria-label="Tutup" onClick={() => setCertOpen(false)}><X size={22} /></button>
          <figure onClick={(e) => e.stopPropagation()}>
            <a href="#" onClick={(e) => { e.preventDefault(); openCertificatePdf(); }} aria-label="Buka PDF sertifikat">
              <img src="/certificate.svg" alt="Sertifikat Grand Finalist JHIC 2026 Web Development" />
            </a>
            <figcaption>Grand Finalist JHIC 2026, Web Development. Klik gambar buat buka PDF aslinya.</figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <main id="top">
      <Hero onScrollToProjects={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })} />
      <Sections />
    </main>
  );
}
