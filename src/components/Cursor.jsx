import { useEffect, useRef, useState, useCallback } from "react";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap');

  body { cursor: none !important; }
  a, button, [data-cursor] { cursor: none !important; }

  #cur-wrap {
    position: fixed;
    top: 0; left: 0;
    pointer-events: none;
    z-index: 99999;
  }

  /* Dot — always tracks exact mouse position (no lag) */
  #cur-dot {
    position: fixed;
    top: 0; left: 0;
    width: 5px; height: 5px;
    border-radius: 50%;
    background: #fff;
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 100000;
    mix-blend-mode: difference;
    transition: transform 0.1s, opacity 0.2s;
  }
  #cur-dot.hidden { opacity: 0; transform: translate(-50%, -50%) scale(0); }

  /* Ring — lags behind with lerp */
  #cur-ring {
    position: absolute;
    top: 0; left: 0;
    width: 36px; height: 36px;
    border-radius: 50%;
    border: 1.5px solid rgba(255,255,255,0.8);
    transform: translate(-50%, -50%);
    mix-blend-mode: difference;
    transition:
      width 0.45s cubic-bezier(0.16, 1, 0.3, 1),
      height 0.45s cubic-bezier(0.16, 1, 0.3, 1),
      border-radius 0.45s cubic-bezier(0.16, 1, 0.3, 1),
      border-color 0.3s,
      background 0.35s,
      opacity 0.25s;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  /* Hover states */
  #cur-ring.state-view {
    width: 72px; height: 72px;
    background: #fff;
    border-color: transparent;
  }
  #cur-ring.state-link {
    width: 52px; height: 52px;
    background: rgba(255,255,255,0.12);
    border-color: rgba(255,255,255,1);
    border-width: 2px;
  }
  #cur-ring.state-drag {
    width: 64px; height: 64px;
    border-radius: 12px;
    background: #fff;
    border-color: transparent;
  }
  #cur-ring.state-text {
    width: 3px; height: 52px;
    border-radius: 2px;
    background: #fff;
    border-color: transparent;
  }
  #cur-ring.state-disabled {
    opacity: 0.3;
    width: 28px; height: 28px;
  }
  #cur-ring.state-img {
    width: 80px; height: 80px;
    background: rgba(255,255,255,0.08);
    border-color: rgba(255,255,255,0.6);
    border-width: 2px;
  }
  #cur-ring.state-close {
    width: 56px; height: 56px;
    background: #ff3b30;
    border-color: transparent;
  }
  #cur-ring.state-cta {
    width: 76px; height: 76px;
    background: #fff;
    border-color: transparent;
    border-radius: 50%;
  }

  #cur-label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #000;
    opacity: 0;
    transition: opacity 0.2s 0.1s;
    white-space: nowrap;
    mix-blend-mode: normal;
    pointer-events: none;
  }

  #cur-ring.state-view #cur-label,
  #cur-ring.state-drag #cur-label,
  #cur-ring.state-cta #cur-label { opacity: 1; }

  #cur-ring.state-close #cur-label { opacity: 1; color: #fff; }
  #cur-ring.state-img #cur-label { opacity: 0.9; color: #fff; font-size: 8px; }

  #cur-icon {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s 0.1s;
    pointer-events: none;
  }
  #cur-icon svg { transform: scale(0.85); transition: transform 0.25s; }
  #cur-ring.state-link #cur-icon { opacity: 1; }
  #cur-ring.state-text #cur-icon { opacity: 0; }
  #cur-ring.state-img #cur-icon { opacity: 1; }

  #cur-ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255,255,255,0.25);
    transform: scale(0);
    animation: rippleOut 0.6s cubic-bezier(0.16,1,0.3,1) forwards;
    pointer-events: none;
  }
  @keyframes rippleOut {
    to { transform: scale(3); opacity: 0; }
  }
`;

// Map element type → cursor state
function getState(el) {
  const dc = el.dataset?.cursor;
  if (dc) return dc; // custom override

  const tag = el.tagName?.toLowerCase();
  if (el.closest("input, textarea, [contenteditable]")) return "text";
  if (el.closest("[disabled], .disabled")) return "disabled";
  if (el.closest(".work-item, .project-card, .portfolio-item, [data-view]")) return "view";
  if (el.closest("img, figure, .img-wrap, [data-img]")) return "img";
  if (el.closest("[data-drag], .draggable")) return "drag";
  if (el.closest("[data-close], .close-btn")) return "close";
  if (el.closest(".cta, [data-cta]")) return "cta";
  if (el.closest("a, button")) return "link";
  return null;
}

const LABELS = {
  view: "view",
  drag: "drag",
  close: "×",
  cta: "go",
  img: "zoom",
};

const ICONS = {
  link: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 1L13 7L7 13" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M1 7H13" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  img: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 1L5 1L1 5L1 1Z" fill="white"/>
      <path d="M13 1L9 1L13 5L13 1Z" fill="white"/>
      <path d="M1 13L5 13L1 9L1 13Z" fill="white"/>
      <path d="M13 13L9 13L13 9L13 13Z" fill="white"/>
    </svg>
  ),
};

export default function Cursor() {
  const ringRef = useRef();
  const dotRef = useRef();
  const wrapRef = useRef();
  const [state, setState] = useState(null);
  const [label, setLabel] = useState("");

  const lerp = useRef({ x: -200, y: -200 });
  const mouse = useRef({ x: -200, y: -200 });
  const rafRef = useRef();

  const triggerRipple = useCallback(() => {
    if (!ringRef.current) return;
    const el = document.createElement("div");
    el.id = "cur-ripple";
    const size = ringRef.current.offsetWidth;
    el.style.cssText = `width:${size}px;height:${size}px;top:50%;left:50%;margin-top:-${size/2}px;margin-left:-${size/2}px`;
    ringRef.current.appendChild(el);
    setTimeout(() => el.remove(), 700);
  }, []);

  useEffect(() => {
    // Dot follows mouse exactly
    const onMove = e => {
      mouse.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.left = e.clientX + "px";
        dotRef.current.style.top = e.clientY + "px";
      }
    };

    // Ring lerps
    const loop = () => {
      lerp.current.x += (mouse.current.x - lerp.current.x) * 0.1;
      lerp.current.y += (mouse.current.y - lerp.current.y) * 0.1;
      if (wrapRef.current) {
        wrapRef.current.style.transform = `translate(${lerp.current.x}px,${lerp.current.y}px)`;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();

    const onOver = e => {
      const t = e.target.closest("a, button, input, textarea, [contenteditable], [data-cursor], [disabled], .work-item, .project-card, .portfolio-item, img, figure, [data-view], [data-drag], [data-close], [data-cta], .cta, .close-btn, .draggable");
      if (t) {
        const s = getState(t);
        setState(s);
        setLabel(t.dataset?.cursorLabel || LABELS[s] || "");
        if (dotRef.current) dotRef.current.classList.add("hidden");
      }
    };
    const onOut = e => {
      const to = e.relatedTarget;
      if (!to || !to.closest("a, button, input, textarea, [contenteditable], [data-cursor], [disabled], .work-item, .project-card, .portfolio-item, img, figure, [data-view], [data-drag], [data-close], [data-cta], .cta, .close-btn, .draggable")) {
        setState(null);
        setLabel("");
        if (dotRef.current) dotRef.current.classList.remove("hidden");
      }
    };
    const onClick = () => triggerRipple();

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(rafRef.current);
    };
  }, [triggerRipple]);

  return (
    <>
      <style>{CSS}</style>
      {/* dot: exact position */}
      <div id="cur-dot" ref={dotRef} />
      {/* ring: lerped position */}
      <div id="cur-wrap" ref={wrapRef}>
        <div id="cur-ring" className={state ? `state-${state}` : ""} ref={ringRef}>
          <span id="cur-label">{label}</span>
          <div id="cur-icon">{ICONS[state] || null}</div>
        </div>
      </div>
    </>
  );
}