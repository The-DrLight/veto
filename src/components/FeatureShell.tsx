import type { ReactNode } from "react";

export function FeatureShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <div className="mb-6 md:mb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <div className="gold-rule mt-3 max-w-[120px]" />
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
