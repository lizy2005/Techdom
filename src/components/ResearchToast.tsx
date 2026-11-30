import { useEffect } from "react";
import { ArrowRight, LockKeyholeOpen, Medal, X } from "lucide-react";
import { techById } from "../data/tech-nodes";
import { useTechStore } from "../store/tech-store";

export function ResearchToast({ onLocate }: { onLocate: (id: string) => void }) {
  const event = useTechStore((state) => state.researchEvent);
  const dismiss = useTechStore((state) => state.dismissEvent);

  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(dismiss, 9000);
    return () => window.clearTimeout(timer);
  }, [event, dismiss]);

  if (!event) return null;
  const recommendation = event.recommended && techById.get(event.recommended);
  return <div className="research-toast">
    <span className="toast-medal"><Medal size={22} /></span>
    <div>
      <div role="status">
        <strong>{event.mastered ? "科技已掌握" : "科技研究完成"}：{techById.get(event.id)?.title}</strong>
        {event.unlocked.length > 0 && <p><LockKeyholeOpen size={14} />已解锁：{event.unlocked.map((id) => techById.get(id)?.title).join("、")}</p>}
      </div>
      {recommendation && <button type="button" className="toast-link" onClick={() => { onLocate(recommendation.id); dismiss(); }}>
        下一项推荐研究：{recommendation.title}<ArrowRight size={14} />
      </button>}
    </div>
    <button type="button" className="icon-button" aria-label="关闭研究反馈" onClick={dismiss}><X size={17} /></button>
  </div>;
}
