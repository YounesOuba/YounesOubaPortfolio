import { useState, useRef, useEffect } from "react";
import { SKILLS_COLS, LANGS, SOFT } from "../utils/data";

/* ── Scramble hook ── */
const CHARS = "!@#$%^&*abcdefghijklmnopqrstuvwxyz01";
function useScramble(text, active, glowColor = "#c8ff00") {
    const [out, setOut] = useState(text);
    const raf = useRef(); const frame = useRef(0); const q = useRef([]);
    useEffect(() => {
        if (!active) { setOut(text); return; }
        frame.current = 0;
        q.current = text.split("").map((c, i) => ({ to: c, start: i * 1.5, end: i * 1.5 + 5, char: "" }));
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

/* ── Animated counter ── */
function useCountUp(target, duration = 1200) {
    const [count, setCount] = useState(0);
    const ref = useRef();
    useEffect(() => {
        const el = ref.current; if (!el) return;
        const obs = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            obs.disconnect();
            let start = null;
            const step = (ts) => {
                if (!start) start = ts;
                const p = Math.min((ts - start) / duration, 1);
                setCount(Math.floor(p * target));
                if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        }, { threshold: 0.5 });
        obs.observe(el);
        return () => obs.disconnect();
    }, [target, duration]);
    return [count, ref];
}

/* ── Skill item with scramble ── */
function SkillItem({ item, cardHovered, i }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(item, hov);
    return (
        <div
            className="relative flex items-center gap-3 py-[0.5rem] cursor-default border-b border-dashed border-black/5 group-hover/col:border-white/5 last:border-b-0"
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
        >
            <span className="w-[5px] h-[5px] rounded-full shrink-0" style={{
                background: "#c8ff00",
                boxShadow: hov ? "0 0 8px #c8ff00, 0 0 18px #c8ff0066" : "none",
                transform: hov ? "scale(1.7)" : "scale(1)",
                transition: "box-shadow .3s, transform .3s",
            }} />
            <span
                className="text-[0.85rem] font-light"
                style={{
                    color: hov ? "#c8ff00" : (cardHovered ? "#fff" : undefined),
                    transform: hov ? "translateX(5px)" : "translateX(0)",
                    transition: "color .2s, transform .2s",
                    minWidth: `${item.length * .52}rem`,
                    display: "inline-block",
                }}
                dangerouslySetInnerHTML={{ __html: scrambled }}
            />
            <span className="absolute left-0 bottom-0 h-px bg-[#c8ff00]/25 transition-all duration-300"
                style={{ width: hov ? "100%" : "0%" }} />
        </div>
    );
}

/* ── Skill card ── */
function SkillCard({ col, idx }) {
    const [cardHovered, setCardHovered] = useState(false);
    return (
        <div
            className={`p-7 relative overflow-hidden group/col transition-colors duration-500 hover:bg-ink ${idx < SKILLS_COLS.length - 1 ? "border-r border-border" : ""}`}
            onMouseEnter={() => setCardHovered(true)}
            onMouseLeave={() => setCardHovered(false)}
        >
            <span className="absolute -bottom-4 -right-2 font-display text-[8rem] leading-none pointer-events-none select-none text-black/5 group-hover/col:text-white/5 transition-colors duration-500" aria-hidden>
                {col.cat[0]}
            </span>
            <p className="font-mono text-[0.58rem] tracking-[0.2em] uppercase text-muted group-hover/col:text-white/40 pb-5 mb-6 border-b border-border group-hover/col:border-white/10 transition-all duration-500">
                // {col.cat}
            </p>
            <p className="font-mono text-[0.5rem] tracking-[0.2em] uppercase text-muted/50 group-hover/col:text-white/20 mb-4 transition-colors duration-500">
                {col.items.length} tools
            </p>
            {col.items.map((item, i) => (
                <SkillItem key={item} item={item} i={i} cardHovered={cardHovered} />
            ))}
        </div>
    );
}

/* ── Language bar ── */
const LEVEL_WIDTH = { Native: "100%", Advanced: "80%", Intermediate: "55%", Beginner: "30%" };
const LEVEL_COLOR = { Native: "#c8ff00", Advanced: "#8fb800", Intermediate: "#c8ff0066", Beginner: "#c8ff0033" };

function LangRow({ l, v, i }) {
    const [visible, setVisible] = useState(false);
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(l, hov, "#8fb800");
    const ref = useRef();
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) { setTimeout(() => setVisible(true), i * 100); obs.disconnect(); }
        }, { threshold: 0.5 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [i]);
    return (
        <div ref={ref} className="py-3 border-b border-border cursor-default"
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
            <div className="flex items-center justify-between mb-2">
                <span
                    className="text-[0.9rem] font-normal"
                    style={{ color: hov ? "#8fb800" : undefined, minWidth: `${l.length * .6}rem`, display: "inline-block" }}
                    dangerouslySetInnerHTML={{ __html: scrambled }}
                />
                <span className="font-mono text-[0.55rem] tracking-[0.12em] text-muted uppercase">{v}</span>
            </div>
            <div className="h-px bg-black/8 relative overflow-hidden">
                <div className="absolute left-0 top-0 h-full transition-all duration-[1200ms] ease-out" style={{
                    width: visible ? LEVEL_WIDTH[v] || "50%" : "0%",
                    background: LEVEL_COLOR[v] || "#c8ff00",
                    boxShadow: visible ? `0 0 8px ${LEVEL_COLOR[v]}` : "none",
                }} />
            </div>
        </div>
    );
}

/* ── Soft chip ── */
function SoftChip({ s, i }) {
    const [visible, setVisible] = useState(false);
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(s, hov);
    const ref = useRef();
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) { setTimeout(() => setVisible(true), i * 40); obs.disconnect(); }
        }, { threshold: 0.3 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [i]);
    return (
        <span
            ref={ref}
            className="font-mono text-[0.58rem] tracking-[0.06em] px-[0.85rem] py-[0.4rem] border cursor-default"
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(12px)",
                transition: `opacity .4s ${i * 40}ms, transform .4s ${i * 40}ms, background .3s, color .3s, border-color .3s, box-shadow .3s`,
                background: hov ? "#0a0a0a" : "transparent",
                color: hov ? "#c8ff00" : undefined,
                borderColor: hov ? "#0a0a0a" : "var(--border, #e0ddd8)",
                boxShadow: hov ? "0 0 14px rgba(200,255,0,.18)" : "none",
                minWidth: `${s.length * .45}rem`,
                display: "inline-block",
            }}
            dangerouslySetInnerHTML={{ __html: scrambled }}
        />
    );
}

/* ── Main ── */
export default function Skills() {
    const [techCount, techRef] = useCountUp(SKILLS_COLS.reduce((a, c) => a + c.items.length, 0));

    return (
        <section className="px-6 py-20 md:px-12 md:py-36 border-b border-border overflow-hidden" id="skills">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-20">
                <div>
                    <p className="font-mono text-[0.6rem] tracking-[0.22em] uppercase text-muted mb-4 r">02 — Skills</p>
                    <h2 className="font-display text-[clamp(3rem,8vw,7rem)] tracking-wide leading-[0.9] r2">TECH<br /><span className="text-[#8fb800]">STACK</span></h2>
                </div>
                <div className="r2 text-right">
                    <p ref={techRef} className="font-display text-[clamp(3rem,6vw,5rem)] leading-none tracking-wide text-[#c8ff00]">{techCount}+</p>
                    <p className="font-mono text-[0.58rem] tracking-[0.18em] uppercase text-muted mt-1">technologies mastered</p>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 border border-border r overflow-hidden">
                {SKILLS_COLS.map((col, idx) => <SkillCard key={col.cat} col={col} idx={idx} />)}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-20 mt-20">
                <div className="r">
                    <p className="font-mono text-[0.58rem] tracking-[0.22em] uppercase text-muted mb-8 flex items-center gap-3">
                        <span className="w-5 h-px bg-muted inline-block" />Languages spoken
                    </p>
                    {LANGS.map((l, i) => <LangRow key={l.l} l={l.l} v={l.v} i={i} />)}
                </div>
                <div className="r2">
                    <p className="font-mono text-[0.58rem] tracking-[0.22em] uppercase text-muted mb-8 flex items-center gap-3">
                        <span className="w-5 h-px bg-muted inline-block" />Soft Skills
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {SOFT.map((s, i) => <SoftChip key={s} s={s} i={i} />)}
                    </div>
                </div>
            </div>
        </section>
    );
}