import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { categories, techNodes } from "../../data/tech-nodes";
import { eras, statusLabels } from "../../types/tech";
import type { EraId, TechStatus } from "../../types/tech";

export type Filters = { era: EraId | "all"; category: string; status: TechStatus | "all" };
export const defaultFilters: Filters = { era: "all", category: "all", status: "all" };

interface ToolbarProps {
  filters: Filters;
  count: number;
  setFilters: (filters: Filters) => void;
  onLocate: (id: string) => void;
}

export function TreeToolbar({ filters, count, setFilters, onLocate }: ToolbarProps) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const term = query.trim().toLowerCase();
  const matches = term ? techNodes.filter((node) =>
    [node.title, node.category, node.id].some((text) => text.toLowerCase().includes(term)),
  ).slice(0, 8) : [];
  const showMatches = open && term.length > 0;

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  function locate(id: string) {
    onLocate(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="tree-toolbar">
      <div className="search-area" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
        <div className="search-input">
          <Search size={16} />
          <input ref={input} type="search" role="combobox" aria-autocomplete="list" aria-label="搜索科技"
            aria-expanded={showMatches} aria-controls="tech-search-results"
            aria-activedescendant={showMatches && matches[active] ? "search-" + matches[active].id : undefined}
            placeholder="搜索科技…" value={query} onFocus={() => setOpen(true)}
            onChange={(event) => { setQuery(event.target.value); setActive(0); setOpen(true); }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") setOpen(false);
              if (!matches.length) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setOpen(true);
                setActive((value) => (value + matches.length + (event.key === "ArrowDown" ? 1 : -1)) % matches.length);
              }
              if (event.key === "Enter" && showMatches && matches[active]) locate(matches[active].id);
            }} />
          {query ? <button type="button" aria-label="清除搜索" onClick={() => { setQuery(""); input.current?.focus(); }}><X size={14} /></button>
            : <kbd>Ctrl K</kbd>}
        </div>
        <ul className="search-results" id="tech-search-results" role="listbox" aria-label="科技搜索结果" hidden={!showMatches}>
          {matches.map((node, index) => <li key={node.id} id={"search-" + node.id} role="option" aria-selected={index === active}>
            <button type="button" tabIndex={-1} onClick={() => locate(node.id)} onMouseEnter={() => setActive(index)}>
              <span>{node.title}</span><small>{eras.find((era) => era.id === node.era)?.title}</small>
            </button>
          </li>)}
          {!matches.length && <li className="search-empty">没有匹配的科技</li>}
        </ul>
      </div>
      <div className="tree-filters">
        <SlidersHorizontal size={16} className="filter-icon" aria-hidden="true" />
        <label className="filter-select"><select aria-label="按分类筛选" value={filters.category}
          onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
          <option value="all">全部分类</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select><ChevronDown size={13} /></label>
        <label className="filter-select"><select aria-label="按状态筛选" value={filters.status}
          onChange={(event) => setFilters({ ...filters, status: event.target.value as Filters["status"] })}>
          <option value="all">全部状态</option>
          {Object.entries(statusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
        </select><ChevronDown size={13} /></label>
        <span className="filter-count">{count} 项科技</span>
      </div>
    </div>
  );
}
