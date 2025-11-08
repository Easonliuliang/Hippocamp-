import { invoke } from "@tauri-apps/api/core";

(async () => {
  const msg = await invoke<string>("hello_world", { name: "Tauri2" });
  console.log("[invoke] =>", msg);
})();
