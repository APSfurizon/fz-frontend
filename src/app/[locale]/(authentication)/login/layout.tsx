import { getTitleMetadata } from "@/lib/api/user/server";
import { Metadata } from "next";
import React from "react";

export async function generateMetadata(): Promise<Metadata> {
  return await getTitleMetadata((t) => t("authentication.login.title"));
}

export default function LoginLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="border-border mx-auto w-full max-w-90 rounded-md border bg-auto p-6 shadow-2xl">{children}</div>;
}
