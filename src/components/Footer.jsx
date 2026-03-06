import { useState, useRef, useEffect, useCallback } from "react";
import whiteLogo from "../assets/whiteLogo.png";

/* ── Scramble ── */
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
                if (frame.current >= qi.end) { done++; s += `<span style="display:inline-block">${qi.to}</span>`; }
                else if (frame.current >= qi.start) {
                    if (!qi.char || Math.random() < .35) qi.char = CHARS[Math.floor(Math.random() * CHARS.length)];
                    s += `<span style="opacity:.45;color:#c8ff00;display:inline-block">${qi.char}</span>`;
                } else s += `<span style="opacity:.2;display:inline-block">${qi.to}</span>`;
            }
            setOut(s); frame.current++;
            if (done < q.current.length) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [active, text]);
    return out;
}

/* ── Magnetic ── */
function useMagnetic() {
    const ref = useRef();
    const target = useRef({ x: 0, y: 0 });
    const cur = useRef({ x: 0, y: 0 });
    const rafRef = useRef();
    useEffect(() => {
        const lerp = (a, b, t) => a + (b - a) * t;
        const loop = () => {
            cur.current.x = lerp(cur.current.x, target.current.x, .18);
            cur.current.y = lerp(cur.current.y, target.current.y, .18);
            if (ref.current) ref.current.style.transform = `translate(${cur.current.x}px,${cur.current.y}px)`;
            rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(rafRef.current);
    }, []);
    const onMove = useCallback((e) => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const str = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 100);
        target.current = { x: dx * str * .45, y: dy * str * .45 };
    }, []);
    const onLeave = useCallback(() => { target.current = { x: 0, y: 0 }; }, []);
    return { ref, onMove, onLeave };
}

/* ── Nav link with scramble ── */
function FooterLink({ label }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(label, hov);
    return (
        <a
            href={`#${label.toLowerCase()}`}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                fontFamily: "var(--ff-mono, monospace)",
                fontSize: ".58rem",
                letterSpacing: ".14em",
                textTransform: "uppercase",
                textDecoration: "none",
                color: hov ? "#c8ff00" : "rgba(255,255,255,.3)",
                transition: "color .2s",
                position: "relative",
            }}
            dangerouslySetInnerHTML={{ __html: scrambled }}
        />
    );
}

/* ── Back to top button ── */
function BackToTop() {
    const [hov, setHov] = useState(false);
    const { ref, onMove, onLeave } = useMagnetic();

    return (
        <button
            ref={ref}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => { onLeave(); setHov(false); }}
            onMouseMove={onMove}
            aria-label="Back to top"
            style={{
                width: 44, height: 44,
                borderRadius: "50%",
                border: `1px solid ${hov ? "#c8ff00" : "rgba(255,255,255,.12)"}`,
                background: "transparent",
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: hov ? "#c8ff00" : "rgba(255,255,255,.3)",
                fontSize: "1rem",
                boxShadow: hov ? "0 0 18px rgba(200,255,0,.2)" : "none",
                transition: "border-color .25s, color .25s, box-shadow .25s",
                willChange: "transform",
                transform: hov ? "translateY(-1px)" : "translateY(0)",
            }}
        >
            <span style={{
                display: "inline-block",
                transform: hov ? "translateY(-2px)" : "translateY(0)",
                transition: "transform .25s",
            }}>↑</span>
        </button>
    );
}

/* ── Main ── */
export default function Footer() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const px = isMobile ? "1rem" : "3rem";

    return (
        <footer style={{ background: "#0a0a0a", borderTop: "1px solid rgba(255,255,255,.05)" }}>

            {/* Top strip — marquee feel */}
            <div style={{
                borderBottom: "1px solid rgba(255,255,255,.05)",
                padding: isMobile ? ".8rem 1rem" : "1rem 3rem",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                gap: "0.5rem",
            }}>
                <span style={{
                    fontFamily: "var(--ff-mono, monospace)",
                    fontSize: isMobile ? ".44rem" : ".52rem",
                    letterSpacing: isMobile ? ".15em" : ".25em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,.15)",
                }}>
                    Available for freelance {isMobile ? "" : "· Open to opportunities"}
                </span>
                <span style={{
                    fontFamily: "var(--ff-mono, monospace)",
                    fontSize: isMobile ? ".44rem" : ".52rem",
                    letterSpacing: ".2em",
                    color: "#c8ff00",
                    opacity: .6,
                }}>
                    ⵢⵓⵏⴻⵙ ⵓⴱⴱⴰ
                </span>
            </div>

            {/* Main footer row */}
            <div style={{
                padding: isMobile ? "2rem 1rem" : "3.5rem 3rem 3rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                rowGap: "2.5rem",
                columnGap: "1rem",
            }}>
                {/* Logo / signature */}
                <a
                    href="#top"
                    style={{
                        width: isMobile ? "5.5rem" : "8rem",
                        height: "auto",
                        display: "block",
                        transition: "opacity .3s",
                        zIndex: 10,
                        order: 1
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = ".7"}
                    onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                >
                    <img src={whiteLogo} alt="Younes Ouba's Logo" style={{ width: "100%", height: "auto" }} />
                </a>

                {/* Right — back to top */}
                <div style={{ order: isMobile ? 2 : 3 }}>
                    <BackToTop />
                </div>

                {/* Nav links */}
                <nav style={{
                    display: "flex",
                    gap: isMobile ? "1.5rem" : "2rem",
                    flexWrap: "wrap",
                    justifyContent: isMobile ? "flex-start" : "center",
                    order: isMobile ? 3 : 2,
                    width: isMobile ? "100%" : "auto",
                }}>
                    {["About", "Skills", "Work", "Contact"].map(link => (
                        <FooterLink key={link} label={link} />
                    ))}
                </nav>
            </div>

            {/* Bottom — copyright */}
            <div style={{
                padding: isMobile ? "1rem 1rem 1.5rem" : "1.2rem 3rem 1.8rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                rowGap: ".8rem",
                columnGap: "1.5rem",
                borderTop: "1px solid rgba(255,255,255,.04)",
            }}>
                <p style={{
                    fontFamily: "var(--ff-mono, monospace)",
                    fontSize: ".46rem",
                    letterSpacing: ".1em",
                    color: "rgba(255,255,255,.2)",
                    margin: 0,
                }}>
                    © {new Date().getFullYear()} Younes Ouba · All rights reserved
                </p>
                <p style={{
                    fontFamily: "var(--ff-mono, monospace)",
                    fontSize: ".46rem",
                    letterSpacing: ".1em",
                    color: "rgba(255,255,255,.12)",
                    margin: 0,
                }}>
                    Built with Passion & Love
                </p>
            </div>
        </footer>
    );
}