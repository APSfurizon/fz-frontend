"use client";
import { Alert, AlertDescription, AlertTitle } from "@/components/common";
import { cn } from "cn";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

export default function SuccessAlert({
  title,
  description,
  className,
  ...props
}: Readonly<{ title?: string; description?: string; props?: React.ComponentProps<typeof Alert>; className?: string }>) {
  const t = useTranslations();
  return (
    <Alert {...props} className={cn("text-green-700 dark:text-green-200", className)}>
      <CheckCircle2 />
      <AlertTitle>{title ?? t("common.success")}</AlertTitle>
      {description && <AlertDescription>{description}</AlertDescription>}
    </Alert>
  );
}
