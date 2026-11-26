"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeMode = "paper" | "dark";

interface ExperienceContextValue {
  theme: ThemeMode;
  motionEnabled: boolean;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  toggleMotion: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue>({
  theme: "paper",
  motionEnabled: true,
  toggleTheme: () => {},
  toggleMotion: () => {},
});

export function useExperience() {
  return useContext(ExperienceContext);
}

interface ViewTransition {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => ViewTransition;
};

function spawnToggleParticles(x: number, y: number, toDark: boolean) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;z-index:10002;pointer-events:none;overflow:hidden;";
  document.body.appendChild(layer);

  const count = 16;
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("span");
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 46 + Math.random() * 110;
    const size = toDark ? 5 + Math.random() * 8 : 5 + Math.random() * 7;
    const isStar = toDark && i % 2 === 0;

    bit.style.cssText = `
      position:fixed;
      left:${x}px;
      top:${y}px;
      width:${size}px;
      height:${size}px;
      margin-left:${-size / 2}px;
      margin-top:${-size / 2}px;
      background:${toDark ? "#F5DFB2" : "#111111"};
      border-radius:${isStar ? "0" : "9999px"};
      ${isStar ? "clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);" : ""}
      ${toDark ? "box-shadow:0 0 10px rgba(245,215,160,0.85);" : ""}
      opacity:1;
      transform:translate3d(0,0,0) scale(1);
      transition:transform 680ms cubic-bezier(0.22,1,0.36,1), opacity 680ms ease-out;
    `;
    layer.appendChild(bit);

    requestAnimationFrame(() => {
      bit.style.transform = `translate3d(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px, 0) scale(0.15) rotate(${isStar ? 160 : 0}deg)`;
      bit.style.opacity = "0";
    });
  }

  window.setTimeout(() => {
    layer.remove();
  }, 760);
}

const prefListeners = new Set<() => void>();

function subscribePrefs(cb: () => void) {
  prefListeners.add(cb);
  return () => {
    prefListeners.delete(cb);
  };
}

function notifyPrefs() {
  prefListeners.forEach((cb) => cb());
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "paper";
}

function getMotionSnapshot(): boolean {
  return !document.documentElement.classList.contains("no-motion");
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribePrefs,
    getThemeSnapshot,
    () => "paper"
  );
  const motionEnabled = useSyncExternalStore<boolean>(
    subscribePrefs,
    getMotionSnapshot,
    () => true
  );

  const applyThemeClass = useCallback((next: ThemeMode) => {
    const root = document.documentElement;
    if (next === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("mobx-theme", next);
    } catch {
      // Ignore storage failures in private modes
    }
    notifyPrefs();
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = theme === "paper" ? "dark" : "paper";
      const x = origin?.x ?? window.innerWidth - 60;
      const y = origin?.y ?? window.innerHeight - 60;

      const doc = document as DocumentWithVT;
      if (!motionEnabled || typeof doc.startViewTransition !== "function") {
        applyThemeClass(next);
        return;
      }

      spawnToggleParticles(x, y, next === "dark");

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = doc.startViewTransition(() => {
        applyThemeClass(next);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 720,
              easing: "cubic-bezier(0.65, 0, 0.35, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    },
    [theme, motionEnabled, applyThemeClass]
  );

  const toggleMotion = useCallback(() => {
    const root = document.documentElement;
    const next = root.classList.contains("no-motion");
    if (next) {
      root.classList.remove("no-motion");
    } else {
      root.classList.add("no-motion");
    }
    try {
      localStorage.setItem("mobx-motion", next ? "1" : "0");
    } catch {
      // Ignore storage failures
    }
    notifyPrefs();
  }, []);

  return (
    <ExperienceContext.Provider
      value={{ theme, motionEnabled, toggleTheme, toggleMotion }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}
