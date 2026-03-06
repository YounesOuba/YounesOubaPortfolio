import { useState, useRef, useEffect, useCallback } from "react";
import useSound from "../hooks/useSound";
import MyPic from "../assets/MyPic.png";
import CVEnglish from "../assets/CV_EN.pdf";
import CVFrench from "../assets/CV_FR.pdf";

/* ── SVG Icons ── */
const Icons = {
    Mail: () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    ),
    Phone: () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.64 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l.81-.81a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 17.92z" />
        </svg>
    ),
    Pin: () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
        </svg>
    ),
    GitHub: () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S9 17.44 9 18v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    ),
    LinkedIn: () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" />
        </svg>
    ),
    Download: () => (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
        </svg>
    ),
};

/* ── Scramble hook ── */
const CHARS = "!@#$%^&*abcdefghijklmnopqrstuvwxyz01";
function useScramble(text, active, glowColor = "#0a0a0a") {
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
                    s += `<span style="opacity:.45;color:${glowColor};display:inline-block">${qi.char}</span>`;
                } else s += `<span style="opacity:.2;display:inline-block">${qi.to}</span>`;
            }
            setOut(s); frame.current++;
            if (done < q.current.length) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [active, text, glowColor]);
    return out;
}

/* ── Magnetic hook ── */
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
        const str = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 120);
        target.current = { x: dx * str * .4, y: dy * str * .4 };
    }, []);
    const onLeave = useCallback(() => { target.current = { x: 0, y: 0 }; }, []);
    return { ref, onMove, onLeave };
}

/* ── CV Button ── */
function CVButton({ label, href, primary }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(label, hov, primary ? "#aaa" : "#c8ff00");
    const { ref, onMove, onLeave } = useMagnetic();
    const { tick, click } = useSound();

    return (
        <a
            ref={ref}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => { setHov(true); tick(); }}
            onMouseLeave={() => { onLeave(); setHov(false); }}
            onMouseMove={onMove}
            onClick={click}
            style={{
                fontFamily: "var(--ff-mono, monospace)",
                fontSize: ".6rem",
                letterSpacing: ".14em",
                textTransform: "uppercase",
                padding: ".75rem 1.8rem",
                cursor: "pointer",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: ".6rem",
                willChange: "transform",
                transition: "background .25s, color .25s, box-shadow .25s, border-color .25s",
                ...(primary ? {
                    background: hov ? "#f5f2ee" : "#0a0a0a",
                    color: hov ? "#0a0a0a" : "#fff",
                    border: "1px solid #0a0a0a",
                    boxShadow: hov ? "0 6px 28px rgba(0,0,0,.1)" : "none",
                } : {
                    background: "transparent",
                    color: hov ? "#0a0a0a" : "var(--muted, #888)",
                    border: `1px solid ${hov ? "#0a0a0a" : "var(--border, #e0ddd8)"}`,
                }),
            }}
        >
            <span style={{
                display: "inline-flex",
                alignItems: "center",
                transform: hov ? "translateY(2px)" : "translateY(0)",
                transition: "transform .3s cubic-bezier(.4,0,.2,1)",
                color: primary ? (hov ? "#0a0a0a" : "#c8ff00") : (hov ? "#0a0a0a" : "var(--muted)"),
            }}>
                <Icons.Download />
            </span>
            <span dangerouslySetInnerHTML={{ __html: scrambled }} />
        </a>
    );
}

/* ── Contact row ── */
function ContactRow({ Icon, label, href, ext }) {
    const [hov, setHov] = useState(false);
    const { tick } = useSound();
    return (
        <div
            className="flex items-center gap-4 py-3 border-b border-border"
            onMouseEnter={() => { setHov(true); tick(); }}
            onMouseLeave={() => setHov(false)}
        >
            <span style={{
                color: hov ? "#0a0a0a" : "var(--muted, #888)",
                transition: "color .2s",
                display: "flex", alignItems: "center", width: 16, flexShrink: 0,
            }}>
                <Icon />
            </span>
            {href ? (
                <a
                    href={href}
                    target={ext ? "_blank" : undefined}
                    rel={ext ? "noreferrer" : undefined}
                    style={{
                        fontFamily: "var(--ff-mono, monospace)",
                        fontSize: ".63rem",
                        letterSpacing: ".05em",
                        textDecoration: "none",
                        color: hov ? "#0a0a0a" : "var(--muted, #888)",
                        transition: "color .2s",
                    }}
                >
                    {label}
                </a>
            ) : (
                <span style={{
                    fontFamily: "var(--ff-mono, monospace)",
                    fontSize: ".63rem",
                    letterSpacing: ".05em",
                    color: hov ? "#0a0a0a" : "var(--muted, #888)",
                    transition: "color .2s",
                }}>
                    {label}
                </span>
            )}
            {/* arrow on hover for links */}
            {href && (
                <span style={{
                    marginLeft: "auto",
                    fontSize: ".7rem",
                    color: "var(--muted)",
                    opacity: hov ? 1 : 0,
                    transform: hov ? "translate(2px,-2px)" : "translate(0,0)",
                    transition: "opacity .2s, transform .2s",
                }}>
                    ↗
                </span>
            )}
        </div>
    );
}

/* ── Main ── */
export default function About() {
    return (
        <section className="border-b border-border" id="about">

            {/* TOP GRID */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] min-h-[90vh]">

                {/* LEFT — photo */}
                <div className="relative overflow-hidden min-h-[60vh] md:min-h-full group">
                    <img
                        src={MyPic}
                        alt="Younes Ouba"
                        className="w-full h-full object-cover object-top grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.03]"
                        style={{ minHeight: "500px" }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <div className="absolute bottom-6 left-6">
                        <p className="font-mono text-[0.55rem] tracking-[0.25em] uppercase text-white/50 mb-1">
                            ⵢⵓⵏⴻⵙ ⵓⴱⴱⴰ | Younes Ouba
                        </p>
                        <p className="font-mono text-[0.55rem] tracking-[0.2em] uppercase text-white/30">
                            Full-Stack Developer · Midelt
                        </p>
                    </div>
                    <div className="absolute top-6 right-6 font-mono text-[0.5rem] tracking-[0.2em] uppercase text-white/20 transition-opacity duration-300 group-hover:opacity-0">
                        hover
                    </div>
                </div>

                {/* RIGHT — content */}
                <div className="px-8 py-16 md:px-14 md:py-24 flex flex-col justify-between">
                    <div>
                        <p className="font-mono text-[0.6rem] tracking-[0.2em] text-muted mb-6 r">
                            01 — About
                        </p>
                        <h2 className="font-display uppercase text-[clamp(3rem,6vw,5.5rem)] tracking-wide leading-[0.9] mb-10 r2">
                            Crafting<br />the web,<br />
                            <span className="text-[#8fb800]">precisely.</span>
                        </h2>

                        <p className="text-[0.95rem] font-light leading-[1.85] text-[#444] mb-5 r">
                            I'm <strong className="text-ink font-medium">Younes Ouba</strong> — a Full-Stack Developer who builds{" "}
                            <strong className="text-ink font-medium">web products from the ground up.</strong>{" "}
                            Clean code on the backend, interfaces that feel alive on the front.
                        </p>
                        <p className="text-[0.95rem] font-light leading-[1.85] text-[#444] mb-10 r2">
                            One year in, building real products, sharpening every skill, and never stopping.{" "}
                            <strong className="text-ink font-medium">OFPPT</strong> graduate,
                            fluent in Arabic, Tamazight, English, and French.
                        </p>

                        {/* CV Buttons*/}
                        <div className="flex flex-row flex-nowrap gap-3 mb-10 r3 overflow-x-auto no-scrollbar">
                            <CVButton label="CV—English" href={CVEnglish} primary />
                            <CVButton label="CV—Français" href={CVFrench} />
                        </div>

                        {/* Contact rows */}
                        <div className="r3">
                            <ContactRow Icon={Icons.Mail} label="oubayounesouba@gmail.com" href="mailto:oubayounesouba@gmail.com" />
                            <ContactRow Icon={Icons.Phone} label="+212 636 401454" href="tel:+212636401454" />
                            <ContactRow Icon={Icons.Pin} label="Midelt, Morocco" />
                            <ContactRow Icon={Icons.GitHub} label="github.com/YounesOuba" href="https://github.com/YounesOuba" ext />
                            <ContactRow Icon={Icons.LinkedIn} label="linkedin.com/in/younes-ouba" href="https://www.linkedin.com/in/younes-ouba-4560292a9/" ext />
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-10 mt-12 pt-10 border-t border-border r3">
                        {[
                            { num: "5+", lbl: "Languages spoken" },
                            { num: "2025", lbl: "Graduate" },
                            { num: "∞", lbl: "Curiosity" },
                        ].map(s => (
                            <div key={s.lbl}>
                                <div className="font-display text-4xl md:text-5xl tracking-wide leading-none">{s.num}</div>
                                <div className="font-mono text-[0.55rem] tracking-[0.14em] uppercase text-muted mt-1">{s.lbl}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* BOTTOM — Education */}
            <div className="px-8 py-14 md:px-14 border-t border-border r">
                <p className="font-mono text-[0.58rem] tracking-[0.2em] uppercase text-muted mb-8">
                    Education
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        {
                            school: "OFPPT Mohammed El Fassi, Errachidia",
                            degree: "Diploma DEVOWFS — Full Stack Web Development",
                            year: "Graduated 2025",
                        },
                        {
                            school: "Abdelmoumn High School, Tounfite",
                            degree: "Bachelor's — Physics & Chemistry",
                            year: "Graduated 2023",
                        },
                    ].map(e => (
                        <div
                            key={e.school}
                            className="p-6 border border-border transition-all duration-300 hover:border-ink hover:bg-white group/edu cursor-default"
                        >
                            <p className="font-medium text-[0.95rem] mb-2 group-hover/edu:text-ink transition-colors">
                                {e.school}
                            </p>
                            <p className="font-mono text-[0.62rem] text-[#8fb800] tracking-[0.06em] mb-1">
                                {e.degree}
                            </p>
                            <p className="font-mono text-[0.58rem] text-muted">{e.year}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}