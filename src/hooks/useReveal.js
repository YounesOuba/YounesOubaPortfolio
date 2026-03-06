import { useEffect } from "react";

export function useReveal() {
    useEffect(() => {
        const els = document.querySelectorAll(".r,.r2,.r3");
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("v"); });
        }, { threshold: 0.1 });
        els.forEach(el => obs.observe(el));
        return () => obs.disconnect();
    }, []);
}
