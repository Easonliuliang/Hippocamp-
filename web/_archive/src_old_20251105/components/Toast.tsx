import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

type ToastLevel = "default" | "success" | "error" | "info";

type ToastPayload = {
  id: number;
  level: ToastLevel;
  message: string;
  duration: number;
};

// Maintain a lightweight subscriber list so toast() can push events
const subscribers = new Set<(payload: ToastPayload) => void>();

function createToastSender(level: ToastLevel) {
  return (message: string, duration = 3200) => {
    const payload: ToastPayload = {
      id: Date.now() + Math.random(),
      level,
      message,
      duration
    };
    subscribers.forEach((listener) => listener(payload));
  };
}

export const toast = {
  show: createToastSender("default"),
  success: createToastSender("success"),
  error: createToastSender("error"),
  info: createToastSender("info")
};

type ToastProps = {
  payload: ToastPayload;
  richColors: boolean;
};

function ToastMessage({ payload, richColors }: ToastProps) {
  const toneClass = useMemo(() => {
    switch (payload.level) {
      case "success":
        return richColors
          ? "bg-emerald-600 text-white"
          : "bg-neutral-800 text-emerald-300";
      case "error":
        return richColors
          ? "bg-red-600 text-white"
          : "bg-neutral-800 text-red-300";
      case "info":
        return richColors
          ? "bg-blue-600 text-white"
          : "bg-neutral-800 text-blue-300";
      default:
        return "bg-neutral-800 text-white";
    }
  }, [payload.level, richColors]);

  return (
    <div
      className={`pointer-events-auto min-w-[200px] max-w-[320px] rounded-md px-4 py-2 text-sm shadow-lg ${toneClass}`}
    >
      {payload.message}
    </div>
  );
}

type ToasterPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "top-center"
  | "bottom-center";

type ToasterProps = {
  position?: ToasterPosition;
  richColors?: boolean;
};

export function Toaster({ position = "top-right", richColors = false }: ToasterProps = {}) {
  const [mounted, setMounted] = useState(false);
  const [queue, setQueue] = useState<ToastPayload[]>([]);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    const handler = (payload: ToastPayload) => {
      setQueue((prev) => [...prev, payload]);
      window.setTimeout(() => {
        setQueue((prev) => prev.filter((item) => item.id !== payload.id));
      }, payload.duration);
    };

    subscribers.add(handler);
    return () => {
      subscribers.delete(handler);
    };
  }, []);

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  const positionClass: Record<ToasterPosition, string> = {
    "top-left": "items-start",
    "top-right": "items-end",
    "bottom-left": "items-start justify-end",
    "bottom-right": "items-end justify-end",
    "top-center": "items-center",
    "bottom-center": "items-center justify-end"
  };

  const wrapperBase =
    position.startsWith("top") ? "top-4" : position.startsWith("bottom") ? "bottom-4" : "top-4";
  const alignment = positionClass[position] ?? positionClass["top-right"];

  return createPortal(
    <div
      className={`pointer-events-none fixed inset-x-0 ${wrapperBase} z-50 flex flex-col gap-2 px-4 ${alignment}`}
    >
      {queue.map((payload) => (
        <ToastMessage key={payload.id} payload={payload} richColors={richColors} />
      ))}
    </div>,
    document.body
  );
}

export default Toaster;
