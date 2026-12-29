import { redirect } from "next/navigation";
import { login } from "@/app/actions";
import { PinInput } from "@/components/pin-input";
import { SaveForm } from "@/components/save-form";
import { Settings } from "@/components/settings";
import { isLoggedIn } from "@/lib/auth";
import { getT } from "@/lib/preferences";

export default async function LoginPage() {
  if (await isLoggedIn()) redirect("/");
  const t = await getT();
  return (
    <main className="page login">
      <Settings />
      <h1>Workout 2027</h1>
      <SaveForm action={login} button={t("Masuk")}>
        <label className="field">
          {t("Password (angka)")}
          <PinInput />
        </label>
      </SaveForm>
    </main>
  );
}
