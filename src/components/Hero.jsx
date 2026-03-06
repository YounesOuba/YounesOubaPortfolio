import { useEffect, useRef, useState, useCallback } from "react";
import useSound from "../hooks/useSound";

/* ── Tifinagh ── */
const TIFINAGH = ["ⵢ", "ⵓ", "ⵏ", "ⴻ", "ⵙ", "ⵣ", "ⵎ", "ⴰ", "ⵔ", "ⵡ", "ⵃ", "ⵍ"];

function FloatingTifinagh() {
    const letters = useRef(
        Array.from({ length: 18 }, (_, i) => ({
            id: i, char: TIFINAGH[i % TIFINAGH.length],
            x: Math.random() * 100, y: Math.random() * 100,
            size: Math.random() * 2 + 1,
            duration: Math.random() * 20 + 15,
            delay: Math.random() * 10,
            opacity: Math.random() * 0.12 + 0.04,
            drift: (Math.random() - 0.5) * 6,
        }))
    );
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
            {letters.current.map(l => (
                <span key={l.id} className="absolute font-mono select-none" style={{
                    left: `${l.x}%`, top: `${l.y}%`, fontSize: `${l.size}rem`,
                    opacity: l.opacity, color: "#c8ff00",
                    animation: `floatLetter ${l.duration}s ${l.delay}s ease-in-out infinite alternate`,
                    "--drift": `${l.drift}vw`,
                }}>{l.char}</span>
            ))}
        </div>
    );
}

/* ── Scramble hook ── */
const CHARS = "!@#$%^&*abcdefghijklmnopqrstuvwxyz01";
function useScramble(text, active, glowColor = "#000") {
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
                    s += `<span style="display:inline-block">${qi.to}</span>`;
                } else if (frame.current >= qi.start) {
                    if (!qi.char || Math.random() < .35) qi.char = CHARS[Math.floor(Math.random() * CHARS.length)];
                    s += `<span style="opacity:.5;color:${glowColor};display:inline-block">${qi.char}</span>`;
                } else {
                    s += `<span style="opacity:.25;display:inline-block">${qi.to}</span>`;
                }
            }
            setOut(s); frame.current++;
            if (done < q.current.length) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [active, text, glowColor]);
    return out;
}

/* ── Magnetic wrapper ── */
function useMagnetic() {
    const ref = useRef();
    const target = useRef({ x: 0, y: 0 });
    const cur = useRef({ x: 0, y: 0 });
    const raf = useRef();
    useEffect(() => {
        const lerp = (a, b, t) => a + (b - a) * t;
        const loop = () => {
            cur.current.x = lerp(cur.current.x, target.current.x, .18);
            cur.current.y = lerp(cur.current.y, target.current.y, .18);
            if (ref.current) ref.current.style.transform = `translate(${cur.current.x}px,${cur.current.y}px)`;
            raf.current = requestAnimationFrame(loop);
        };
        raf.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf.current);
    }, []);
    const onMove = useCallback((e) => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const str = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 130);
        target.current = { x: dx * str * .45, y: dy * str * .45 };
    }, []);
    const onLeave = useCallback(() => { target.current = { x: 0, y: 0 }; }, []);
    return { ref, onMove, onLeave };
}

/* ── Primary neon button ── */
function PrimaryBtn({ label, href }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(label, hov, "#333");
    const { ref, onMove, onLeave } = useMagnetic();
    const { tick, click } = useSound();
    return (
        <a ref={ref} href={href}
            onMouseEnter={() => { setHov(true); tick(); }}
            onMouseLeave={() => { onLeave(); setHov(false); }}
            onMouseMove={onMove}
            onClick={click}
            style={{
                fontFamily: "var(--ff-mono,monospace)", fontSize: ".62rem",
                letterSpacing: ".12em", textTransform: "uppercase", fontWeight: 700,
                padding: ".85rem 2.2rem", cursor: "pointer",
                textDecoration: "none", display: "inline-block",
                background: hov ? "#fff" : "#c8ff00", color: "#000",
                boxShadow: hov
                    ? "0 0 32px rgba(200,255,0,.6), 0 0 80px rgba(200,255,0,.25)"
                    : "0 0 16px rgba(200,255,0,.2)",
                transition: "background .25s, box-shadow .3s",
                willChange: "transform", minWidth: "7.5rem", textAlign: "center",
                position: "relative",
            }}
            dangerouslySetInnerHTML={{ __html: scrambled }}
        />
    );
}

/* ── Ghost button ── */
function GhostBtn({ label, href }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(label, hov, "#c8ff00");
    const { ref, onMove, onLeave } = useMagnetic();
    const { tick, click } = useSound();
    return (
        <a ref={ref} href={href}
            onMouseEnter={() => { setHov(true); tick(); }}
            onMouseLeave={() => { onLeave(); setHov(false); }}
            onMouseMove={onMove}
            onClick={click}
            style={{
                fontFamily: "var(--ff-mono,monospace)", fontSize: ".62rem",
                letterSpacing: ".12em", textTransform: "uppercase",
                padding: ".85rem 2.2rem", cursor: "pointer",
                textDecoration: "none", display: "inline-block",
                background: "transparent",
                color: hov ? "#fff" : "rgba(255,255,255,.6)",
                border: `1px solid ${hov ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.2)"}`,
                boxShadow: hov ? "0 0 20px rgba(255,255,255,.06), inset 0 0 20px rgba(255,255,255,.04)" : "none",
                transition: "color .25s, border-color .25s, box-shadow .3s",
                willChange: "transform", minWidth: "8rem", textAlign: "center",
            }}
            dangerouslySetInnerHTML={{ __html: scrambled }}
        />
    );
}

/* ── Main ── */
export default function Hero() {
    const [ready, setReady] = useState(false);
    useEffect(() => { const t = setTimeout(() => setReady(true), 100); return () => clearTimeout(t); }, []);

    return (
        <section className="min-h-screen flex flex-col justify-end px-6 pb-8 md:px-12 md:pb-12 relative overflow-hidden bg-[#0a0a0a]" id="top">
            <style>{`
                @keyframes floatLetter {
                    0%   { transform:translate(0,0) rotate(0deg); }
                    50%  { transform:translate(var(--drift),-3vh) rotate(8deg); }
                    100% { transform:translate(calc(var(--drift)*-.5),4vh) rotate(-5deg); }
                }
                @keyframes bounceY {
                    0%,100% { transform:translateY(0); }
                    50%     { transform:translateY(5px); }
                }
            `}</style>

            <FloatingTifinagh />

            {/* Ghost bg name */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none z-0" aria-hidden>
                <span className="font-display text-[clamp(6rem,18vw,18rem)] leading-[1] tracking-tight text-white/[0.04] transition-all duration-[1200ms] ease-out"
                    style={{ transform: ready ? "translateY(0)" : "translateY(-20px)", opacity: ready ? 1 : 0, transitionDelay: ".1s" }}>
                    YOUNES
                </span>
                <span className="font-display text-[clamp(6rem,18vw,18rem)] leading-[1] tracking-tight text-white/[0.04] transition-all duration-[1400ms] ease-out"
                    style={{ transform: ready ? "translateY(0)" : "translateY(120px)", opacity: ready ? 1 : 0, transitionDelay: ".25s", marginTop: "-.1em" }}>
                    OUBA
                </span>
            </div>

            {/* Radial glow */}
            <div className="absolute inset-0 pointer-events-none z-0"
                style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(200,255,0,0.04) 0%, transparent 70%)" }} />

            {/* Content */}
            <div className="relative z-10">
                {/* Eyebrow */}
                <p className="font-mono text-[0.62rem] tracking-[0.25em] uppercase text-[#c8ff00] mb-6 flex items-center gap-3 transition-all duration-700"
                    style={{ opacity: ready ? 1 : 0, transform: ready ? "translateY(0)" : "translateY(16px)", transitionDelay: ".5s" }}>
                    <span className="w-6 h-px bg-[#c8ff00] inline-block" />
                    Full-Stack Web Developer · Midelt, Morocco · 2025
                </p>

                {/* Name */}
                <h1 className="font-display leading-[0.88] tracking-wide text-white overflow-hidden" style={{ fontSize: "clamp(4.5rem,13vw,12rem)" }}>
                    <span className="block transition-all duration-[900ms] ease-out"
                        style={{ opacity: ready ? 1 : 0, transform: ready ? "translateX(0)" : "translateX(-60px)", transitionDelay: ".65s" }}>
                        YOUNES
                    </span>
                    <em className="not-italic text-[#c8ff00] block transition-all duration-[900ms] ease-out"
                        style={{ opacity: ready ? 1 : 0, transform: ready ? "translateY(0)" : "translateY(80px)", transitionDelay: ".85s" }}>
                        OUBA
                    </em>
                </h1>

                {/* Bottom row */}
                <div className="flex items-end justify-between mt-12 flex-wrap gap-6 transition-all duration-700"
                    style={{ opacity: ready ? 1 : 0, transform: ready ? "translateY(0)" : "translateY(24px)", transitionDelay: "1.1s" }}>

                    <p className="max-w-[380px] text-[0.9rem] font-light leading-[1.7] text-white/50">
                        I'm <strong className="text-white font-medium">Younes, </strong> a Full-Stack Developer who builds web products from the ground up.{" "}
                        <strong className="text-white font-medium">Clean code</strong> on the backend, interfaces that{" "}
                        <strong className="text-white font-medium">feel alive</strong> on the front.
                    </p>

                    <div className="flex flex-col items-center md:items-end gap-5 w-full md:w-auto">
                        <div className="flex gap-4 items-center justify-center md:justify-start">
                            <div data-cursor="VIEW">
                                <PrimaryBtn label="View Work" href="#work" />
                            </div>
                            <div data-cursor="HIRE">
                                <GhostBtn label="Get in Touch" href="#contact" />
                            </div>
                        </div>

                        {/* Scroll hint */}
                        <div className="font-mono text-[0.55rem] tracking-[0.2em] uppercase text-white/30 flex items-center justify-center md:justify-end gap-3 w-full md:w-auto">
                            <span>Scroll</span>
                            <div className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-sm text-white/40"
                                style={{ animation: "bounceY 1.8s ease-in-out infinite" }}>
                                ↓
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}