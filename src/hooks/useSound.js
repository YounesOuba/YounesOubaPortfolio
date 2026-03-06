import { useRef, useCallback } from "react";

export default function useSound() {
    const ctxRef = useRef(null);

    /* AudioContext must be created after a user gesture — lazy init */
    const getCtx = useCallback(() => {
        if (!ctxRef.current) {
            ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        /* resume if browser suspended it */
        if (ctxRef.current.state === "suspended") {
            ctxRef.current.resume();
        }
        return ctxRef.current;
    }, []);

    /* ── helper: create a gain node and connect to destination ── */
    const makeGain = (ctx, vol) => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol, ctx.currentTime);
        g.connect(ctx.destination);
        return g;
    };

    /* ── TICK — short high-frequency click, like a mechanical key ── */
    const tick = useCallback(() => {
        try {
            const ctx = getCtx();
            const t = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = makeGain(ctx, 0.0);

            osc.type = "square";
            osc.frequency.setValueAtTime(1200, t);
            osc.frequency.exponentialRampToValueAtTime(800, t + 0.06);

            gain.gain.setValueAtTime(0.0, t);
            gain.gain.linearRampToValueAtTime(0.12, t + 0.005);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

            osc.connect(gain);
            osc.start(t);
            osc.stop(t + 0.1);
        } catch (_) { }
    }, [getCtx]);

    /* ── CLICK — slightly deeper thud, confirms a press ── */
    const click = useCallback(() => {
        try {
            const ctx = getCtx();
            const t = ctx.currentTime;

            /* low thud */
            const osc = ctx.createOscillator();
            const gain = makeGain(ctx, 0.0);
            osc.type = "sine";
            osc.frequency.setValueAtTime(220, t);
            osc.frequency.exponentialRampToValueAtTime(60, t + 0.12);
            gain.gain.setValueAtTime(0.0, t);
            gain.gain.linearRampToValueAtTime(0.22, t + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
            osc.connect(gain);
            osc.start(t);
            osc.stop(t + 0.18);

            /* high click layer */
            const osc2 = ctx.createOscillator();
            const gain2 = makeGain(ctx, 0.0);
            osc2.type = "square";
            osc2.frequency.setValueAtTime(2400, t);
            gain2.gain.setValueAtTime(0.0, t);
            gain2.gain.linearRampToValueAtTime(0.06, t + 0.003);
            gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
            osc2.connect(gain2);
            osc2.start(t);
            osc2.stop(t + 0.05);
        } catch (_) { }
    }, [getCtx]);

    /* ── SUCCESS — ascending two-note chime (C5 → E5), gentle tail ── */
    const success = useCallback(() => {
        try {
            const ctx = getCtx();
            const t = ctx.currentTime;

            const notes = [523.25, 659.25]; /* C5, E5 */
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = makeGain(ctx, 0.0);

                /* add a tiny reverb-like tail with a second quieter osc */
                const osc2 = ctx.createOscillator();
                const gain2 = makeGain(ctx, 0.0);

                const start = t + i * 0.18;

                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.0, start);
                gain.gain.linearRampToValueAtTime(0.18, start + 0.01);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
                osc.connect(gain);
                osc.start(start);
                osc.stop(start + 0.5);

                /* tail */
                osc2.type = "sine";
                osc2.frequency.setValueAtTime(freq * 2, start);
                gain2.gain.setValueAtTime(0.0, start);
                gain2.gain.linearRampToValueAtTime(0.06, start + 0.01);
                gain2.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
                osc2.connect(gain2);
                osc2.start(start);
                osc2.stop(start + 0.4);
            });
        } catch (_) { }
    }, [getCtx]);

    /* ── ERROR — low soft buzz, signals something went wrong ── */
    const error = useCallback(() => {
        try {
            const ctx = getCtx();
            const t = ctx.currentTime;

            /* noise burst */
            const bufferSize = ctx.sampleRate * 0.2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

            const source = ctx.createBufferSource();
            source.buffer = buffer;

            /* bandpass filter to shape the noise into a low buzz */
            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(180, t);
            filter.Q.setValueAtTime(1.2, t);

            const gain = makeGain(ctx, 0.0);
            gain.gain.setValueAtTime(0.0, t);
            gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

            source.connect(filter);
            filter.connect(gain);
            source.start(t);
            source.stop(t + 0.25);

            /* low tone underneath */
            const osc = ctx.createOscillator();
            const gain2 = makeGain(ctx, 0.0);
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(90, t);
            osc.frequency.exponentialRampToValueAtTime(60, t + 0.18);
            gain2.gain.setValueAtTime(0.0, t);
            gain2.gain.linearRampToValueAtTime(0.1, t + 0.01);
            gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
            osc.connect(gain2);
            osc.start(t);
            osc.stop(t + 0.22);
        } catch (_) { }
    }, [getCtx]);

    /* ── WHOOSH — subtle swipe sound for page transitions or modals ── */
    const whoosh = useCallback(() => {
        try {
            const ctx = getCtx();
            const t = ctx.currentTime;

            const bufferSize = ctx.sampleRate * 0.25;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

            const source = ctx.createBufferSource();
            source.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = "highpass";
            filter.frequency.setValueAtTime(800, t);
            filter.frequency.exponentialRampToValueAtTime(3200, t + 0.2);

            const gain = makeGain(ctx, 0.0);
            gain.gain.setValueAtTime(0.0, t);
            gain.gain.linearRampToValueAtTime(0.08, t + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

            source.connect(filter);
            filter.connect(gain);
            source.start(t);
            source.stop(t + 0.28);
        } catch (_) { }
    }, [getCtx]);

    return { tick, click, success, error, whoosh };
}
