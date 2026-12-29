import { NUTRIENTS, type Target } from "@/lib/input";

export function TargetList({ target }: { target: Target }) {
  return (
    <dl className="figures targets">
      {NUTRIENTS.map(({ name, label, unit }, i) => (
        <div key={name}>
          <dt>{label}</dt>
          <dd>{String(target[i]).replace(".", ",")} <span>{unit}</span></dd>
        </div>
      ))}
    </dl>
  );
}
