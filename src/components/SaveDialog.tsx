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
    reset();
    setPending(null);
    setMessage({ text: "学习进度已清空。", error: false });
  }

  return <dialog ref={dialog} className="save-dialog" aria-labelledby="save-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="save-content">
      <header><h2 id="save-title">学习存档</h2><button type="button" className="icon-button" aria-label="关闭学习存档" onClick={onClose}><X size={20} /></button></header>
      <p>研究状态、学习笔记和实践记录保存在当前浏览器中。</p>
      <div className="save-options">
        <button type="button" className="subtle-button" onClick={exportSave}><Download size={16} />导出 JSON</button>
        <button type="button" className="subtle-button" onClick={() => fileInput.current?.click()}><Upload size={16} />导入 JSON</button>
        <input ref={fileInput} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="选择 JSON 存档"
          onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void read(file); }} />
      </div>
      {pending?.type === "import" && <div className="save-confirm">
        <p>已验证「{pending.name}」。导入将替换当前学习进度、笔记和实践记录。</p>
        <button type="button" className="primary-button" onClick={() => applyImport(pending.raw)}>确认导入</button>
        <button type="button" className="subtle-button" onClick={() => setPending(null)}>取消</button>
      </div>}
      {message && <p role={message.error ? "alert" : "status"} className={message.error ? "save-error" : "save-success"}>{message.text}</p>}
      <div className="save-reset">
        <button type="button" className="reset-trigger" onClick={() => { readId.current++; setMessage(null); setPending({ type: "reset" }); }}><RotateCcw size={16} />重置进度</button>
        {pending?.type === "reset" && <div className="save-confirm">
          <p>重置将替换当前进度并清除笔记与实践记录。</p>
          <div className="save-options">
            <button type="button" className="danger-button" onClick={applyReset}>全部清空</button>
            <button type="button" className="subtle-button" onClick={() => setPending(null)}>取消</button>
          </div>
        </div>}
      </div>
    </div>
  </dialog>;
}
