import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import React from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t("authentication.recover.title") + " - Furpanel",
  };
}

export default function Layout({ children }: Readonly<{ children?: React.ReactNode }>) {
  return <>{children}</>;
}
