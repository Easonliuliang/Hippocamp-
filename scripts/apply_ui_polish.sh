#!/usr/bin/env bash
set -euo pipefail

root="web/src"
feat="$root/features/memory-browser"
comps="$feat/components"
app_tsx="$root/App.tsx"
recall_tsx="$feat/Recall.tsx"

echo "→ 安装通知库 sonner"
npm --prefix web i sonner

echo "→ 添加 Toast 适配器"
cat > "$root/components/Toast.tsx" <<'TS'
import { Toaster, toast } from "sonner";
export { Toaster, toast };
TS

echo "→ 新建高级设置(隐藏 top_k)组件"
cat > "$comps/AdvancedSettings.tsx" <<'TS'
import { useState } from "react";
import { Cog } from "lucide-react";

export default function AdvancedSettings({
  topK, setTopK
}: { topK: number; setTopK: (v:number)=>void }) {
  const [open,setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button onClick={()=>setOpen(!open)} title="高级设置" aria-label="高级设置">
        <Cog className="w-5 h-5 text-gray-500 hover:text-gray-700" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 bg-white border rounded-lg shadow p-3 w-44 text-sm z-50">
          <label className="block mb-1 text-gray-600">返回数量 (top k)</label>
          <input
            type="number" min={1} max={50}
            value={topK}
            onChange={e=>setTopK(Number(e.target.value))}
            className="w-full border rounded px-2 py-1 outline-none"
          />
        </div>
      )}
    </div>
  );
}
TS

echo "→ 新建召回结果卡片组件"
cat > "$comps/RecallResultCard.tsx" <<'TS'
export default function RecallResultCard({
  item
}: { item:{ content:string; metadata:any; score:number } }) {
  return (
    <div className="border rounded-lg p-3 mb-2 hover:shadow-sm transition">
      <p className="text-gray-900 whitespace-pre-wrap">{item.content}</p>
      <div className="text-xs text-gray-500 mt-2 flex justify-between gap-2">
        <a className="underline underline-offset-2"
           href={item.metadata?.source_url || "#"}
           target="_blank" rel="noreferrer">
           {item.metadata?.source ?? "unknown"}
        </a>
        <span>{(item.score*100).toFixed(1)}% 相关</span>
      </div>
    </div>
  );
}
TS

echo "→ 写入 Recall 页面：输入+查询按钮+隐藏 top_k + 结果区域 + 加载与清空 + Toast"
if [[ -f "$recall_tsx" ]]; then cp "$recall_tsx" "$recall_tsx.bak"; fi
cat > "$recall_tsx" <<'TS'
import { useState } from "react";
import AdvancedSettings from "./components/AdvancedSettings";
import RecallResultCard from "./components/RecallResultCard";
import { toast } from "@/components/Toast";

declare global { interface Window { __TAURI__?: any } }

export default function Recall(){
  const [query,setQuery]=useState("");
  const [topK,setTopK]=useState(5);
  const [results,setResults]=useState<any[]>([]);
  const [loading,setLoading]=useState(false);

  async function handleRecall(){
    if(!query.trim()){ toast.info("请输入查询内容"); return; }
    setLoading(true);
    try{
      const res = window.__TAURI__
        ? await window.__TAURI__.invoke("recall",{ query, k:topK })
        : [];
      setResults(res || []);
      toast.success(`查询完成：${(res||[]).length} 条`);
    }catch(err:any){
      toast.error("查询失败："+(err?.message||"unknown"));
    }finally{
      setLoading(false);
    }
  }

  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <input
            value={query}
            onChange={e=>setQuery(e.target.value)}
            placeholder="请输入查询内容…"
            className="w-full border rounded px-3 py-2 pr-8 outline-none"
          />
          {query && (
            <button
              aria-label="清空"
              onClick={()=>setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >×</button>
          )}
        </div>
        <button
          onClick={handleRecall}
          disabled={loading}
          className="px-3 py-2 rounded bg-black text-white disabled:opacity-60"
        >
          {loading ? "查询中…" : "查询"}
        </button>
        <AdvancedSettings topK={topK} setTopK={setTopK}/>
      </div>

      <div className="mt-4">
        {results.length===0
          ? <p className="text-gray-400 text-sm">请输入查询以查看相关记忆…</p>
          : results.map((r,i)=><RecallResultCard key={i} item={r}/>)
        }
      </div>
    </div>
  );
}
TS

echo "→ 在 App.tsx 顶层挂载 Toaster（若未挂载则追加）"
if [[ -f "$app_tsx" ]]; then
  cp "$app_tsx" "$app_tsx.bak"
  grep -q 'components/Toast' "$app_tsx" || \
    sed -i '' '1i\
import { Toaster } from "@/components/Toast";' "$app_tsx"
  grep -q '<Toaster ' "$app_tsx" || \
    sed -i '' $'/return (/a\\
  <Toaster position="bottom-right" richColors />' "$app_tsx"
else
  echo "警告：未找到 $app_tsx，Toaster 未自动挂载"
fi

echo "→ Lint/Build 快速验证（子包 web）"
npm --prefix web run -s lint || true
npm --prefix web run -s build

echo "✅ 完成：现在 Recall 页只有输入+按钮，top_k 在齿轮里，查询后有结果卡片，按钮有加载态，成功/失败有 Toast，输入可清空。"
