import { MARQUEE_TEXT } from "../utils/data";

export default function Marquee() {
    const items = [...MARQUEE_TEXT, ...MARQUEE_TEXT];
    return (
        <div className="overflow-hidden border-y border-border py-3 bg-ink">
            <div className="flex w-max animate-[marquee_18s_linear_infinite]">
                {items.map((t, i) => (
                    <span key={i} className={`font-display text-base tracking-[0.12em] uppercase px-10 whitespace-nowrap ${t === "·" ? "text-muted" : "text-neon"}`}>{t}</span>
                ))}
            </div>
        </div>
    );
}
