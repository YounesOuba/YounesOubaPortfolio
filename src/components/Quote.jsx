import { useEffect, useRef, useState } from "react";

const STYLES = `
@keyframes wordIn {
  from { opacity:0; transform:translateY(40px) skewY(3deg); filter:blur(4px); }
  to   { opacity:1; transform:translateY(0)    skewY(0deg); filter:blur(0);   }
}
@keyframes lineGrow {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
@keyframes authorIn {
  from { opacity:0; transform:translateY(16px) }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes ambientPulse {
  0%,100% { opacity:.12; transform:scale(1);    }
  50%     { opacity:.22; transform:scale(1.08); }
}
@keyframes scanH {
  0%   { transform:translateX(-100%); }
  100% { transform:translateX(100vw); }
}
`;

/* Split text into individually animated words */
function AnimatedQuote({ visible }) {
    const lines = [
        ["if", "you're", "going", "to", "try,"],
        ["go", "all", "the", "way."],
        ["otherwise,", "don't", "even", "start."],
    ];
    const neon = ["way.", "start."];

    let wordIdx = 0;
    return (
        <p className="font-display text-[clamp(2.8rem,7vw,7rem)] tracking-wide leading-[1.05] text-white text-center">
            {lines.map((line, li) => (
                <span key={li} style={{ display: "block" }}>
                    {line.map((word) => {
                        const wi = wordIdx++;
                        const isNeon = neon.includes(word);
                        return (
                            <span
                                key={word + wi}
                                style={{
                                    display: "inline-block",
                                    marginRight: ".35em",
                                    color: isNeon ? "#c8ff00" : "#fff",
                                    textShadow: isNeon ? "0 0 40px #c8ff0066, 0 0 80px #c8ff0033" : "none",
                                    animation: visible ? `wordIn .7s cubic-bezier(.16,1,.3,1) ${wi * 80 + 100}ms both` : "none",
                                    willChange: "transform, opacity",
                                }}
                            >
                                {word}
                            </span>
                        );
                    })}
                </span>
            ))}
        </p>
    );
}

export default function Quote() {
    const [visible, setVisible] = useState(false);
    const ref = useRef();

    useEffect(() => {
        const obs = new IntersectionObserver(
            ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.3 }
        );
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, []);

    return (
        <>
            <style>{STYLES}</style>
            <section
                ref={ref}
                style={{
                    position: "relative",
                    padding: "10rem 3rem",
                    background: "#0a0a0a",
                    borderBottom: "1px solid rgba(255,255,255,.07)",
                    textAlign: "center",
                    overflow: "hidden",
                }}
            >
                {/* Ambient blobs */}
                <div style={{
                    position: "absolute", top: "20%", left: "15%",
                    width: 500, height: 500, borderRadius: "50%",
                    background: "radial-gradient(circle, #c8ff0018 0%, transparent 70%)",
                    animation: "ambientPulse 6s ease-in-out infinite",
                    pointerEvents: "none",
                }} />
                <div style={{
                    position: "absolute", bottom: "10%", right: "10%",
                    width: 400, height: 400, borderRadius: "50%",
                    background: "radial-gradient(circle, #b06fff18 0%, transparent 70%)",
                    animation: "ambientPulse 8s 2s ease-in-out infinite",
                    pointerEvents: "none",
                }} />

                {/* Horizontal scan line */}
                <div style={{
                    position: "absolute", top: "50%", left: 0, right: 0,
                    height: 1,
                    background: "linear-gradient(90deg, transparent, #c8ff0033, transparent)",
                    animation: "scanH 4s linear infinite",
                    pointerEvents: "none",
                }} />

                {/* Scanlines texture */}
                <div style={{
                    position: "absolute", inset: 0, pointerEvents: "none",
                    background: "repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(255,255,255,.012) 3px,rgba(255,255,255,.012) 4px)",
                }} />

                {/* Opening quote mark */}
                <div style={{
                    position: "absolute", top: "3rem", left: "3rem",
                    fontFamily: "var(--ff-display)", fontSize: "8rem",
                    color: "rgba(200,255,0,.06)", lineHeight: 1,
                    pointerEvents: "none", userSelect: "none",
                }}>
                    "
                </div>

                {/* Content */}
                <div style={{ position: "relative", zIndex: 1, maxWidth: 1000, margin: "0 auto" }}>

                    {/* Top line */}
                    <div style={{
                        width: 40, height: 1, background: "#c8ff00",
                        margin: "0 auto 3rem",
                        animation: visible ? "lineGrow .8s ease forwards" : "none",
                        transformOrigin: "center",
                        boxShadow: "0 0 8px #c8ff00",
                    }} />

                    <AnimatedQuote visible={visible} />

                    {/* Divider */}
                    <div style={{
                        width: 60, height: 1,
                        background: "linear-gradient(90deg, transparent, rgba(255,255,255,.15), transparent)",
                        margin: "3rem auto 2rem",
                        animation: visible ? `lineGrow 1s .8s ease both` : "none",
                        transformOrigin: "center",
                    }} />

                    {/* Author */}
                    <div style={{
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 14,
                        animation: visible ? "authorIn .8s 1.2s both" : "none",
                    }}>
                        <span style={{
                            display: "inline-block", width: 6, height: 6, borderRadius: "50%",
                            background: "#c8ff00",
                            boxShadow: "0 0 8px #c8ff00, 0 0 16px #c8ff0066",
                        }} />
                        <span className="font-mono text-[0.62rem] tracking-[0.28em] uppercase text-white/35">
                            Charles Bukowski
                        </span>
                        <span style={{
                            display: "inline-block", width: 6, height: 6, borderRadius: "50%",
                            background: "#c8ff00",
                            boxShadow: "0 0 8px #c8ff00, 0 0 16px #c8ff0066",
                        }} />
                    </div>

                    {/* Tifinagh signature */}
                    {/* <p 
                        style={{ 
                            position: "absolute",
                            bottom: "-1rem",
                            left: "50%",
                            transform: "translateX(-50%)",
                            fontWeight: "900",
                            width: "150vw",
                            textAlign: "center",
                            zIndex: 0,
                            pointerEvents: "none",
                            color: "#c8ff00",
                            opacity: visible ? 0.08 : 0,
                            transition: "opacity 1s ease-out 1.2s",
                            letterSpacing: "0.15em",
                            lineHeight: 1,
                            whiteSpace: "nowrap",
                            textShadow: "0 0 80px rgba(200,255,0,0.4), 0 0 160px rgba(200,255,0,0.2)",
                        }}>
                        Younes Ouba | ⵢⵓⵏⴻⵙ ⵓⴱⴱⴰ
                    </p> */}
                </div>
            </section>
        </>
    );
}