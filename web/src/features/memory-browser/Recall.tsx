import { useState } from "react";
import AdvancedSettings from "./components/AdvancedSettings";
import RecallResultCard from "./components/RecallResultCard";
import { toast } from "../../components/Toast";
import { invoke } from "../../lib/tauri";

export default function Recall(){
  const [query,setQuery]=useState("");
  const [topK,setTopK]=useState(5);
  const [results,setResults]=useState<any[]>([]);
  const [loading,setLoading]=useState(false);

  async function handleRecall(){
    if(!query.trim()){ toast.info("请输入查询内容"); return; }
    setLoading(true);
    try{
      const res = await invoke<any[]>("recall",{ query, k:topK });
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
