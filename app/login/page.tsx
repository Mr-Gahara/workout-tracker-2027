import { redirect } from "next/navigation";
import { login } from "@/app/actions";
import { SaveForm } from "@/components/save-form";
import { isLoggedIn } from "@/lib/auth";

export default async function LoginPage() {
  if (await isLoggedIn()) redirect("/");
  return (
    <main className="page login">
      <h1>Workout 2027</h1>
      <SaveForm action={login} button="Masuk">
        <label className="field">
          Password
          <input type="password" name="password" autoComplete="current-password" required autoFocus />
        </label>
      </SaveForm>
    </main>
  );
}
