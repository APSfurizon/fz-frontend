import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import React from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t("authentication.register.title") + " - Furpanel",
  };
}

export default function Layout({ children }: Readonly<{ children?: React.ReactNode }>) {
  return (
    <div className="border-border mx-auto w-full max-w-90 rounded-md border bg-auto p-6 shadow-2xl md:max-w-180 xl:max-w-7xl">
      {children}
    </div>
  );
}
