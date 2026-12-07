"use client";
import { useState } from "react";
import { Sheet, useToast } from "./ui";
import { api } from "@/lib/api";

export default function ReportSheet({ targetId, kind = "recipe", onClose }: { targetId: string; kind?: string; onClose: () => void }) {
  const toast = useToast();
  const [text, setText] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    await api("/reports", { method: "POST", body: { kind, targetId, text } });
    toast("Thanks. Our content team will review it.");
    onClose();
  }
  return (
    <Sheet title="Report a problem" onClose={onClose}>
      <form className="stack" onSubmit={send}>
        <label className="field"><span>What looks wrong?</span><textarea className="input" required minLength={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. quantity of dal seems too high, missing step, allergen not listed" /></label>
        <button className="btn" disabled={text.trim().length < 3}>Send report</button>
      </form>
    </Sheet>
  );
}

