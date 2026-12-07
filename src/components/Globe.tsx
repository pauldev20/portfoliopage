"use client";

import createGlobe, { type COBEOptions } from "cobe";
import { useEffect, useRef } from "react";

type LatLng = [number, number];
type GlobeArc = { from: LatLng; to: LatLng };

interface GlobeProps {
    width: number;
    markers: LatLng[];
    arcs: GlobeArc[];
}

const ARC_DRAW_DURATION = 1500;
const ARC_DRAW_STAGGER = 100;
const VISIBLE_THRESHOLD = 0.5;

const easeOutCubic = (t: number) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;

export default function Globe({ width, markers, arcs }: GlobeProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const container = canvas.parentElement;
        const globe = createGlobe(canvas, {
            devicePixelRatio: 2,
            width,
            height: width,
            phi: 0,
            theta: 0.2,
            dark: 0,
            diffuse: 1.5,
            mapSamples: 16000,
            mapBrightness: 10,
            baseColor: [1, 1, 1],
            markerColor: [0.3, 0.45, 0.85],
            glowColor: [0.703, 0.751, 0.95],
            markers: markers.map((location) => ({ location, size: 0.025 })),
            markerElevation: 0.01,
            arcColor: [0.3, 0.45, 0.85],
            arcWidth: 0.5,
            arcHeight: 0.35,
            arcs: arcs.map((arc) => ({ ...arc, progress: 0 })),
            opacity: 0.7,
        });

        if (canvas.parentElement === container) {
            return;
        }

        let isVisible = false;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.intersectionRatio >= VISIBLE_THRESHOLD)) {
                    isVisible = true;
                    observer.disconnect();
                }
            },
            { threshold: VISIBLE_THRESHOLD },
        );
        observer.observe(canvas);

        let phi = 0;
        let drawStart: number | null = null;
        let arcsDrawn = arcs.length === 0;
        let frame = requestAnimationFrame(function render(time) {
            phi += 0.003;
            const state: Partial<COBEOptions> = { phi };

            if (isVisible && !arcsDrawn) {
                drawStart ??= time;
                const elapsed = time - drawStart;
                state.arcs = arcs.map((arc, i) => ({
                    ...arc,
                    progress: easeOutCubic((elapsed - i * ARC_DRAW_STAGGER) / ARC_DRAW_DURATION),
                }));
                arcsDrawn = elapsed >= ARC_DRAW_DURATION + (arcs.length - 1) * ARC_DRAW_STAGGER;
            }

            globe.update(state);
            frame = requestAnimationFrame(render);
        });

        canvas.style.opacity = "1";

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            globe.destroy();
            if (canvas.parentElement && canvas.parentElement !== container) {
                canvas.parentElement.replaceWith(canvas);
            }
        };
    }, [width, markers, arcs]);

    return (
        <div style={{ width, aspectRatio: "1" }}>
            <canvas
                ref={canvasRef}
                style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    contain: "layout paint size",
                    background:
                        "radial-gradient(circle closest-side, rgb(54 103 247 / 0.25) 80%, rgb(54 103 247 / 0.08) 88%, transparent 96%)",
                    opacity: 0,
                    transition: "opacity 0.8s ease",
                }}
            />
        </div>
    );
}
