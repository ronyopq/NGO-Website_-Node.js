"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type PaletteCommand = {
  id: string;
  label: string;
  hint?: string;
  group: string;
  href?: string;
  keywords?: string;
  /** Runs in the browser instead of navigating. */
  run?: () => void;
};

export type PaletteResult = { label: string; module: string; href: string };

const RECENT_KEY = "saf_admin_recent";

function readRecent(): PaletteCommand[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as PaletteCommand[]) : [];
  } catch {
    return [];
  }
}

function rememberRecent(command: PaletteCommand) {
  try {
    const current = readRecent().filter((item) => item.id !== command.id);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify([command, ...current].slice(0, 6)));
  } catch {
    /* remembering is a convenience, never an error */
  }
}

/**
 * The ⌘K / Ctrl+K palette.
 *
 * One box that goes anywhere in the admin: jump to a screen, run an action such
 * as "new post", search the content of the website, or pick up where you left
 * off. Entirely keyboard-driven — ↑ ↓ to move, Enter to go, Escape to close.
 */
export function CommandPalette({
  open,
  onClose,
  commands,
  searchUrl,
}: {
  open: boolean;
  onClose: () => void;
  commands: PaletteCommand[];
  searchUrl: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PaletteResult[]>([]);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<PaletteCommand[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- reset the palette each time it opens */
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults([]);
    setActive(0);
    setRecent(readRecent());
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Search the database as you type, after a short pause.
  useEffect(() => {
    if (!open) return;
    const term = query.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing stale results
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(`${searchUrl}?q=${encodeURIComponent(term)}`);
          if (!response.ok) return;
          const data = (await response.json()) as { results: PaletteResult[] };
          setResults(data.results ?? []);
        } catch {
          /* a failed search simply shows no results */
        } finally {
          setSearching(false);
        }
      })();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, open, searchUrl]);

  const term = query.trim().toLowerCase();

  const matchedCommands = useMemo(() => {
    if (!term) return commands;
    return commands.filter((command) => `${command.label} ${command.hint ?? ""} ${command.group} ${command.keywords ?? ""}`.toLowerCase().includes(term));
  }, [commands, term]);

  const rows = useMemo(() => {
    const out: { kind: "command"; command: PaletteCommand }[] | { kind: "result"; result: PaletteResult }[] | unknown[] = [];
    if (!term && recent.length > 0) for (const command of recent) (out as { kind: "command"; command: PaletteCommand }[]).push({ kind: "command", command });
    for (const command of matchedCommands) (out as { kind: "command"; command: PaletteCommand }[]).push({ kind: "command", command });
    for (const result of results) (out as { kind: "result"; result: PaletteResult }[]).push({ kind: "result", result });
    return out as ({ kind: "command"; command: PaletteCommand } | { kind: "result"; result: PaletteResult })[];
  }, [term, recent, matchedCommands, results]);

  /* eslint-disable react-hooks/set-state-in-effect -- keep the selection inside the list as it changes */
  useEffect(() => {
    setActive((current) => Math.min(current, Math.max(0, rows.length - 1)));
  }, [rows.length]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!open) return;
    const element = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    element?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function choose(index: number) {
    const row = rows[index];
    if (!row) return;
    if (row.kind === "command") {
      rememberRecent(row.command);
      onClose();
      if (row.command.run) row.command.run();
      else if (row.command.href) router.push(row.command.href);
    } else {
      onClose();
      router.push(row.result.href);
    }
  }

  if (!open) return null;

  let lastGroup = "";

  return (
    <div className="wp-palette-backdrop" onMouseDown={onClose}>
      <div className="wp-palette" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(event) => event.stopPropagation()}>
        <div className="wp-palette-input">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.2-3.2" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Go to a screen, run an action, or search your content…"
            aria-label="Search the admin"
            autoComplete="off"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((current) => (current + 1) % Math.max(1, rows.length));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((current) => (current - 1 + Math.max(1, rows.length)) % Math.max(1, rows.length));
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(active);
              } else if (event.key === "Escape") {
                event.preventDefault();
                onClose();
              }
            }}
          />
          <kbd className="wp-palette-kbd">esc</kbd>
        </div>

        <div className="wp-palette-list" ref={listRef}>
          {rows.length === 0 ? (
            <div className="wp-palette-empty">
              {searching ? "Searching…" : term ? `Nothing matches “${query}”.` : "Type to search, or pick a screen below."}
            </div>
          ) : (
            rows.map((row, index) => {
              const group = row.kind === "command" ? (index < recent.length && !term ? "Recently used" : row.command.group) : "Content";
              const showGroup = group !== lastGroup;
              lastGroup = group;
              return (
                <div key={row.kind === "command" ? `c-${row.command.id}-${index}` : `r-${row.result.href}-${index}`}>
                  {showGroup ? <p className="wp-palette-group">{group}</p> : null}
                  <button
                    type="button"
                    data-index={index}
                    data-active={index === active ? "true" : undefined}
                    className="wp-palette-item"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(index)}
                  >
                    <span className="wp-palette-label">{row.kind === "command" ? row.command.label : row.result.label}</span>
                    <span className="wp-palette-hint">{row.kind === "command" ? row.command.hint ?? row.command.group : row.result.module}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="wp-palette-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
          <span>
            <kbd>esc</kbd> to close
          </span>
          <span className="wp-palette-count">{rows.length} result{rows.length === 1 ? "" : "s"}</span>
        </div>
      </div>
    </div>
  );
}
