"use client";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/common";
import { GetBadgeStatusAction } from "@/lib/api/badge/badge";
import { runRequest } from "@/lib/api/networking";

import { useQuery } from "@tanstack/react-query";
import { IdCard } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import BadgePreview from "./components/BadgePreview";

export default function BadgeWidget() {
  // Translation functions
  const t = useTranslations();
  const locale = useLocale();
  const formatter = useFormatter();

  const query = useQuery({
    queryKey: ["badge-widget"],
    queryFn: ({ signal }) => runRequest({ action: new GetBadgeStatusAction(), signal }),
    staleTime: 10_000,
  });

  return (
    <div className="badge-widget" id="badge">
      <Card>
        <CardHeader>
          <CardTitle className="flex gap-2">
            <IdCard />
            {t("furpanel.badge.title")}
          </CardTitle>
          <CardDescription>Description what a badge is</CardDescription>
        </CardHeader>
        <CardContent>
          <BadgePreview data={query.data} />
        </CardContent>
        <CardFooter></CardFooter>
      </Card>
    </div>
  );
}
