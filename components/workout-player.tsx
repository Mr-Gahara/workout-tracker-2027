"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useReducer, useRef, useState } from "react";
import { toggleItem } from "@/app/actions";
import { ExerciseGuide } from "@/components/exercise-guide";
import { Motion } from "@/components/figure";
import { useT } from "@/components/lang";
import { EXERCISE_FIGURES } from "@/lib/exercise-figures";
import { doseText } from "@/lib/i18n";
import { ITEM_LABEL, type ItemId, type Muscle } from "@/lib/plan";
import { INITIAL, advance, shownSeconds, trainedMuscles, type Action, type Player, type Step, type StepKind } from "@/lib/player";

const KIND_LABEL: Record<StepKind, string> = {
  pemanasan: "Pemanasan", latihan: "Latihan", kardio: "Kardio", pendinginan: "Pendinginan",
};
const STORAGE = "workout-berjalan";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function restore(date: string, steps: Step[]): Player {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
    if (saved?.date === date && saved.state.step < steps.length) return { ...INITIAL, ...saved.state };
  } catch {
    // Penyimpanan diblokir atau rusak: mulai dari awal.
  }
  return INITIAL;
}

type Props = { date: string; steps: Step[]; muscles: Muscle[] };

export function WorkoutPlayer({ date, steps, muscles }: Props) {
  const t = useT();
  const [state, dispatch] = useReducer(
    (current: Player, action: Action) => advance(current, action, steps),
    undefined,
    () => restore(date, steps),
  );
  const [now, setNow] = useState(() => Date.now());
  const audio = useRef<AudioContext | null>(null);
  const step = steps[state.step];
  const running = state.since !== null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ date, state }));
    } catch {
      // Tanpa penyimpanan, latihan tetap jalan selama halaman ini terbuka.
    }
  }, [date, state]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      setNow(Date.now());
      dispatch({ type: "tik", now: Date.now() });
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [running, state.step, state.set, state.side, state.mode]);

  // Bunyi dan getar saat hitung mundur habis.
  const bells = useRef(state.bells);
  useEffect(() => {
    if (state.bells === bells.current) return;
    bells.current = state.bells;
    navigator.vibrate?.([250, 120, 250]);
    const context = audio.current;
    if (!context) return;
    for (const delay of [0, 0.3]) {
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.frequency.value = 880;
      volume.gain.value = 0.25;
      tone.connect(volume).connect(context.destination);
      tone.start(context.currentTime + delay);
      tone.stop(context.currentTime + delay + 0.18);
    }
  }, [state.bells]);

  // Layar tetap menyala selama latihan.
  const active = state.startedAt !== null && state.mode !== "selesai";
  useEffect(() => {
    if (!active) return;
    let lock: WakeLockSentinel | undefined;
    let stopped = false;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock?.request("screen");
        if (stopped) lock?.release();
      } catch {
        // Browser menolak, misalnya karena baterai lemah. Timer tetap jalan.
      }
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release();
    };
  }, [active]);

  function press(type: "mulai" | "jeda" | "lanjut" | "selesai-set") {
    // Browser hanya mengizinkan bunyi sesudah ada ketukan.
    audio.current ??= new AudioContext();
    audio.current.resume();
    setNow(Date.now());
    dispatch({ type, now: Date.now() });
  }
  const jump = (to: number) => dispatch({ type: "pindah", step: to, now: Date.now() });

  if (state.mode === "selesai") {
    return <Finish date={date} steps={steps} state={state} muscles={muscles} onBack={() => jump(steps.length - 1)} onReset={() => dispatch({ type: "awal" })} />;
  }

  const seconds = shownSeconds(state, now);
  const firstExercise = steps.findIndex(({ kind }) => kind === "latihan");
  const next = steps[state.step + 1];
  const sideNote = step.sides === 2 ? t(", sisi {side} dari 2", { side: state.side }) : "";
  const setLabel = step.sets > 1 ? t("Set {set} dari {total}", { set: state.set, total: step.sets }) : t(KIND_LABEL[step.kind]);

  return (
    <div className="player">
      <header className="section">
        <div className="bar-head">
          <span className="muted">{t(KIND_LABEL[step.kind])}{t(", langkah {step} dari {total}", { step: state.step + 1, total: steps.length })}</span>
          <Link href="/">{t("Ke Hari ini")}</Link>
        </div>
        <div className="track" role="progressbar" aria-label={t("Kemajuan workout")} aria-valuenow={state.step} aria-valuemin={0} aria-valuemax={steps.length}>
          <span style={{ width: `${(state.step / steps.length) * 100}%` }} />
        </div>
      </header>

      <div className="cols">
        <section className="section timer card">
          <div>
            <h1>{t(step.name)}</h1>
            <p>{setLabel}: <strong>{doseText(step.dose, t)}</strong>{sideNote}</p>
          </div>

          <Motion key={step.name} name={step.name} />

          {state.mode === "siap" && (
            <>
              <p className="clock muted">{clock(state.length ?? step.seconds ?? 0)}</p>
              <button type="button" className="button" onClick={() => press("mulai")}>
                {step.sides === 2 && state.side === 2 ? t("Mulai sisi 2") : step.sets > 1 ? t("Mulai set {set}", { set: state.set }) : t("Mulai")}
              </button>
            </>
          )}
          {state.mode === "jalan" && (
            <>
              <p className="clock" role="timer">{clock(seconds)}</p>
              <p className="muted">
                {t(!running ? "Dijeda" : step.seconds === null ? "Tekan selesai begitu jumlahnya tercapai" : "Tahan atau lanjutkan sampai waktunya habis")}
              </p>
              <button type="button" className="button" onClick={() => press("selesai-set")}>
                {step.sides === 2 && state.side === 1 ? t("Selesai sisi 1") : step.sets > 1 ? t("Selesai set {set}", { set: state.set }) : t("Selesai")}
              </button>
              <div className="pair">
                <button type="button" className="button plain" onClick={() => press(running ? "jeda" : "lanjut")}>{t(running ? "Jeda" : "Lanjut")}</button>
                <button type="button" className="button plain" onClick={() => dispatch({ type: "ulangi" })}>{t("Ulangi set")}</button>
              </div>
            </>
          )}
          {state.mode === "istirahat" && (
            <>
              <p className="clock rest" role="timer">{clock(seconds)}</p>
              <p className="muted">{t("Istirahat dulu. Sesudah ini: {name}, {set}.", { name: t(step.name), set: setLabel.toLowerCase() })}</p>
              <button type="button" className="button" onClick={() => dispatch({ type: "lewati-istirahat" })}>{t("Lewati istirahat")}</button>
              <button type="button" className="button plain" onClick={() => dispatch({ type: "tambah-istirahat" })}>{t("Tambah 15 detik")}</button>
            </>
          )}

          {state.mode !== "istirahat" && (
            <div className="pair">
              <button type="button" className="button plain" disabled={state.step === 0} onClick={() => jump(state.step - 1)}>{t("Kembali")}</button>
              <button type="button" className="button plain" onClick={() => jump(state.step + 1)}>{t(next ? "Lewati gerakan" : "Akhiri")}</button>
            </div>
          )}
          {step.kind === "pemanasan" && (
            <button type="button" className="button plain" onClick={() => jump(firstExercise)}>{t("Langsung ke latihan")}</button>
          )}
          <p className="small muted">{next ? t("Berikutnya: {name}", { name: t(next.name) }) : t("Ini langkah terakhir")}</p>
        </section>

        <section className="section">
          {EXERCISE_FIGURES[step.name] ? (
            <ExerciseGuide key={step.name} name={step.name} motion={false} />
          ) : (
            <p>{t(step.how)}</p>
          )}
          <details>
            <summary>{t("Lihat semua langkah")}</summary>
            <ol className="steps">
              {steps.map(({ kind, name, dose, sets }, i) => (
                <li key={kind + name} aria-current={i === state.step ? "step" : undefined}>
                  <button type="button" className="link" onClick={() => jump(i)}>{t(name)}</button>{" "}
                  <span className="small muted">
                    {sets > 1 ? `${sets} × ` : ""}{doseText(dose, t)}{state.done.includes(i) && t(", selesai")}{i === state.step && t(", sekarang")}
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </section>
      </div>
    </div>
  );
}

type FinishProps = { date: string; steps: Step[]; state: Player; muscles: Muscle[]; onBack: () => void; onReset: () => void };

function Finish({ date, steps, state, muscles, onBack, onReset }: FinishProps) {
  const router = useRouter();
  const t = useT();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const finished = (kind: StepKind) => steps.filter((step, i) => step.kind === kind && state.done.includes(i)).length;
  const planned = steps.filter(({ kind }) => kind === "latihan").length;
  const minutes = state.startedAt && state.finishedAt ? Math.max(1, Math.round((state.finishedAt - state.startedAt) / 60_000)) : 0;
  const trained = trainedMuscles(steps, state.done, muscles);
  const unfinished = muscles.filter((muscle) => !trained.includes(muscle)).map((muscle) => t(ITEM_LABEL[muscle]).toLowerCase()).join(", ");
  const items: ItemId[] = [...trained, ...(finished("kardio") > 0 ? (["kardio"] as const) : [])];
  const names = items.map((item) => t(ITEM_LABEL[item]).toLowerCase()).join(", ");

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      for (const item of items) {
        const result = await toggleItem(date, item, true);
        if (!result.ok) {
          setSaving(false);
          setMessage(result.message);
          return;
        }
      }
      onReset();
      router.push("/");
    } catch {
      setSaving(false);
      setMessage(t("Gagal tersimpan. Cek internet, lalu coba lagi."));
    }
  }

  return (
    <div className="section">
      <h1>{t("Workout selesai")}</h1>
      <p>
        {t(minutes > 0 ? "{done} dari {total} gerakan dikerjakan dalam {n} menit." : "{done} dari {total} gerakan dikerjakan.", {
          done: finished("latihan"), total: planned, n: minutes,
        })}
        {finished("latihan") < planned && ` ${t("Sisanya dilewati.")}`}
      </p>
      {items.length > 0 ? (
        <button type="button" className="button" disabled={saving} onClick={save}>{saving ? t("Menyimpan…") : t("Centang {names}", { names })}</button>
      ) : (
        <p>{t("Belum ada bagian yang selesai penuh, jadi belum ada yang bisa dicentang dari sini.")}</p>
      )}
      {unfinished && <p>{t("Gerakan {names} belum lengkap. Kalau menurutmu sudah cukup, centang sendiri di Hari ini.", { names: unfinished })}</p>}
      {message && <p role="status" className="error">{message}</p>}
      <div className="pair">
        <button type="button" className="button plain" onClick={onBack}>{t("Kembali")}</button>
        <button type="button" className="button plain" onClick={onReset}>{t("Ulang dari awal")}</button>
      </div>
      <Link href="/">{t("Ke Hari ini tanpa mencentang")}</Link>
    </div>
  );
}
