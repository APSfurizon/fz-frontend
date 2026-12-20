"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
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
import { runRequest } from "@/lib/api/networking";
import { RoomInfoApiAction } from "@/lib/api/room";
import { useQuery } from "@tanstack/react-query";
import { AlertCircleIcon, BedDouble, Sparkle } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo } from "react";
import TransferRoomModal from "./components/transferRoomModal";

export default function AccommodationWidget() {
  // Translation functions
  const t = useTranslations();
  const formatter = useFormatter();

  const query = useQuery({
    queryKey: ["accommodation-widget"],
    queryFn: ({ signal }) => runRequest({ action: new RoomInfoApiAction(), signal }),
    staleTime: 10_000,
  });

  const editLockDate = useMemo(() => (query.data ? new Date(query.data.editingRoomEndTime) : null), [query.data]);
  const isPastEditThreshold = useMemo(() => {
    if (!query.data) return false;
    const currentDate = new Date();
    const editEndDate = new Date(query.data.editingRoomEndTime);
    return currentDate.getTime() > editEndDate.getTime();
  }, [query.data]);

  const noRoom = !query.data?.currentRoomInfo;

  return (
    <div className="accommodation-widget @container/widget" id="accommodation">
      <Card>
        <CardHeader>
          <CardTitle className="flex gap-2">
            <BedDouble />
            {t("furpanel.room.title")}
          </CardTitle>
          <CardDescription>{t("furpanel.room.description")}</CardDescription>
        </CardHeader>
        <CardContent className="grid-r @container/content grid gap-3">
          {editLockDate && (
            <Alert className="mb-3">
              <AlertCircleIcon />
              <AlertTitle>
                {isPastEditThreshold
                  ? t("furpanel.room.messages.room_edit_deadline_end.title")
                  : t("furpanel.room.messages.room_edit_deadline.title")}
              </AlertTitle>
              <AlertDescription>
                {isPastEditThreshold
                  ? t("furpanel.room.messages.room_edit_deadline_end.description", {
                      lockDate: formatter.dateTime(editLockDate, { dateStyle: "medium" }),
                    })
                  : t("furpanel.room.messages.room_edit_deadline.description", {
                      lockDate: formatter.dateTime(editLockDate, { dateStyle: "medium" }),
                    })}
              </AlertDescription>
            </Alert>
          )}

          {noRoom && (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BedDouble />
                </EmptyMedia>
                <EmptyTitle>
                  {query.data?.canCreateRoom ? t("furpanel.room.can_create.title") : t("furpanel.room.no_room.title")}
                </EmptyTitle>
                <EmptyDescription>
                  {query.data?.canCreateRoom ? t("furpanel.room.can_create.description") : t("furpanel.room.no_room.description")}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center gap-2">
                {query.data?.canCreateRoom && (
                  <Button variant="outline">
                    <Sparkle />
                    {t("furpanel.room.actions.create_room")}
                  </Button>
                )}
                {query.data?.exchangeSupported && query.data?.canCreateRoom && <TransferRoomModal />}
              </EmptyContent>
            </Empty>
          )}
        </CardContent>
        <CardFooter></CardFooter>
      </Card>
    </div>
  );
}
