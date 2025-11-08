type InvokeArgs = Record<string, unknown>;

declare global {
  interface Window {
    __TAURI__?: {
      invoke<T>(cmd: string, args?: InvokeArgs): Promise<T>;
    };
  }
}

function resolveTauri() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.__TAURI__ ?? null;
}

export function isTauriAvailable(): boolean {
  return resolveTauri() !== null;
}

export async function invoke<T>(command: string, args?: InvokeArgs): Promise<T> {
  const tauri = resolveTauri();
  if (!tauri) {
    throw new Error("Tauri 调用不可用：当前环境未注入 __TAURI__。");
  }
  return tauri.invoke<T>(command, args);
}
