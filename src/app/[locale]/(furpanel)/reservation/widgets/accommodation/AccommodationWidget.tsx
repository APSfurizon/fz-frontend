"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/common";
import { runRequest } from "@/lib/api/networking";
import { RoomInfoApiAction, RoomInfoResponse } from "@/lib/api/room";
import { translate } from "@/lib/translations";
import { useQuery } from "@tanstack/react-query";
import { AlertCircleIcon, BedDouble } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { createContext, useContext, useMemo } from "react";
import RoomEmpty from "./components/RoomEmpty";
import TransferRoomModal from "./components/TransferRoomModal";
import InviteRoommate from "./components/roomView/InviteRoommate";
import RoomView from "./components/roomView/RoomView";

interface AccommodationContextData {
  data?: RoomInfoResponse;
  isLoading: boolean;
  refreshData(): void;
  isPastEditThreshold: boolean;
  hasRoom: boolean;
  canTransfer: boolean;
  hasRoomTypeName: boolean;
}

const AccommodationContext = createContext<AccommodationContextData>({} as AccommodationContextData);

export function useAccommodation() {
  const context = useContext(AccommodationContext);
  if (!context) {
    throw new Error("No accommodation context found");
  }
  return context;
}

export default function AccommodationWidget() {
  // Translation functions
  const t = useTranslations();
  const locale = useLocale();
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

  const hasRoom = !!query.data && !!query.data.currentRoomInfo;
  const canTransfer = !!query.data?.exchangeSupported && (query.data?.canCreateRoom || !!query.data?.currentRoomInfo);
  const hasRoomTypeName = hasRoom && Object.keys(query.data.currentRoomInfo.roomData.roomTypeNames).length > 0;
  const canInvite = hasRoom && query.data.currentRoomInfo.canInvite;

  return (
    <div className="accommodation-widget @container/widget" id="accommodation">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex gap-2">
            <BedDouble />
            {t("furpanel.room.title")}
          </CardTitle>
          <CardDescription>{t("furpanel.room.description")}</CardDescription>
        </CardHeader>
        <AccommodationContext.Provider
          value={{
            data: query.data,
            isLoading: query.isPending,
            // eslint-disable-next-line @typescript-eslint/no-misused-promises
            refreshData: query.refetch,
            isPastEditThreshold,
            hasRoom,
            canTransfer,
            hasRoomTypeName,
          }}
        >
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

            {!hasRoom && <RoomEmpty />}
            {hasRoom && <RoomView />}
          </CardContent>
          <CardFooter className="gap-3">
            {hasRoom && (
              <>
                {hasRoomTypeName && (
                  <Badge variant="secondary">{translate(query.data.currentRoomInfo.roomData.roomTypeNames, locale)}</Badge>
                )}
                <Badge variant="secondary">
                  {t("furpanel.room.room_number_left", {
                    size: query.data.currentRoomInfo.roomData.roomCapacity - query.data.currentRoomInfo.guests.length,
                  })}
                </Badge>
              </>
            )}
            <div className="grow"></div>
            {canInvite && <InviteRoommate />}
            {hasRoom && canTransfer && <TransferRoomModal />}
          </CardFooter>
        </AccommodationContext.Provider>
      </Card>
    </div>
  );
}
