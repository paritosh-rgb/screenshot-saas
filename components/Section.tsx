import { ReactNode } from "react";
export default function Section({ title, children }: { title: string, children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white/5 border border-white/10 p-5">
      <h3 className="text-sm uppercase tracking-wider text-white/60 mb-3">{title}</h3>
      {children}
    </section>
  );
}
