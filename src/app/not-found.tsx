import { Logo } from "@/components/branding";
import { Alert, AlertDescription, AlertTitle } from "@/components/common";
import { QuestionMark } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations();
  return (
    <div className={"dark bg-background absolute top-[50%] left-[50%] translate-[-50%] rounded-4xl p-5"}>
      <Logo width={256} height={60} className="mb-3" />
      <Alert>
        <QuestionMark />
        <AlertTitle>{t("not_found.title")}</AlertTitle>
        <AlertDescription>The requested resouce cannot be found</AlertDescription>
      </Alert>
    </div>
  );
}
