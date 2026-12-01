import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink, History } from "lucide-react";
import { problemById } from "../../data/adventure/problems";
import { useTechStore } from "../../store/tech-store";
import { battleStatusLabels } from "../../types/adventure";
import type { AdventureData, BattleEntry, BattleStatus, ProblemKind } from "../../types/adventure";
import { BATTLE_NOTE_LIMIT, latestAttempt } from "../../utils/adventure";

function localDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function ProblemBattle({ problemId, kind, data, locked }: {
  problemId: number; kind: ProblemKind; data: AdventureData; locked: boolean;
}) {
  const problem = problemById.get(problemId)!;
  const attempt = latestAttempt(data, problemId);
  const [draft, setDraft] = useState<BattleEntry>(() => ({
    status: attempt?.status ?? "not-started", completedOn: attempt?.completedOn || localDate(),
    minutes: attempt?.minutes ?? null, note: attempt?.note ?? "",
  }));
  const [message, setMessage] = useState({ text: "", error: false });
  useEffect(() => {
    setDraft({ status: attempt?.status ?? "not-started", completedOn: attempt?.completedOn || localDate(), minutes: attempt?.minutes ?? null, note: attempt?.note ?? "" });
  }, [attempt]);
  const recordBattle = useTechStore((state) => state.recordBattle);
  const setBossReview = useTechStore((state) => state.setBossReview);
  const reviewed = Boolean(attempt && data.bossReviews[problemId] === attempt.id);
  function save(entry: BattleEntry) {
    try {
      recordBattle(problemId, entry);
      setDraft(entry);
      setMessage({ text: entry.status === "not-started" ? "已撤销，历史战绩仍保留。" : "战绩已保存，章节状态已重新计算。", error: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "保存失败", error: true });
    }
  }
  return <details className="battle-problem">
    <summary>
      <span><strong>{problem.id}. {problem.title}</strong><small className={`difficulty difficulty-${problem.difficulty}`}>{problem.difficulty}{kind === "boss" && problem.hot100 ? " · Hot 100" : ""}</small></span>
      <span className={`battle-status battle-${attempt?.status ?? "not-started"}`}>{battleStatusLabels[attempt?.status ?? "not-started"]}<ChevronDown size={13} /></span>
    </summary>
    <div className="battle-editor">
      <a className="primary-button" href={problem.url} target="_blank" rel="noopener noreferrer">前往挑战<ExternalLink size={14} /></a>
      <p className="battle-help">在力扣完成题目后，手动记录本次结果。</p>
      {locked && <p className="battle-warning">前置章节未通关，暂不能新增战绩；可撤销已有记录。</p>}
      <form onSubmit={(event) => { event.preventDefault(); save(draft); }}>
        <fieldset disabled={locked}>
          <label>本次结果<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as BattleStatus })}>
            {Object.entries(battleStatusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
          </select></label>
          <div className="battle-fields">
            <label>完成日期<input type="date" value={draft.completedOn} onChange={(event) => setDraft({ ...draft, completedOn: event.target.value })} /></label>
            <label>耗时（分钟）<input type="number" min="0" max="100000" step="any" value={draft.minutes ?? ""}
              onChange={(event) => setDraft({ ...draft, minutes: event.target.value === "" ? null : Number(event.target.value) })} /></label>
          </div>
          <label>备注<textarea rows={3} maxLength={BATTLE_NOTE_LIMIT} value={draft.note} placeholder="卡住的原因、关键思路或下次复习要点"
            onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></label>
          <button className="primary-button" type="submit">保存本次战绩</button>
        </fieldset>
      </form>
      {attempt && attempt.status !== "not-started" && <button type="button" className="reset-trigger" onClick={() => save({
        status: "not-started", completedOn: "", minutes: null, note: "手动撤销战绩",
      })}>撤销当前战绩</button>}
      {kind === "boss" && <label className="boss-review">
        <input type="checkbox" checked={reviewed} disabled={!reviewed && (locked || attempt?.status !== "independent")}
          onChange={(event) => {
            try { setBossReview(problemId, event.target.checked); setMessage({ text: event.target.checked ? "Review 已确认。" : "Review 已撤销，通关状态已重新计算。", error: false }); }
            catch (error) { setMessage({ text: error instanceof Error ? error.message : "确认失败", error: true }); }
          }} />
        <span>我已完成本次 Boss Review，确认思路、复杂度与边界条件均已掌握。<small>先保存独立 AC，再确认；每次更新战绩后需要重新 Review。</small></span>
      </label>}
      {message.text && <p className={message.error ? "save-error" : "save-success"} role={message.error ? "alert" : "status"}>{message.text}</p>}
      {(data.attempts[problemId]?.length ?? 0) > 0 && <details className="battle-history">
        <summary><History size={14} />历史战绩（{data.attempts[problemId].length}）</summary>
        <ol>{[...data.attempts[problemId]].reverse().map((item) => <li key={item.id}>
          <strong>{battleStatusLabels[item.status]}</strong><span>{item.completedOn || "未填写日期"}{item.minutes !== null ? ` · ${item.minutes} 分钟` : ""}</span>
          <time dateTime={item.recordedAt}>记录于 {new Date(item.recordedAt).toLocaleString("zh-CN")}</time>
          {item.note && <p>{item.note}</p>}
        </li>)}</ol>
      </details>}
    </div>
  </details>;
}
