import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import { useTechStore } from "../store/tech-store";
import { decodeSave, encodeSave, SAVE_SIZE_LIMIT } from "../utils/saves";

export function SaveDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const data = useTechStore((state) => state.data);
  const importSave = useTechStore((state) => state.importSave);
  const reset = useTechStore((state) => state.reset);
  const [pending, setPending] = useState<{ type: "import"; raw: string; name: string } | { type: "reset" } | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [resetScope, setResetScope] = useState<"all" | "tech" | "adventure">("all");
  const readId = useRef(0);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function exportSave() {
    const url = URL.createObjectURL(new Blob([encodeSave(data)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "penguin-civilization.json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ text: "已生成 JSON 存档。", error: false });
  }

  async function read(file: File) {
    const id = ++readId.current;
    setMessage(null);
    setPending(null);
    try {
      if (file.size > SAVE_SIZE_LIMIT) throw new Error("存档文件超过 2 MB。");
      const raw = await file.text();
      decodeSave(raw);
      if (id === readId.current) setPending({ type: "import", raw, name: file.name });
    } catch (error) {
      if (id === readId.current) setMessage({ text: error instanceof Error ? error.message : "读取文件失败。", error: true });
    }
  }

  function applyImport(raw: string) {
    try {
      importSave(raw);
      setMessage({ text: "存档已导入。", error: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "导入失败。", error: true });
    }
    setPending(null);
  }

  function applyReset() {
    reset(resetScope);
    setPending(null);
    setMessage({ text: resetScope === "adventure" ? "算法远征战绩和 Review 已清空，Java 科技树已保留。" : resetScope === "tech" ? "Java 科技树已清空，算法远征已保留。" : "全部学习进度已清空。", error: false });
  }

  return <dialog ref={dialog} className="save-dialog" aria-labelledby="save-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="save-content">
      <header><h2 id="save-title">学习存档</h2><button type="button" className="icon-button" aria-label="关闭学习存档" onClick={onClose}><X size={20} /></button></header>
      <p>Java 科技树的研究状态、笔记、实践记录，以及算法远征的全部战绩与 Boss Review 均保存在当前浏览器中。导出 JSON 可同时备份两类进度；支持导入旧版存档。</p>
      <div className="save-options">
        <button type="button" className="subtle-button" onClick={exportSave}><Download size={16} />导出 JSON</button>
        <button type="button" className="subtle-button" onClick={() => fileInput.current?.click()}><Upload size={16} />导入 JSON</button>
        <input ref={fileInput} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="选择 JSON 存档"
          onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void read(file); }} />
      </div>
      {pending?.type === "import" && <div className="save-confirm">
        <p>已验证「{pending.name}」。导入将替换 Java 科技树和算法远征的全部记录；旧版存档会保留原有科技记录，并将算法远征初始化为空白。建议先导出当前存档。</p>
        <button type="button" className="primary-button" onClick={() => applyImport(pending.raw)}>确认导入</button>
        <button type="button" className="subtle-button" onClick={() => setPending(null)}>取消</button>
      </div>}
      {message && <p role={message.error ? "alert" : "status"} className={message.error ? "save-error" : "save-success"}>{message.text}</p>}
      <div className="save-reset">
        <label className="save-reset-scope">重置范围<select aria-label="重置范围" value={resetScope} onChange={(event) => {
          setResetScope(event.target.value as typeof resetScope); setPending(null);
        }}><option value="all">全部学习进度</option><option value="tech">仅 Java 科技树</option><option value="adventure">仅算法远征</option></select></label>
        <button type="button" className="reset-trigger" onClick={() => { readId.current++; setMessage(null); setPending({ type: "reset" }); }}><RotateCcw size={16} />重置进度</button>
        {pending?.type === "reset" && <div className="save-confirm">
          <p>{resetScope === "adventure" ? "将清空算法远征的全部历史战绩和 Review，保留 Java 科技树。" : resetScope === "tech" ? "将清空 Java 科技树的进度、笔记与实践记录，保留算法远征。" : "将清空 Java 科技树及算法远征的全部记录。"}</p>
          <div className="save-options">
            <button type="button" className="danger-button" onClick={applyReset}>确认清空</button>
            <button type="button" className="subtle-button" onClick={() => setPending(null)}>取消</button>
          </div>
        </div>}
      </div>
    </div>
  </dialog>;
}
