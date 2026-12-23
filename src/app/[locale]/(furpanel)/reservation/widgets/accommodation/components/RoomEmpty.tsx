import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/common";
import { useUser } from "@/components/context/userProvider";
import { runRequest } from "@/lib/api/networking";
import { RoomCreateApiAction, RoomCreateData } from "@/lib/api/room";
import { useMutation } from "@tanstack/react-query";
import { BedDouble, Sparkle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAccommodation } from "../AccommodationWidget";
import TransferRoomModal from "./TransferRoomModal";

export default function RoomEmpty() {
  const t = useTranslations();
  const { userDisplay } = useUser();
  const { data, canTransfer, isPastEditThreshold, refreshData } = useAccommodation();

  const createRoomMutation = useMutation({
    mutationFn: () => {
      const roomData: RoomCreateData = {
        name: t("furpanel.room.default_name", {
          name: userDisplay?.display?.fursonaName ?? "",
        }).substring(0, 63),
      };
      return runRequest({
        action: new RoomCreateApiAction(),
        body: roomData,
      });
    },
    onSuccess: () => refreshData(),
  });

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BedDouble />
        </EmptyMedia>
        <EmptyTitle>{data?.canCreateRoom ? t("furpanel.room.can_create.title") : t("furpanel.room.no_room.title")}</EmptyTitle>
        <EmptyDescription>
          {data?.canCreateRoom ? t("furpanel.room.can_create.description") : t("furpanel.room.no_room.description")}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center gap-2">
        {data?.canCreateRoom && !isPastEditThreshold && (
          <Button variant="outline" disabled={createRoomMutation.isPending} onClick={() => createRoomMutation.mutate()}>
            <Sparkle />
            {t("furpanel.room.actions.create_room")}
          </Button>
        )}
        {canTransfer && !isPastEditThreshold && <TransferRoomModal />}
      </EmptyContent>
    </Empty>
  );
}
