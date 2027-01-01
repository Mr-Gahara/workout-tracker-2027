"use client";

import { useEffect, useState, useTransition } from "react";
import { removeSubscription, saveSubscription, sendTestNotification, toggleReminder } from "@/app/notifications";
import { CheckButton, useChecks } from "@/components/checklist";
import { useT } from "@/components/lang";
import type { ReminderKind } from "@/lib/reminders";

type Status = "memuat" | "tidak-didukung" | "diblokir" | "mati" | "nyala";

const currentSubscription = async () => (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();

async function readStatus(): Promise<Status> {
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return "tidak-didukung";
  if (Notification.permission === "denied") return "diblokir";
  const subscription = await currentSubscription();
  if (!subscription) return "mati";
  // Didaftarkan ulang, siapa tahu datanya di server hilang atau bahasanya berganti.
  return (await saveSubscription(subscription.toJSON())).ok ? "nyala" : "mati";
}

/** Menyalakan dan mencoba notifikasi di perangkat ini. */
export function NotificationSwitch({ publicKey }: { publicKey: string }) {
  const t = useT();
  const [status, setStatus] = useState<Status>("memuat");
  const [message, setMessage] = useState({ ok: true, message: "" });
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    readStatus().catch((): Status => "mati").then((next) => active && setStatus(next));
    return () => { active = false; };
  }, []);

  const run = (action: () => Promise<void>) => startTransition(async () => {
    setMessage({ ok: true, message: "" });
    try {
      await action();
    } catch {
      setMessage({ ok: false, message: t("Notifikasi belum bisa dinyalakan. Coba lagi.") });
    }
  });

  const turnOn = () => run(async () => {
    const permission = await Notification.requestPermission();
    if (permission === "denied") return setStatus("diblokir");
    if (permission !== "granted") return;
    await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
    const { pushManager } = await navigator.serviceWorker.ready;
    // Langganan lama bisa memakai kunci yang sudah tidak berlaku.
    await (await pushManager.getSubscription())?.unsubscribe();
    const subscription = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
    const result = await saveSubscription(subscription.toJSON());
    if (result.ok) return setStatus("nyala");
    setMessage(result);
    await subscription.unsubscribe();
  });

  const turnOff = () => run(async () => {
    const subscription = await currentSubscription();
    if (subscription) {
      await removeSubscription(subscription.endpoint);
      await subscription.unsubscribe();
    }
    setStatus("mati");
  });

  const test = () => run(async () => {
    const subscription = await currentSubscription();
    if (subscription) setMessage(await sendTestNotification(subscription.endpoint));
    else setStatus("mati");
  });

  return (
    <div className="section">
      {status === "memuat" && <p className="muted">{t("Memeriksa…")}</p>}
      {status === "tidak-didukung" && <p>{t("Browser ini tidak mendukung notifikasi. Buka lewat Chrome di Android.")}</p>}
      {status === "diblokir" && <p>{t("Notifikasinya diblokir. Buka setelan HP, Aplikasi, Workout (atau Chrome), Notifikasi, lalu izinkan. Sesudah itu buka lagi halaman ini.")}</p>}
      {status === "mati" && <button type="button" className="button" disabled={pending} onClick={turnOn}>{t("Nyalakan notifikasi")}</button>}
      {status === "nyala" && (
        <>
          <p><strong>{t("Notifikasi menyala di perangkat ini.")}</strong></p>
          <div className="pair">
            <button type="button" className="button" disabled={pending} onClick={test}>{t("Kirim percobaan")}</button>
            <button type="button" className="button plain" disabled={pending} onClick={turnOff}>{t("Matikan")}</button>
          </div>
        </>
      )}
      <p role="status" className={message.ok ? "muted" : "error"}>{message.message}</p>
    </div>
  );
}

const KINDS: { kind: ReminderKind; label: string; hint: string }[] = [
  { kind: "makan", label: "Makan", hint: "Sesuai jam dan jumlah makan pilihanmu" },
  { kind: "latihan", label: "Latihan", hint: "Pagi di hari latihan, sekitar pukul 06.30" },
  { kind: "badan", label: "Timbang dan tes", hint: "Timbang tiap Minggu, tes di awal siklus" },
  { kind: "rekap", label: "Yang belum dicentang", hint: "Sekitar pukul 21.30, sebelum harinya terkunci" },
];

/** Jenis pengingat yang dikirim, berlaku untuk semua perangkat. */
export function ReminderList({ kinds }: { kinds: ReminderKind[] }) {
  const t = useT();
  const { shown, toggle, error } = useChecks(kinds, toggleReminder);
  return (
    <>
      <ul className="checks">
        {KINDS.map(({ kind, label, hint }) => (
          <li key={kind}><CheckButton on={shown.includes(kind)} title={t(label)} hint={t(hint)} onClick={() => toggle(kind)} /></li>
        ))}
      </ul>
      <p role="status" className="error" hidden={!error}>{error}</p>
    </>
  );
}
