"use client";

import { useT } from "@/components/lang";
import { decimal } from "@/lib/i18n";
import { NUTRIENTS, type Target } from "@/lib/input";

export function TargetList({ target }: { target: Target }) {
  const t = useT();
  return (
    <dl className="figures targets">
      {NUTRIENTS.map(({ name, label, unit }, i) => (
        <div key={name}>
          <dt>{t(label)}</dt>
          <dd>{decimal(target[i], t)} <span>{t(unit)}</span></dd>
        </div>
      ))}
    </dl>
  );
}
