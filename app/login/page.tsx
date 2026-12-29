import { redirect } from "next/navigation";
import { login } from "@/app/actions";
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
          Password
          <input type="password" name="password" autoComplete="current-password" required autoFocus />
        </label>
      </SaveForm>
    </main>
  );
}
