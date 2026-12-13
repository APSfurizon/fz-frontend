"use client";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/common";
import { GetBadgeStatusAction } from "@/lib/api/badge";
import { runRequest } from "@/lib/api/networking";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, PawPrint } from "lucide-react";
import { DynamicIcon, IconName } from "lucide-react/dynamic";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";

const allIcons: IconName[] = ["cat", "bird", "dog", "fish", "panda", "rabbit", "rat", "shrimp", "squirrel", "turtle"];

function RandomIcon() {
  // Value is defined onto useState
  // eslint-disable-next-line react-hooks/purity
  const [value] = useState(allIcons[Math.floor(Math.random() * allIcons.length)]);
  return <DynamicIcon name={value} />;
}

export default function FursuitWidget() {
  const t = useTranslations();

  const query = useQuery({
    queryKey: ["fursuit-widget"],
    queryFn: ({ signal }) => runRequest({ action: new GetBadgeStatusAction(), signal }),
    staleTime: 10_000,
  });

  const noFursuit = query.data?.fursuits.bringingToEvent == 0;

  return (
    <div className="fursuit-widget @container/fursuit" id="fursuit">
      <Card>
        <CardHeader>
          <CardTitle className="flex gap-2">
            <RandomIcon />
            {t("furpanel.fursuit.title")}
          </CardTitle>
          <CardAction>
            <Link href="/profile">
              <Button>
                <ExternalLink />
                {t("furpanel.fursuit.your_fursuits")}
              </Button>
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent>
          {noFursuit && (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PawPrint />
                </EmptyMedia>
                <EmptyTitle>{t("furpanel.fursuit.no_fursuit.title")}</EmptyTitle>
                <EmptyDescription>{t("furpanel.fursuit.no_fursuit.description")}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center gap-2">
                <Button>{t("furpanel.fursuit.select_fursuits.title")}</Button>
                <Link href="/profile">
                  <Button variant="outline">{t("furpanel.fursuit.add_fursuits.title")}</Button>
                </Link>
              </EmptyContent>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
