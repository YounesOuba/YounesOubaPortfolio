import { useState, useRef, useEffect, useCallback } from "react";
import useSound from "../hooks/useSound";
const API_BASE = "https://spotyflex.com/portfolioApi";

const STYLES = `
@keyframes glitch1 {
  0%,100%{ clip-path:inset(0 0 92% 0);    transform:translate(-5px,0) skewX(-2deg); }
  20%    { clip-path:inset(25% 0 55% 0);  transform:translate(5px,0)  skewX(1deg);  }
  40%    { clip-path:inset(55% 0 18% 0);  transform:translate(-3px,0) skewX(-1deg); }
  60%    { clip-path:inset(75% 0 8%  0);  transform:translate(4px,0)  skewX(2deg);  }
  80%    { clip-path:inset(8%  0 68% 0);  transform:translate(-4px,0) skewX(-2deg); }
}
@keyframes glitch2 {
  0%,100%{ clip-path:inset(45% 0 28% 0); transform:translate(5px,0);  opacity:.55; }
  30%    { clip-path:inset(8%  0 75% 0); transform:translate(-5px,0); opacity:.8;  }
  60%    { clip-path:inset(65% 0 8%  0); transform:translate(3px,0);  opacity:.45; }
}
@keyframes scanBeam {
  0%   { transform:translateY(-60px); opacity:0; }
  10%  { opacity:1; }
  90%  { opacity:1; }
  100% { transform:translateY(220px); opacity:0; }
}
@keyframes cardIn {
  from { opacity:0; transform:translate(-50%,-52%) rotate(-5deg) scale(0.82); filter:blur(8px); }
  to   { opacity:1; transform:translate(-50%,-60%) rotate(-2deg) scale(1);    filter:blur(0);   }
}
@keyframes cardOut {
  from { opacity:1; transform:translate(-50%,-60%) scale(1);    filter:blur(0);   }
  to   { opacity:0; transform:translate(-50%,-66%) scale(0.88); filter:blur(6px); }
}
@keyframes glowPulse {
  0%,100% { opacity:.5; }
  50%     { opacity:1;  }
}
@keyframes noiseShift {
  0%  { background-position:0 0;       }
  25% { background-position:10px -5px; }
  50% { background-position:-5px 10px; }
  75% { background-position:5px 5px;   }
}
@keyframes rowIn {
  from { opacity:0; transform:translateY(28px); }
  to   { opacity:1; transform:translateY(0);    }
}
@keyframes linkSlideIn {
  from { opacity:0; transform:translateY(10px) scale(.94); }
  to   { opacity:1; transform:translateY(0)    scale(1);   }
}
`;

/* ── palette — cream bg, strong contrast ── */
const PALETTE = [
    { row: "#0a0a0a", glow: "#c8ff00", tag: "#c8ff00" },   // neon lime
    { row: "#0a0a0a", glow: "#ff6b35", tag: "#ff6b35" },   // neon orange
    { row: "#0a0a0a", glow: "#00d4ff", tag: "#00d4ff" },   // electric blue
    { row: "#0a0a0a", glow: "#ff3cac", tag: "#ff3cac" },   // hot pink
    { row: "#0a0a0a", glow: "#a8ff3e", tag: "#a8ff3e" },   // acid green
];

/* ── SVG Icons ── */
const GlobeIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
);
const GithubIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S9 17.44 9 18v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
);

/* scramble */
const CHARS = "!<>-_\\/[]{}—=+*^?#@$%ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function useScramble(text, active) {
    const [out, setOut] = useState(text);
    const raf = useRef(); const frame = useRef(0); const q = useRef([]);
    useEffect(() => {
        if (!active) { setOut(text); return; }
        frame.current = 0;
        q.current = text.split("").map(() => ({ to: "", start: 0, end: 0, char: "" }));
        text.split("").forEach((c, i) => {
            q.current[i] = { to: c, start: Math.floor(Math.random() * 8), end: Math.floor(Math.random() * 8) + 10, char: "" };
        });
        const tick = () => {
            let s = ""; let done = 0;
            for (let i = 0; i < q.current.length; i++) {
                const qi = q.current[i];
                if (frame.current >= qi.end) { done++; s += qi.to; }
                else if (frame.current >= qi.start) {
                    if (!qi.char || Math.random() < .28) qi.char = CHARS[Math.floor(Math.random() * CHARS.length)];
                    s += `<span style="opacity:.45">${qi.char}</span>`;
                } else s += qi.to;
            }
            setOut(s); frame.current++;
            if (done < q.current.length) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [active, text]);
    return out;
}

/* floating image — stays away from cursor */
function FloatingImage({ src, visible, x, y, title, color }) {
    const [mounted, setMounted] = useState(false);
    const [glitching, setGlitching] = useState(false);
    const t = useRef();
    useEffect(() => {
        if (visible) {
            setMounted(true);
            const sched = () => { t.current = setTimeout(() => { setGlitching(true); setTimeout(() => { setGlitching(false); sched(); }, 170); }, 800 + Math.random() * 1500); };
            sched();
        } else {
            clearTimeout(t.current); setGlitching(false);
            const d = setTimeout(() => setMounted(false), 350);
            return () => clearTimeout(d);
        }
        return () => clearTimeout(t.current);
    }, [visible]);
    if (!mounted) return null;

    /* offset to the right so it never covers the row's left half where links live */
    const offsetX = x + 60;
    const offsetY = y;

    return (
        <div style={{
            position: "fixed", left: offsetX, top: offsetY,
            pointerEvents: "none", zIndex: 50,
            animation: visible ? "cardIn .42s cubic-bezier(.22,1,.36,1) forwards" : "cardOut .33s ease forwards",
        }}>
            <div style={{ position: "absolute", inset: -12, border: `1px solid ${color}66`, animation: "glowPulse 2s ease-in-out infinite" }} />
            <div style={{ position: "absolute", inset: -26, border: `1px solid ${color}22` }} />
            <div style={{
                width: 340, height: 200, position: "relative", overflow: "hidden",
                transform: "rotate(-2deg)",
                boxShadow: `0 0 0 1px ${color}33, 0 30px 80px rgba(0,0,0,.55), 0 0 80px ${color}18`,
            }}>
                {src
                    ? <img src={src} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    : <div style={{ width: "100%", height: "100%", background: "#0a0a0a", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10 }}>
                        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${color}12 1px,transparent 1px),linear-gradient(90deg,${color}12 1px,transparent 1px)`, backgroundSize: "28px 28px" }} />
                        <span style={{ fontFamily: "var(--ff-display,sans-serif)", fontSize: "2rem", color: `${color}18`, letterSpacing: ".06em", position: "relative" }}>{title}</span>
                        <span style={{ fontFamily: "var(--ff-mono,monospace)", fontSize: ".44rem", letterSpacing: ".3em", color: `${color}44`, textTransform: "uppercase" }}>no preview</span>
                    </div>
                }
                {glitching && <>
                    <div style={{ position: "absolute", inset: 0, overflow: "hidden", animation: "glitch1 .17s steps(1) infinite", mixBlendMode: "screen" }}>
                        {src ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "hue-rotate(100deg) saturate(3) contrast(1.5)" }} /> : <div style={{ position: "absolute", inset: 0, background: "#ff003c28" }} />}
                    </div>
                    <div style={{ position: "absolute", inset: 0, overflow: "hidden", animation: "glitch2 .17s steps(1) infinite", mixBlendMode: "screen" }}>
                        {src ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "hue-rotate(210deg) saturate(3) contrast(1.5)" }} /> : <div style={{ position: "absolute", inset: 0, background: "#00fff922" }} />}
                        <div style={{ position: "absolute", left: 0, right: 0, height: 2, top: `${20 + Math.random() * 55}%`, background: color, opacity: .6 }} />
                    </div>
                </>}
                <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.12) 2px,rgba(0,0,0,.12) 4px)" }} />
                <div style={{ position: "absolute", left: 0, right: 0, height: 55, background: `linear-gradient(to bottom,transparent,${color}1a,transparent)`, animation: "scanBeam 2s linear infinite", pointerEvents: "none" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: color, boxShadow: `0 0 12px ${color}, 0 0 28px ${color}88` }} />
                {[{ top: 6, left: 6, borderTop: `1.5px solid ${color}`, borderLeft: `1.5px solid ${color}` },
                { top: 6, right: 6, borderTop: `1.5px solid ${color}`, borderRight: `1.5px solid ${color}` },
                { bottom: 6, left: 6, borderBottom: `1.5px solid ${color}`, borderLeft: `1.5px solid ${color}` },
                { bottom: 6, right: 6, borderBottom: `1.5px solid ${color}`, borderRight: `1.5px solid ${color}` }
                ].map((s, i) => <div key={i} style={{ position: "absolute", width: 16, height: 16, ...s }} />)}
                <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.55) 100%)" }} />
            </div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, boxShadow: `0 0 8px ${color}`, display: "inline-block", animation: "glowPulse 1s ease-in-out infinite" }} />
                <span style={{ fontFamily: "var(--ff-mono,monospace)", fontSize: ".46rem", letterSpacing: ".24em", textTransform: "uppercase", color: `${color}88` }}>{title}</span>
            </div>
        </div>
    );
}

/* magnetic arrow */
function MagneticArrow({ hov, color }) {
    const ref = useRef(); const pos = useRef({ x: 0, y: 0 }); const cur = useRef({ x: 0, y: 0 }); const raf = useRef();
    useEffect(() => {
        if (!hov) { pos.current = { x: 0, y: 0 }; return; }
        const lerp = (a, b, t) => a + (b - a) * t;
        const loop = () => {
            cur.current.x = lerp(cur.current.x, pos.current.x, .18);
            cur.current.y = lerp(cur.current.y, pos.current.y, .18);
            if (ref.current) ref.current.style.transform = `translate(${cur.current.x}px,${cur.current.y}px)`;
            raf.current = requestAnimationFrame(loop);
        };
        raf.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf.current);
    }, [hov]);
    const onMove = useCallback((e) => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const str = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 120);
        pos.current = { x: dx * str * .5, y: dy * str * .5 };
    }, []);
    return (
        <span ref={ref} onMouseMove={onMove} onMouseLeave={() => { pos.current = { x: 0, y: 0 }; }}
            style={{
                fontSize: "1.5rem",
                color: hov ? color : "var(--muted,#ccc)",
                textShadow: hov ? `0 0 20px ${color}, 0 0 40px ${color}66` : "none",
                display: "inline-block",
                transition: "color .3s, text-shadow .3s",
                willChange: "transform",
            }}>
            ↗
        </span>
    );
}

/* ── Link button — solid bg so it's always readable ── */
function LinkBtn({ href, color, hov, icon: IconComp, label, delay = 0 }) {
    const [btnHov, setBtnHov] = useState(false);
    if (!href) return null;
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            onClick={e => e.stopPropagation()}
            onMouseEnter={() => setBtnHov(true)}
            onMouseLeave={() => setBtnHov(false)}
            title={label}
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: ".35rem",
                fontFamily: "var(--ff-mono,monospace)",
                fontSize: ".52rem",
                letterSpacing: ".12em",
                textTransform: "uppercase",
                textDecoration: "none",
                padding: ".4rem .9rem",
                /* solid bg — always visible regardless of what's behind */
                background: btnHov ? color : "#0a0a0a",
                color: btnHov ? "#0a0a0a" : color,
                border: `1px solid ${color}`,
                boxShadow: btnHov ? `0 0 16px ${color}88, 0 4px 20px rgba(0,0,0,.3)` : `0 2px 12px rgba(0,0,0,.2)`,
                transition: "background .2s, color .2s, box-shadow .2s, transform .2s",
                transform: btnHov ? "translateY(-2px)" : "translateY(0)",
                /* animate in/out with row hover */
                opacity: hov ? 1 : 0,
                pointerEvents: hov ? "auto" : "none",
                animation: hov ? `linkSlideIn .28s ${delay}ms both` : "none",
                zIndex: 200,
                position: "relative",
            }}
        >
            <IconComp />
            {label}
        </a>
    );
}

/* ── Project row ── */
function ProjectRow({ p, i, palette, onEnter, onLeave, onMove, isMobile }) {
    const [hov, setHov] = useState(false);
    const rowRef = useRef();
    const scrambled = useScramble(p.title.toUpperCase(), hov);
    const { glow, tag } = palette;
    const { tick } = useSound();

    const stack = Array.isArray(p.stack)
        ? p.stack
        : (typeof p.stack === "string" ? p.stack.split(",").map(s => s.trim()).filter(Boolean) : []);

    const onMouseMove = useCallback((e) => {
        onMove(e);
        if (!rowRef.current) return;
        const r = rowRef.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        rowRef.current.style.transform = `perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 5}deg)`;
    }, [onMove]);

    const onMouseLeave = useCallback(() => {
        setHov(false); onLeave();
        if (rowRef.current) rowRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }, [onLeave]);

    const hasLinks = p.url_live || p.url_github;

    return (
        <div
            ref={rowRef}
            style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "35px 1fr auto" : "60px 1fr auto auto",
                alignItems: "center",
                gap: isMobile ? "1.2rem" : "2rem",
                padding: isMobile ? "1.8rem 0" : "2rem 0",
                borderBottom: "1px solid var(--border,#e0ddd8)",
                cursor: "pointer",
                position: "relative",
                overflow: "visible",
                transition: "transform .12s ease-out, background .3s",
                transformStyle: "preserve-3d",
                willChange: "transform",
                animation: `rowIn .6s ${i * .1}s both`,
            }}
            onMouseEnter={() => { setHov(true); onEnter(p, glow); tick(); }}
            onMouseLeave={onMouseLeave}
            onMouseMove={onMouseMove}
        >
            {/* subtle bg wash */}
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg,${glow}06,${glow}0c,${glow}06)`, opacity: hov ? 1 : 0, transition: "opacity .35s", pointerEvents: "none" }} />
            {/* bottom neon line */}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: 2, background: `linear-gradient(90deg,transparent,${glow},transparent)`, boxShadow: hov ? `0 0 12px ${glow}, 0 0 28px ${glow}55` : "none", transformOrigin: "left", transform: hov ? "scaleX(1)" : "scaleX(0)", transition: "transform .45s cubic-bezier(.4,0,.2,1), box-shadow .45s" }} />

            {/* index */}
            <span style={{ fontFamily: "var(--ff-mono,monospace)", fontSize: ".52rem", letterSpacing: ".14em", color: hov ? glow : "var(--muted,#aaa)", textShadow: hov ? `0 0 12px ${glow}` : "none", transition: "color .25s, text-shadow .25s" }}>
                {p.no}
            </span>

            {/* main content — title + desc + links */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span
                    style={{
                        fontFamily: "var(--ff-display,sans-serif)",
                        fontSize: "clamp(1.3rem,3.5vw,2.6rem)",
                        letterSpacing: hov ? ".05em" : ".01em",
                        lineHeight: 1,
                        color: hov ? glow : "var(--ink,#0a0a0a)",
                        transition: "letter-spacing .4s, color .25s, text-shadow .25s",
                        textShadow: hov ? `0 0 32px ${glow}44` : "none",
                    }}
                    dangerouslySetInnerHTML={{ __html: scrambled }}
                />
                {p.description && (
                    <span style={{
                        fontFamily: "var(--ff-mono,monospace)", fontSize: ".6rem", color: "var(--muted,#888)",
                        lineHeight: 1.65, maxWidth: 480,
                        opacity: hov || isMobile ? 1 : 0,
                        transform: hov || isMobile ? "translateY(0)" : "translateY(6px)",
                        transition: "opacity .3s .05s, transform .3s .05s",
                    }}>
                        {p.description}
                    </span>
                )}

                {/* ── Links — solid black bg, always readable ── */}
                {hasLinks && (
                    <div style={{
                        display: "flex", gap: ".5rem", alignItems: "center",
                        marginTop: (hov || isMobile) ? ".5rem" : 0,
                        height: (hov || isMobile) ? "auto" : 0,
                        overflow: "visible",
                    }}>
                        <LinkBtn href={p.url_live} color={glow} hov={hov || isMobile} icon={GlobeIcon} label="Live Site" delay={0} />
                        <LinkBtn href={p.url_github} color={glow} hov={hov || isMobile} icon={GithubIcon} label="GitHub" delay={80} />
                    </div>
                )}

                {/* Mobile stack tags - right under links/desc */}
                {isMobile && stack.length > 0 && (
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: ".8rem" }}>
                        {stack.map((s, si) => (
                            <span key={s} style={{
                                fontFamily: "var(--ff-mono,monospace)", fontSize: ".42rem", letterSpacing: ".06em",
                                padding: ".2rem .4rem",
                                border: `1px solid ${hov ? tag + "77" : "var(--border,#e0ddd8)"}`,
                                color: hov ? tag : "var(--muted,#999)",
                                background: hov ? `${tag}10` : "transparent",
                                transition: "all .2s",
                            }}>
                                {s}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* stack tags - Desktop only */}
            {!isMobile && (
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end", maxWidth: 240 }}>
                    {stack.map((s, si) => (
                        <span key={s} style={{
                            fontFamily: "var(--ff-mono,monospace)", fontSize: ".48rem", letterSpacing: ".06em",
                            padding: ".25rem .65rem",
                            border: `1px solid ${hov ? tag + "77" : "var(--border,#e0ddd8)"}`,
                            color: hov ? tag : "var(--muted,#999)",
                            background: hov ? `${tag}10` : "transparent",
                            transition: `all .2s ${si * 30}ms`,
                        }}>
                            {s}
                        </span>
                    ))}
                </div>
            )}

            {/* magnetic arrow */}
            <MagneticArrow hov={hov} color={glow} />
        </div>
    );
}

/* ── Main ── */
export default function Work() {
    const [hovered, setHovered] = useState(null);
    const [activeColor, setActiveColor] = useState("#c8ff00");
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const [isMobile, setIsMobile] = useState(false);
    const smooth = useRef({ x: 0, y: 0 });
    const tgt = useRef({ x: 0, y: 0 });
    const raf = useRef();

    useEffect(() => {
        fetch(`${API_BASE}/projects/index.php`)
            .then(r => r.json())
            .then(data => { setProjects(Array.isArray(data) ? data : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    useEffect(() => {
        const lerp = (a, b, t) => a + (b - a) * t;
        const loop = () => {
            smooth.current.x = lerp(smooth.current.x, tgt.current.x, .08);
            smooth.current.y = lerp(smooth.current.y, tgt.current.y, .08);
            setPos({ x: smooth.current.x, y: smooth.current.y });
            raf.current = requestAnimationFrame(loop);
        };
        raf.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf.current);
    }, []);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const onMove = useCallback((e) => { tgt.current = { x: e.clientX, y: e.clientY }; }, []);
    const onEnter = useCallback((p, c) => { setHovered(p); setActiveColor(c); }, []);
    const onLeave = useCallback(() => setHovered(null), []);

    return (
        <>
            <style>{STYLES}</style>
            <section
                style={{ padding: isMobile ? "4rem 1.4rem" : "5rem 3rem 9rem", borderBottom: "1px solid var(--border,#e0ddd8)", position: "relative" }}
                id="work"
                onMouseMove={onMove}
            >
                {!isMobile && (
                    <FloatingImage
                        src={hovered?.image || null}
                        visible={!!hovered}
                        x={pos.x} y={pos.y}
                        title={hovered?.title || ""}
                        color={activeColor}
                    />
                )}

                <div style={{ marginBottom: "5rem" }}>
                    <p className="font-mono text-[0.6rem] tracking-[0.2em] uppercase text-muted mb-6 r">
                        03 — Selected Work
                    </p>
                    <h2 className="font-display text-[clamp(3rem,8vw,7rem)] tracking-wide leading-[0.9] r2">
                        SELECTED<br />
                        <span style={{ color: "#8fb800" }}>PROJECTS</span>
                    </h2>
                </div>

                <div style={{ perspective: "1200px" }}>
                    {loading ? (
                        <p className="font-mono text-[10px] text-muted">Loading projects...</p>
                    ) : projects.map((p, i) => (
                        <ProjectRow
                            key={p.id || i}
                            p={{ ...p, no: p.no || String(i + 1).padStart(2, "0") }}
                            i={i}
                            palette={PALETTE[i % PALETTE.length]}
                            onEnter={onEnter}
                            onLeave={onLeave}
                            onMove={onMove}
                            isMobile={isMobile}
                        />
                    ))}
                </div>
            </section>
        </>
    );
}