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
