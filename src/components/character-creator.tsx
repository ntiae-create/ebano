import { useMemo, useState, type ReactNode } from "react";
import { AFFINITIES } from "@/lib/game/affinities";
import { CLASSES } from "@/lib/game/classes";
import { CRESTS } from "@/lib/game/crests";
import { blankDraft, draftUnspent, previewCharacter, resizePortrait, type Draft } from "@/lib/game/create";
import { ATTR_LABEL } from "@/lib/game/formulas";
import { RACES } from "@/lib/game/races";
import type { AttrKey, Character } from "@/lib/game/types";
import { CharacterCard } from "./character-card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function CharacterCreator({
  onConfirm,
  onCancel,
}: {
  onConfirm: (ch: Character) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const preview = useMemo(() => previewCharacter(draft), [draft]);
  const unspent = draftUnspent(draft);

  function patch(p: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...p }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-4">
        <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-faint">Ficha ao vivo</p>
        <CharacterCard character={preview} phase="during" />
        <p className="mt-3 text-xs leading-relaxed text-muted">
          A carta responde à raça, classe, afinidade e brasão enquanto você escolhe. Depois da mesa, o mestre ainda pode reescrever tudo.
        </p>
      </div>

      <div className="space-y-6">
        <section>
          <Field label="Nome">
            <Input
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder="Nome do personagem"
              maxLength={28}
            />
          </Field>
          <label className="mt-3 flex h-11 cursor-pointer items-center justify-center rounded-sm bg-raised text-sm text-muted shadow-[var(--shadow-border)] hover:text-fg">
            Retrato do dispositivo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const data = await resizePortrait(file);
                patch({ portrait: data });
              }}
            />
          </label>
        </section>

        <Picker
          title="Raça"
          items={RACES.map((r) => ({
            id: r.id,
            name: r.name,
            sub: r.passive.name,
            body: r.lore,
          }))}
          value={draft.raceId}
          onChange={(raceId) => patch({ raceId })}
        />
        <Picker
          title="Classe"
          items={CLASSES.map((c) => ({
            id: c.id,
            name: c.name,
            sub: c.stack.name,
            body: c.lore,
          }))}
          value={draft.classId}
          onChange={(classId) => patch({ classId })}
        />
        <Picker
          title="Afinidade"
          items={AFFINITIES.map((a) => ({ id: a.id, name: a.name, sub: a.verb, body: a.desc }))}
          value={draft.affinityId}
          onChange={(affinityId) => patch({ affinityId })}
        />
        <Picker
          title="Brasão"
          items={CRESTS.map((c) => ({ id: c.id, name: c.name, sub: c.ability, body: c.desc }))}
          value={draft.crestId}
          onChange={(crestId) => patch({ crestId })}
        />

        <section>
          <div className="mb-2 flex items-end justify-between">
            <h3 className="font-display text-lg text-fg">Atributos</h3>
            <span className="tabular-nums text-xs text-muted">{unspent} pontos</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(Object.keys(draft.spent) as AttrKey[]).map((key) => (
              <div key={key} className="flex items-center justify-between rounded-md bg-raised px-3 py-2 shadow-[var(--shadow-border)]">
                <span className="text-xs uppercase tracking-wider text-muted">{ATTR_LABEL[key]}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="size-9 rounded-sm text-lg text-muted hover:bg-inset hover:text-fg"
                    onClick={() =>
                      patch({ spent: { ...draft.spent, [key]: Math.max(0, draft.spent[key] - 1) } })
                    }
                  >
                    −
                  </button>
                  <span className="w-4 text-center font-display tabular-nums">{preview.attr[key]}</span>
                  <button
                    type="button"
                    className="size-9 rounded-sm text-lg text-muted hover:bg-inset hover:text-fg"
                    disabled={unspent <= 0}
                    onClick={() => patch({ spent: { ...draft.spent, [key]: draft.spent[key] + 1 } })}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-2 pb-4">
          <Button onClick={() => onConfirm(previewCharacter({ ...draft, name: draft.name.trim() || "Sem nome" }))}>
            Sentar à mesa
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            Voltar
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-faint">{label}</span>
      {children}
    </label>
  );
}

function Picker({
  title,
  items,
  value,
  onChange,
}: {
  title: string;
  items: { id: string; name: string; sub: string; body: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const current = items.find((i) => i.id === value);
  return (
    <section>
      <h3 className="mb-2 font-display text-lg text-fg">{title}</h3>
      <div className="mb-2 max-h-48 overflow-y-auto rounded-lg bg-raised p-1.5 shadow-[var(--shadow-border)]">
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => onChange(it.id)}
              className={
                it.id === value
                  ? "rounded-sm bg-accent px-2 py-2 text-left text-accent-fg"
                  : "rounded-sm px-2 py-2 text-left text-sm text-muted hover:bg-inset hover:text-fg"
              }
            >
              <div className="text-[13px] font-medium leading-tight">{it.name}</div>
              <div className={it.id === value ? "text-[10px] opacity-70" : "text-[10px] text-faint"}>{it.sub}</div>
            </button>
          ))}
        </div>
      </div>
      {current && <p className="text-xs leading-relaxed text-muted">{current.body}</p>}
    </section>
  );
}
