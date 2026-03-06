import { useState, useRef, useEffect, useCallback } from "react";
import useSound from "../hooks/useSound";

/* ── SVG Icons ── */
const Icons = {
    GitHub: () => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S9 17.44 9 18v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    ),
    LinkedIn: () => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" />
        </svg>
    ),
    Mail: () => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    ),
    Send: () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
        </svg>
    ),
    Check: () => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
        </svg>
    ),
};

/* ── Scramble ── */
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
        const str = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 130);
        target.current = { x: dx * str * .4, y: dy * str * .4 };
    }, []);
    const onLeave = useCallback(() => { target.current = { x: 0, y: 0 }; }, []);
    return { ref, onMove, onLeave };
}

/* ── Field component ── */
function Field({ label, name, type = "text", value, onChange, placeholder, multiline }) {
    const [focused, setFocused] = useState(false);
    const filled = value.length > 0;

    const base = {
        width: "100%",
        background: "transparent",
        border: "none",
        borderBottom: `1px solid ${focused ? "#0a0a0a" : "var(--border, #e0ddd8)"}`,
        outline: "none",
        fontFamily: "var(--ff-body, sans-serif)",
        fontSize: ".9rem",
        fontWeight: 300,
        color: "#0a0a0a",
        padding: "1rem 0 .6rem",
        resize: "none",
        transition: "border-color .25s",
        display: "block",
    };

    return (
        <div style={{ position: "relative", paddingTop: "1rem" }}>
            {/* floating label */}
            <label style={{
                position: "absolute",
                left: 0,
                top: focused || filled ? "0" : "1.8rem",
                fontFamily: "var(--ff-mono, monospace)",
                fontSize: focused || filled ? ".52rem" : ".72rem",
                letterSpacing: focused || filled ? ".2em" : ".05em",
                textTransform: "uppercase",
                color: focused ? "#0a0a0a" : "var(--muted, #888)",
                transition: "all .25s cubic-bezier(.4,0,.2,1)",
                pointerEvents: "none",
            }}>
                {label}
            </label>
            {multiline ? (
                <textarea
                    name={name}
                    value={value}
                    onChange={onChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    rows={4}
                    style={{ ...base, paddingTop: "1.4rem" }}
                />
            ) : (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={base}
                />
            )}
            {/* focus line */}
            <div style={{
                position: "absolute", bottom: 0, left: 0,
                height: "1px",
                width: focused ? "100%" : "0%",
                background: "#0a0a0a",
                transition: "width .35s cubic-bezier(.4,0,.2,1)",
            }} />
        </div>
    );
}

/* ── Submit button ── */
function SendButton({ sending, sent }) {
    const [hov, setHov] = useState(false);
    const label = sent ? "Sent!" : sending ? "Sending..." : "Send Message";
    const scrambled = useScramble(label, hov && !sending && !sent, "#aaa");
    const { ref, onMove, onLeave } = useMagnetic();
    const { click } = useSound();

    return (
        <button
            ref={ref}
            type="submit"
            disabled={sending || sent}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => { onLeave(); setHov(false); }}
            onMouseMove={onMove}
            onClick={click}
            style={{
                fontFamily: "var(--ff-mono, monospace)",
                fontSize: ".62rem",
                letterSpacing: ".14em",
                textTransform: "uppercase",
                fontWeight: 700,
                padding: ".85rem 2.2rem",
                cursor: sent ? "default" : "pointer",
                border: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: ".6rem",
                willChange: "transform",
                transition: "background .25s, box-shadow .25s",
                background: sent ? "#4a7c00" : (hov ? "#fff" : "#c8ff00"),
                color: sent ? "#fff" : "#000",
                boxShadow: hov && !sent
                    ? "0 0 30px rgba(200,255,0,.5), 0 0 60px rgba(200,255,0,.2)"
                    : "none",
            }}
        >
            <span style={{
                display: "inline-flex", alignItems: "center",
                transform: hov && !sent ? "translate(1px,-1px)" : "translate(0,0)",
                transition: "transform .25s",
            }}>
                {sent ? <Icons.Check /> : <Icons.Send />}
            </span>
            <span dangerouslySetInnerHTML={{ __html: scrambled }} />
        </button>
    );
}

/* ── Social link ── */
function SocialLink({ Icon, name, href, i }) {
    const [hov, setHov] = useState(false);
    const scrambled = useScramble(name, hov, "#c8ff00");
    const { tick } = useSound();
    return (
        <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            onMouseEnter={() => { setHov(true); tick(); }}
            onMouseLeave={() => setHov(false)}
            style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "1rem 0",
                borderBottom: "1px solid var(--border, #e0ddd8)",
                textDecoration: "none",
                color: hov ? "#0a0a0a" : "var(--muted, #888)",
                transition: "color .2s, padding-left .25s",
                paddingLeft: hov ? "6px" : "0",
            }}
        >
            <span style={{ display: "flex", alignItems: "center", gap: ".7rem" }}>
                <span style={{ opacity: hov ? 1 : .5, transition: "opacity .2s" }}>
                    <Icon />
                </span>
                <span
                    style={{ fontFamily: "var(--ff-body, sans-serif)", fontSize: "1.05rem", fontWeight: 300 }}
                    dangerouslySetInnerHTML={{ __html: scrambled }}
                />
            </span>
            <span style={{
                fontSize: ".9rem",
                transform: hov ? "translate(3px,-3px)" : "translate(0,0)",
                transition: "transform .25s",
                color: hov ? "#0a0a0a" : "var(--muted)",
            }}>↗</span>
        </a>
    );
}

/* ── Main ── */
export default function Contact() {
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const { success, error: soundError } = useSound();

    const onChange = useCallback((e) => {
        setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    }, []);

    const onSubmit = useCallback(async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.message) {
            setError("Please fill in all required fields.");
            soundError();
            return;
        }
        setError("");
        setSending(true);

        try {
            const r = await fetch("https://spotyflex.com/portfolioApi/contact/send.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form)
            });
            const d = await r.json();
            if (d.success) {
                setSent(true);
                success();
                setForm({ name: "", email: "", subject: "", message: "" });
            } else {
                setError(d.error || "Failed to send message.");
                soundError();
            }
        } catch (err) {
            setError("An error occurred. Please try again later.");
            soundError();
        } finally {
            setSending(false);
        }
    }, [form]);

    const socials = [
        { Icon: Icons.GitHub, name: "GitHub", href: "https://github.com/YounesOuba" },
        { Icon: Icons.LinkedIn, name: "LinkedIn", href: "https://www.linkedin.com/in/younes-ouba-4560292a9/" },
        { Icon: Icons.Mail, name: "Email", href: "mailto:oubayounesouba@gmail.com" },
    ];

    return (
        <section
            className="px-6 py-20 md:px-12 md:py-36 border-b border-border"
            id="contact"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-24 items-start">

                {/* LEFT — heading + socials */}
                <div>
                    <p className="font-mono text-[0.6rem] tracking-[0.22em] uppercase text-muted mb-6 r">
                        04 — Contact
                    </p>
                    <h2 className="font-display text-[clamp(3rem,8vw,6.5rem)] tracking-wide leading-[0.9] mb-10 r2">
                        LET'S<br />
                        <span className="text-[#8fb800]">BUILD</span><br />
                        TOGETHER
                    </h2>

                    <p className="text-[0.9rem] font-light leading-[1.8] text-[#444] mb-10 r3">
                        Have a project in mind, a question, or just want to say hello?
                        Drop a message — I read everything and reply fast.
                    </p>

                    {/* Direct email */}
                    <a
                        href="mailto:oubayounesouba@gmail.com"
                        className="r font-display text-[clamp(1rem,2.2vw,1.5rem)] tracking-wide text-ink no-underline inline-block border-b border-ink transition-colors duration-300 hover:text-[#8fb800] hover:border-[#8fb800]"
                    >
                        oubayounesouba@gmail.com
                    </a>

                    <p className="font-mono text-[0.68rem] text-muted mt-3 tracking-[0.08em] r">
                        +212 636 401454 · Midelt, Morocco
                    </p>

                    {/* Socials */}
                    <div className="mt-12 r">
                        <p className="font-mono text-[0.55rem] tracking-[0.22em] uppercase text-muted mb-4 flex items-center gap-3">
                            <span className="w-4 h-px bg-muted inline-block" />
                            Find me online
                        </p>
                        {socials.map((s, i) => (
                            <SocialLink key={s.name} {...s} i={i} />
                        ))}
                    </div>
                </div>

                {/* RIGHT — form */}
                <div className="r2">
                    <p className="font-mono text-[0.55rem] tracking-[0.22em] uppercase text-muted mb-10 flex items-center gap-3">
                        <span className="w-4 h-px bg-muted inline-block" />
                        Send a message
                    </p>

                    <form onSubmit={onSubmit} noValidate>
                        <div className="flex flex-col gap-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                <Field label="Name *" name="name" value={form.name} onChange={onChange} />
                                <Field label="Email *" name="email" type="email" value={form.email} onChange={onChange} />
                            </div>
                            <Field label="Subject" name="subject" value={form.subject} onChange={onChange} />
                            <Field label="Message *" name="message" value={form.message} onChange={onChange} multiline />
                        </div>

                        {error && (
                            <p style={{
                                fontFamily: "var(--ff-mono, monospace)",
                                fontSize: ".58rem",
                                letterSpacing: ".1em",
                                color: "#cc3333",
                                marginTop: "1rem",
                            }}>
                                {error}
                            </p>
                        )}

                        {sent && (
                            <p style={{
                                fontFamily: "var(--ff-mono, monospace)",
                                fontSize: ".58rem",
                                letterSpacing: ".1em",
                                color: "#4a7c00",
                                marginTop: "1rem",
                            }}>
                                Message sent — I'll get back to you shortly.
                            </p>
                        )}

                        <div className="mt-10">
                            <SendButton sending={sending} sent={sent} />
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}