"use client";
import { Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "../common";

export default function BackButton() {
  const router = useRouter();
  const t = useTranslations();
  return (
    <Button onClick={router.back}>
      <Undo2 />
      {t("common.back")}
    </Button>
  );
}
