"use client";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/common";
import { GetBadgeStatusAction } from "@/lib/api/badge/rest";
import { runRequest } from "@/lib/api/networking";

import { useUser } from "@/components/context/userProvider";
import { useQuery } from "@tanstack/react-query";
import { AlertCircleIcon, IdCard } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo } from "react";
import BadgePreview from "./components/BadgePreview";
import BadgeEdit from "./components/edit/BadgeEdit";

export default function BadgeWidget() {
  // Translation functions
  const t = useTranslations();
  //const locale = useLocale();
  const formatter = useFormatter();

  const { setUpdateUser } = useUser();

  const query = useQuery({
    queryKey: ["badge-widget"],
    queryFn: ({ signal }) => runRequest({ action: new GetBadgeStatusAction(), signal }),
    staleTime: 10_000,
  });

  const isPastEndDate = useMemo(() => {
    if (!query.data) return false;
    const currentDate = new Date();
    const editEndDate = new Date(query.data.badgeEditingDeadline);
    return currentDate.getTime() > editEndDate.getTime();
  }, [query.data]);

  const editLockDate = useMemo(() => (query.data ? new Date(query.data.badgeEditingDeadline) : null), [query.data]);

  const onBadgeEdit = () => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    query.refetch();
    setUpdateUser(true);
  };

  return (
    <div className="badge-widget @container/widget" id="badge">
      <Card>
        <CardHeader>
          <CardTitle className="flex gap-2">
            <IdCard />
            {t("furpanel.badge.title")}
          </CardTitle>
          <CardDescription>{t("furpanel.badge.description")}</CardDescription>
        </CardHeader>
        <CardContent className="grid-r @container/content grid gap-3">
          <div className="grid grid-cols-1 grid-rows-2 gap-3 @2xl/content:grid-cols-2 @2xl/content:grid-rows-1">
            <div className="badge-widget__editor">
              {editLockDate && (
                <Alert className="mb-3">
                  <AlertCircleIcon />
                  <AlertTitle>
                    {isPastEndDate
                      ? t("furpanel.badge.messages.badge_edit_deadline_end.title")
                      : t("furpanel.badge.messages.badge_edit_deadline.title")}
                  </AlertTitle>
                  <AlertDescription>
                    {isPastEndDate
                      ? t("furpanel.badge.messages.badge_edit_deadline_end.description", {
                          lockDate: formatter.dateTime(editLockDate),
                        })
                      : t("furpanel.badge.messages.badge_edit_deadline.description", {
                          lockDate: formatter.dateTime(editLockDate),
                        })}
                  </AlertDescription>
                </Alert>
              )}
              {/* eslint-disable-next-line @typescript-eslint/no-misused-promises */}
              <BadgeEdit data={query.data} onEdit={onBadgeEdit} />
            </div>
            <BadgePreview data={query.data} />
          </div>
        </CardContent>
        <CardFooter></CardFooter>
      </Card>
    </div>
  );
}
