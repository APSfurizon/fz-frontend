"use client";
import { Alert, AlertDescription, AlertTitle } from "@/components/common";
import ErrorMessage from "@/components/errorMessage";
import { ApiErrorResponse } from "@/lib/api/networking";
import { AlertCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export default function ErrorAlert({ error }: Readonly<{ error: Error | null }>) {
  const t = useTranslations();
  return (
    error && (
      <Alert variant="destructive" className="mt-3">
        <AlertCircleIcon />
        <AlertTitle>{t("common.error")}</AlertTitle>
        <AlertDescription>
          <ErrorMessage error={error as ApiErrorResponse} />
        </AlertDescription>
      </Alert>
    )
  );
}
