import { useState, useEffect, useRef, useCallback } from "react";
import useSound from "../hooks/useSound";
import blackLogo from "../assets/blackLogo.png";
import whiteLogo from "../assets/whiteLogo.png";

const STYLES = `
@keyframes revealChar {
  from { opacity:0; transform:translateY(6px); }
  to   { opacity:1; transform:translateY(0);   }
}
@keyframes burstIn {
  0%   { opacity:0; transform: translate(var(--bx,0),var(--by,0)) scale(.3) rotate(var(--br,0deg)); }
  60%  { opacity:1; transform: translate(calc(var(--bx,0) * 1.08),calc(var(--by,0) * 1.08)) scale(1.05) rotate(calc(var(--br,0deg) * 1.1)); }
  100% { opacity:1; transform: translate(var(--bx,0),var(--by,0)) scale(1) rotate(var(--br,0deg)); }
}
@keyframes burstOut {
  0%   { opacity:1; transform: translate(var(--bx,0),var(--by,0)) scale(1); }
  100% { opacity:0; transform: translate(0,0) scale(.2); }
}
@keyframes glitchLine {
  0%,100% { transform: scaleX(1); }
  50% { transform: scaleX(1.04) skewX(2deg); }
}
@keyframes triggerPulse {
  0%,100% { box-shadow: 0 0 0 0 rgba(200,255,0,0); }
  50% { box-shadow: 0 0 0 8px rgba(200,255,0,.15); }
}
@keyframes overlayFadeIn {
  from { opacity:0; backdrop-filter: blur(0px); }
  to   { opacity:1; backdrop-filter: blur(12px); }
}
@keyframes slideInUp {
  from { opacity:0; transform:translateY(20px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes lineGrow {
  from { width:0%; }
  to   { width:100%; }
}
@keyframes scanline {
  from { transform: translateY(-100%); }
  to   { transform: translateY(100vh); }
}
`;

const CHARS = "!@#$%^&*abcdefghijklmnopqrstuvwxyz01";

function useScramble(text, active) {
    const [out, setOut] = useState(text);
    const raf = useRef(); const frame = useRef(0); const q = useRef([]);
    useEffect(() => {
        if (!active) { setOut(text); return; }
        frame.current = 0;
        q.current = text.split("").map((c, i) => ({ to: c, start: i * 2, end: i * 2 + 6, char: "" }));
        const tick = () => {
            let s = ""; let done = 0;
            for (let i = 0; i < q.current.length; i++) {
                const qi = q.current[i];
                if (frame.current >= qi.end) {
                    done++;
                    s += `<span style="animation:revealChar .18s ${i * 28}ms both;display:inline-block">${qi.to}</span>`;
                } else if (frame.current >= qi.start) {
                    if (!qi.char || Math.random() < .35) qi.char = CHARS[Math.floor(Math.random() * CHARS.length)];
                    s += `<span style="opacity:.45;color:#c8ff00;display:inline-block">${qi.char}</span>`;
                } else {
                    s += `<span style="opacity:.2;display:inline-block">${qi.to}</span>`;
                }
            }
            setOut(s); frame.current++;
            if (done < q.current.length) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [active, text]);
    return out;
}

function NavLink({ label, href, filled }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(label, hov);
    const { tick, click } = useSound();
    return (
        <li style={{ listStyle: "none", position: "relative" }}>
            <a
                href={`#${href}`}
                onMouseEnter={() => { setHov(true); tick(); }}
                onClick={click}
                onMouseLeave={() => setHov(false)}
                style={{
                    fontFamily: "var(--ff-mono, monospace)",
                    fontSize: ".62rem", letterSpacing: ".18em",
                    textTransform: "uppercase", textDecoration: "none",
                    color: filled
                        ? (hov ? "#0a0a0a" : "rgba(0,0,0,.4)")
                        : (hov ? "#fff" : "rgba(255,255,255,.4)"),
                    transition: "color .2s",
                    display: "inline-block",
                }}
                dangerouslySetInnerHTML={{ __html: scrambled }}
            />
            <span style={{
                position: "absolute", bottom: -4, left: 0,
                height: "1px",
                width: hov ? "100%" : "0%",
                background: filled ? "#0a0a0a" : "#c8ff00",
                boxShadow: hov && !filled ? "0 0 8px #c8ff00, 0 0 16px #c8ff0055" : "none",
                transition: "width .38s cubic-bezier(.4,0,.2,1), box-shadow .38s",
                display: "block",
            }} />
        </li>
    );
}

function HireButton({ filled }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble("Hire Me", hov);
    const btnRef = useRef();
    const target = useRef({ x: 0, y: 0 });
    const current = useRef({ x: 0, y: 0 });
    const rafRef = useRef(null);
    const { tick, click } = useSound();

    useEffect(() => {
        const lerp = (a, b, t) => a + (b - a) * t;
        const loop = () => {
            current.current.x = lerp(current.current.x, target.current.x, .18);
            current.current.y = lerp(current.current.y, target.current.y, .18);
            if (btnRef.current) {
                btnRef.current.style.transform = `translate(${current.current.x}px,${current.current.y}px)`;
            }
            rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(rafRef.current);
    }, []);

    const onMove = useCallback((e) => {
        if (!btnRef.current) return;
        const r = btnRef.current.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const strength = Math.max(0, 1 - dist / 110);
        target.current = { x: dx * strength * .45, y: dy * strength * .45 };
    }, []);

    const onLeave = useCallback(() => {
        target.current = { x: 0, y: 0 };
        setHov(false);
    }, []);

    return (
        <a
            ref={btnRef}
            href="mailto:oubayounesouba@gmail.com"
            onMouseEnter={() => { setHov(true); tick(); }}
            onMouseLeave={onLeave}
            onMouseMove={onMove}
            onClick={click}
            style={{
                fontFamily: "var(--ff-mono, monospace)",
                fontSize: ".62rem", letterSpacing: ".12em",
                textTransform: "uppercase",
                padding: ".65rem 1.6rem",
                cursor: "pointer", textDecoration: "none",
                display: "inline-block",
                border: `1px solid ${filled ? "#0a0a0a" : "#fff"}`,
                background: filled
                    ? (hov ? "#fff" : "#0a0a0a")
                    : (hov ? "transparent" : "#fff"),
                color: filled
                    ? (hov ? "#0a0a0a" : "#fff")
                    : (hov ? "#fff" : "#0a0a0a"),
                transition: "background .3s, color .3s, box-shadow .3s",
                boxShadow: hov && !filled
                    ? "0 0 20px rgba(200,255,0,.25), 0 0 50px rgba(200,255,0,.12)"
                    : "none",
                willChange: "transform",
                minWidth: "5.5rem", textAlign: "center",
            }}
            dangerouslySetInnerHTML={{ __html: scrambled }}
        />
    );
}

/* ── Mobile Menu Overlay ── */
function MobileMenu({ open, onClose, filled }) {
    const { click, tick } = useSound();

    if (!open) return null;

    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 900,
            background: "rgba(10,10,10,0.92)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            animation: "overlayFadeIn 0.4s ease both",
        }}>
            {/* Scanline effect */}
            <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(rgba(18,16,16,0) 50%, rgba(0,0,0,0.25) 50%), linear-gradient(90deg, rgba(255,0,0,0.06), rgba(0,255,0,0.02), rgba(0,0,255,0.06))",
                backgroundSize: "100% 2px, 3px 100%",
                pointerEvents: "none", opacity: 0.15
            }} />

            <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "center", position: "relative" }}>
                {NAV_SECTIONS.map((s, i) => (
                    <li key={s} style={{
                        marginBottom: "2rem",
                        animation: `slideInUp 0.5s ease both ${i * 0.1}s`
                    }}>
                        <a href={`#${s}`}
                            onClick={() => { click(); onClose(); }}
                            onMouseEnter={tick}
                            style={{
                                fontFamily: "var(--ff-display, sans-serif)",
                                fontSize: "2.5rem", fontWeight: 800,
                                textTransform: "uppercase", textDecoration: "none",
                                color: "#fff", transition: "color 0.3s",
                                letterSpacing: "0.05em", display: "inline-block",
                                position: "relative"
                            }}
                            onMouseOver={e => e.currentTarget.style.color = "#c8ff00"}
                            onMouseOut={e => e.currentTarget.style.color = "#fff"}
                        >
                            {s}
                        </a>
                    </li>
                ))}
                <li style={{
                    marginTop: "3rem",
                    animation: `slideInUp 0.5s ease both ${NAV_SECTIONS.length * 0.1}s`
                }}>
                    <a href="mailto:oubayounesouba@gmail.com"
                        onClick={() => { click(); onClose(); }}
                        style={{
                            fontFamily: "var(--ff-mono, monospace)",
                            fontSize: "0.8rem", textTransform: "uppercase",
                            padding: "1rem 2.5rem", border: "1px solid #c8ff00",
                            color: "#c8ff00", textDecoration: "none",
                            background: "transparent", transition: "all 0.3s"
                        }}
                        onMouseOver={e => { e.currentTarget.style.background = "#c8ff00"; e.currentTarget.style.color = "#000"; }}
                        onMouseOut={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#c8ff00"; }}
                    >
                        Hire Me
                    </a>
                </li>
            </ul>

            {/* Close info */}
            <div style={{
                position: "absolute", bottom: "3rem",
                fontFamily: "var(--ff-mono, monospace)", fontSize: "0.6rem",
                color: "rgba(255,255,255,0.3)", letterSpacing: "0.2em",
                textTransform: "uppercase"
            }}>
                Tap anywhere to close
            </div>
        </div>
    );
}

/* ── Trigger Button (mobile) ── */
function TriggerButton({ open, onToggle, filled }) {
    return (
        <button
            onClick={onToggle}
            aria-label="Toggle menu"
            style={{
                width: "2.6rem", height: "2.6rem",
                border: `1px solid ${filled ? "rgba(0,0,0,.3)" : "rgba(200,255,0,.4)"}`,
                background: open
                    ? "#c8ff00"
                    : filled ? "rgba(0,0,0,.06)" : "rgba(10,10,10,.7)",
                backdropFilter: "blur(8px)",
                cursor: "pointer",
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: "5px",
                padding: 0,
                transition: "background .3s, border-color .3s",
                animation: !open ? "triggerPulse 2.5s ease infinite" : "none",
                flexShrink: 0,
                position: "relative",
                zIndex: 902,
            }}
        >
            {/* 3 glitch lines */}
            {[0, 1, 2].map(i => (
                <span key={i} style={{
                    display: "block",
                    height: "1.5px",
                    width: i === 1 ? "55%" : "80%",
                    background: open
                        ? "#0a0a0a"
                        : filled ? "#0a0a0a" : "#c8ff00",
                    transition: "transform .3s, opacity .3s, width .3s",
                    transform: open
                        ? i === 0 ? "translateY(6.5px) rotate(45deg)"
                            : i === 2 ? "translateY(-6.5px) rotate(-45deg)"
                                : "scaleX(0)"
                        : "none",
                    opacity: open && i === 1 ? 0 : 1,
                    animation: !open ? `glitchLine ${1.2 + i * .3}s ease infinite` : "none",
                    boxShadow: !open && !filled ? `0 0 4px #c8ff00` : "none",
                }} />
            ))}
        </button>
    );
}

const NAV_SECTIONS = ["about", "skills", "work", "contact"];

/* ── Main ── */
export default function Nav() {
    const [filled, setFilled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const containerRef = useRef();

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    useEffect(() => {
        const fn = () => setFilled(window.scrollY > 80);
        window.addEventListener("scroll", fn);
        return () => window.removeEventListener("scroll", fn);
    }, []);

    // Close on outside click
    useEffect(() => {
        if (!mobileOpen) return;
        const handler = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setMobileOpen(false);
            }
        };
        setTimeout(() => document.addEventListener("click", handler), 50);
        return () => document.removeEventListener("click", handler);
    }, [mobileOpen]);

    // Lock scroll when mobile open
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [mobileOpen]);

    return (
        <>
            <style>{STYLES}</style>

            {/* Subtle scanline overlay when mobile menu open */}
            {mobileOpen && (
                <div style={{
                    position: "fixed", inset: 0, zIndex: 799,
                    background: "rgba(0,0,0,.65)",
                    backdropFilter: "blur(2px)",
                    animation: "overlayFadeIn .3s ease both",
                    pointerEvents: "none",
                }}>
                    {/* scanline sweep */}
                    <div style={{
                        position: "absolute", left: 0, right: 0,
                        height: "80px",
                        background: "linear-gradient(transparent, rgba(200,255,0,.03), transparent)",
                        animation: "scanline 2.5s linear infinite",
                        pointerEvents: "none",
                    }} />
                </div>
            )}

            {isMobile && (
                <MobileMenu
                    open={mobileOpen}
                    onClose={() => setMobileOpen(false)}
                    filled={filled}
                />
            )}

            <nav style={{
                position: "fixed", top: 0, left: 0, right: 0, zIndex: 901,
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: isMobile ? "1rem 1.4rem" : "1.2rem 3rem",
                background: (filled && !mobileOpen) ? "rgba(245,242,238,.93)" : "transparent",
                backdropFilter: (filled && !mobileOpen) ? "blur(22px)" : "none",
                borderBottom: (filled && !mobileOpen) ? "1px solid rgba(0,0,0,.08)" : "1px solid transparent",
                boxShadow: (filled && !mobileOpen) ? "0 1px 30px rgba(0,0,0,.05)" : "none",
                transition: "background .5s ease, backdrop-filter .5s ease, border-bottom .5s ease, box-shadow .5s ease, padding .5s ease",
            }}>

                {/* Logo */}
                <a
                    href="#top"
                    style={{ display: "flex", alignItems: "center", transition: "opacity .3s", zIndex: 802 }}
                    onMouseEnter={e => e.currentTarget.style.opacity = ".65"}
                    onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                    onClick={() => { if (mobileOpen) setMobileOpen(false); }}
                >
                    <img
                        src={(filled && !mobileOpen) ? blackLogo : whiteLogo}
                        alt="Younes Ouba"
                        style={{
                            width: isMobile ? "5.5rem" : "7rem",
                            height: "auto",
                            marginTop: "-2rem", marginBottom: "-2rem",
                            display: "block", transition: "all .3s",
                        }}
                    />
                </a>

                {/* Desktop links */}
                {!isMobile && (
                    <>
                        <ul style={{ display: "flex", gap: "2.5rem", listStyle: "none", margin: 0, padding: 0 }}>
                            {NAV_SECTIONS.map(s => (
                                <NavLink key={s} label={s} href={s} filled={filled} />
                            ))}
                        </ul>
                        <HireButton filled={filled} />
                    </>
                )}

                {/* Mobile: Full-screen menu toggle */}
                {isMobile && (
                    <div
                        ref={containerRef}
                        style={{ position: "relative", display: "flex", alignItems: "center" }}
                    >
                        {/* Trigger Button */}
                        <TriggerButton
                            open={mobileOpen}
                            onToggle={() => setMobileOpen(v => !v)}
                            filled={filled}
                        />
                    </div>
                )}
            </nav>
        </>
    );
}