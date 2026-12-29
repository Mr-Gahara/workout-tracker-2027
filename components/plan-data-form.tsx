"use client";

import { useState } from "react";
import { savePlanData } from "@/app/actions";
import { useT } from "@/components/lang";
import { SaveForm } from "@/components/save-form";

export function PlanDataForm() {
  const t = useT();
  const [text, setText] = useState("");
  return (
    <SaveForm action={savePlanData} button={t("Simpan data plan")}>
      <label className="field">
        {t("Pilih file data-untuk-web.txt")}
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={async (event) => setText((await event.target.files?.[0]?.text()) ?? "")}
        />
      </label>
      <label className="field">
        {t("Atau tempel isinya di sini")}
        <textarea name="text" rows={5} required value={text} onChange={(event) => setText(event.target.value)} />
      </label>
    </SaveForm>
  );
}
