"use client";

import { Icon } from "@/components/icon";
import { Animasi } from "@/components/sawit";
import { POTS, type Pot } from "@nyawit/data";

export function PotPicker({ value, onChange }: { value: Pot; onChange: (pot: Pot) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">Pilih warna potmu</legend>
      <div className="grid grid-cols-3 gap-2.5">
        {POTS.map((pot) => (
          <label
            key={pot}
            className="relative flex h-26 cursor-pointer items-center justify-center rounded-[18px] border-2 bg-card has-checked:border-primary has-checked:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input type="radio" name="pot" className="peer sr-only" aria-label={`Pot ${pot}`} checked={value === pot} onChange={() => onChange(pot)} />
            <Animasi id="diam-2" pot={pot} loop className="size-22" />
            <span className="absolute top-2 right-2 hidden size-6 items-center justify-center rounded-full bg-[#3E7A4C] text-white peer-checked:flex">
              <Icon name="check" className="size-4" strokeWidth={3} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
