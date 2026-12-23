"use client";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { useMemo, useState } from "react";
import FursuitCard from "./components/FursuitCard";
import FursuitSelectionDialog from "./components/FursuitSelectionDialog";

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
  const bringingToEvent = useMemo(() => query.data?.fursuits.fursuits.filter((f) => f.bringingToEvent), [query.data]);
  const canSelect = query.data?.fursuits.allowEditBringFursuitToEvent;
  return (
    <div className="fursuit-widget @container/fursuit" id="fursuit">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex gap-2">
            <RandomIcon />
            {t("furpanel.fursuit.title")}
          </CardTitle>
          <CardDescription>{t("furpanel.fursuit.description")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-row flex-wrap justify-center gap-4 @md/fursuit:justify-evenly">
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
                <FursuitSelectionDialog
                  disabled={!canSelect}
                  fursuits={query.data?.fursuits.fursuits}
                  maxSelectable={query.data?.fursuits.maxFursuitsBroughtToEvent}
                  // eslint-disable-next-line @typescript-eslint/no-misused-promises
                  onEdit={query.refetch}
                />
                <Link href="/profile">
                  <Button variant="outline">{t("furpanel.fursuit.add_fursuits.title")}</Button>
                </Link>
              </EmptyContent>
            </Empty>
          )}
          {bringingToEvent?.map((fursuitData, index) => (
            <FursuitCard fursuit={fursuitData.fursuit} key={index} />
          ))}
        </CardContent>
        <CardFooter className="flex-col gap-2 @sm/fursuit:flex-row">
          {!noFursuit && (
            <>
              <div className="grow"></div>
              <FursuitSelectionDialog
                disabled={!canSelect}
                fursuits={query.data?.fursuits.fursuits}
                maxSelectable={query.data?.fursuits.maxFursuitsBroughtToEvent}
                // eslint-disable-next-line @typescript-eslint/no-misused-promises
                onEdit={query.refetch}
              />
              <Link href="/profile">
                <Button variant="outline">
                  <ExternalLink />
                  {t("furpanel.fursuit.your_fursuits")}
                </Button>
              </Link>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
