import { Logo } from "@/components/branding";
import { Alert, AlertTitle } from "@/components/common";
import BackButton from "@/components/not-found/BackButton";
import { QuestionMark } from "lucide-react";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t("not_found.title") + " - Furpanel",
  };
}

export default async function NotFound() {
  const t = await getTranslations();

  return (
    <div className={"dark bg-background absolute top-[50%] left-[50%] translate-[-50%] rounded-4xl p-5"}>
      <Logo width={256} height={60} className="mb-3" />
      <Alert>
        <QuestionMark />
        <AlertTitle>{t("not_found.description")}</AlertTitle>
        <BackButton />
      </Alert>
    </div>
  );
}
