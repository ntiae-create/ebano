import { CLASS_BY_ID } from "@/lib/game/classes";
import { AFFINITY_BY_ID } from "@/lib/game/affinities";
import { CREST_BY_ID } from "@/lib/game/crests";
import { classNameOf, derived, raceNameOf, xpToNext } from "@/lib/game/formulas";
import { RACE_BY_ID } from "@/lib/game/races";
import type { Character } from "@/lib/game/types";
import { cn } from "@/lib/utils";
import { Meter } from "./ui/progress";

const AFFINITY_MARK: Record<string, string> = {
  fogo: "F",
  gelo: "G",
  raio: "R",
  terra: "T",
  vento: "V",
  luz: "L",
  trevas: "U",
  caos: "C",
};

export function CharacterCard({
  character,
  phase,
  slotLabel,
  occupiedBy,
  selected,
  onClick,
  compact,
}: {
  character: Character | null;
  phase: "before" | "during" | "after";
  slotLabel?: string;
  occupiedBy?: string;
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  const ch = character;
  const race = ch ? RACE_BY_ID[ch.raceId] : null;
  const cls = ch ? CLASS_BY_ID[ch.classId] : null;
  const aff = ch ? AFFINITY_BY_ID[ch.affinityId] : null;
  const crest = ch ? CREST_BY_ID[ch.crestId] : null;
  const der = ch ? derived(ch) : null;
  const xpNeed = ch ? xpToNext(ch.level) : 1;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-xl bg-surface text-left shadow-[var(--shadow-border)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        selected ? "shadow-[var(--shadow-border-hover)] ring-1 ring-accent/40" : "hover:shadow-[var(--shadow-border-hover)]",
        compact ? "p-2" : "p-3",
      )}
    >
      <div className="flex gap-3">
        <Portrait ch={ch} phase={phase} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-[15px] font-medium leading-tight tracking-tight text-fg">
                {ch?.name || (phase === "before" ? "Lugar vazio" : "Sem nome")}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted">
                {ch && race && cls
                  ? `${raceNameOf(ch)} · ${classNameOf(ch)}`
                  : occupiedBy
                    ? occupiedBy
                    : slotLabel ?? "Aguardando"}
              </p>
            </div>
            {ch ? (
              <span className="tabular-nums text-[11px] text-faint">Nv. {ch.level}</span>
            ) : (
              <span className="text-[11px] uppercase tracking-[0.14em] text-faint">{phase === "during" ? "Ficha" : "Livre"}</span>
            )}
          </div>
          {ch && der && !compact && (
            <div className="mt-2 space-y-1">
              <Meter value={ch.hp} max={der.hpMax} tone="hp" />
              <Meter value={ch.mp} max={der.mpMax} tone="mp" />
            </div>
          )}
        </div>
      </div>

      {ch && !compact && (
        <>
          <div className="mt-3 grid grid-cols-3 gap-1.5 text-[10px] text-muted">
            <Stat k="Fome" v={Math.round(ch.hunger)} tone="hunger" />
            <Stat k="Sede" v={Math.round(ch.thirst)} tone="thirst" />
            <Stat k="XP" v={`${Math.round((ch.xp / (xpNeed === Infinity ? 1 : xpNeed)) * 100)}%`} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {aff && (
              <span className="rounded-full bg-inset px-2 py-0.5 text-[10px] text-muted">
                {AFFINITY_MARK[aff.id] ?? "·"} {aff.name}
              </span>
            )}
            {crest && (
              <span className="rounded-full bg-inset px-2 py-0.5 text-[10px] text-muted">{crest.name.replace("Brasão d", "B. d")}</span>
            )}
            {cls && (
              <span className="rounded-full bg-inset px-2 py-0.5 text-[10px] text-muted">
                {cls.stack.name} {ch.classStacks}/{cls.stack.max}
              </span>
            )}
          </div>
        </>
      )}

      {phase === "during" && ch && der && !compact && (
        <div className="mt-3 grid grid-cols-6 gap-1 border-t border-border pt-2 text-center">
          {Object.entries(ch.attr).map(([k, v]) => (
            <div key={k}>
              <div className="text-[9px] uppercase tracking-wider text-faint">{k}</div>
              <div className="font-display text-sm tabular-nums text-fg">{v}</div>
            </div>
          ))}
        </div>
      )}
    </button>
  );
}

function Stat({ k, v, tone }: { k: string; v: string | number; tone?: "hunger" | "thirst" }) {
  return (
    <div className="rounded-sm bg-inset px-1.5 py-1">
      <div className="text-[9px] uppercase tracking-wider text-faint">{k}</div>
      <div className={cn("tabular-nums text-fg", tone === "hunger" && "text-hunger", tone === "thirst" && "text-thirst")}>
        {v}
      </div>
    </div>
  );
}

function Portrait({ ch, phase }: { ch: Character | null; phase: string }) {
  const hue = ch ? hashHue(ch.raceId + ch.classId) : 40;
  return (
    <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-inset shadow-[var(--shadow-border)]">
      {ch?.portrait ? (
        <img src={ch.portrait} alt="" className="size-full object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
      ) : (
        <div
          className="flex size-full items-end justify-center"
          style={{
            background: `linear-gradient(180deg, color-mix(in oklab, var(--color-raised) 80%, hsl(${hue} 8% 30%)) 0%, var(--color-inset) 100%)`,
          }}
        >
          <Silhouette race={ch?.raceId} phase={phase} />
        </div>
      )}
    </div>
  );
}

function Silhouette({ race, phase }: { race?: string; phase: string }) {
  const d =
    race === "gigante"
      ? "M12 21c4 0 6-2 6-6s-2-8-6-9.5C8 7 6 11 6 15s2 6 6 6z"
      : race === "goblin" || race === "fae"
        ? "M12 21c3 0 5-3 5-7S14 6 12 6 7 10 7 14s2 7 5 7z"
        : "M12 21c3.5 0 5.5-2.5 5.5-7.5S14 4.5 12 4.5 6.5 8.5 6.5 13.5 8.5 21 12 21z";
  return (
    <svg viewBox="0 0 24 24" className="h-14 w-14 text-faint/80" aria-hidden>
      <path fill="currentColor" d={d} />
      {phase === "before" && <circle cx="12" cy="10" r="1.2" fill="currentColor" opacity="0.4" />}
    </svg>
  );
}

function hashHue(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
}
