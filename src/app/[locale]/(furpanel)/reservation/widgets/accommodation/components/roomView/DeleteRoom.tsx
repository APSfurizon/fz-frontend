import { Button } from "@/components/common";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/dialogs";
import { runRequest } from "@/lib/api/networking";
import { RoomDeleteAction } from "@/lib/api/room";
import { useMutation } from "@tanstack/react-query";
import { Trash } from "lucide-react";
import { useTranslations } from "next-intl";
import { MouseEvent, useState } from "react";
import { useAccommodation } from "../../AccommodationWidget";

export default function DeleteRoom() {
  const t = useTranslations();
  const { data, refreshData, isPastEditThreshold } = useAccommodation();
  const [open, setOpen] = useState(false);

  const deleteRoomMutation = useMutation({
    mutationFn: () =>
      runRequest({
        action: new RoomDeleteAction(),
      }),
    onSuccess: () => {
      setOpen(false);
      refreshData();
    },
  });

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            disabled={isPastEditThreshold || deleteRoomMutation.isPending}
            title={t("common.CRUD.delete")}
            onClick={onClick}
          />
        }
        onClick={onClick}
      >
        <Trash />
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash />
          </AlertDialogMedia>
          <AlertDialogTitle>{t("furpanel.room.actions.delete")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t.rich("furpanel.room.messages.confirm_delete.description", {
              roomName: data!.currentRoomInfo.roomName,
              room: (chunks) => <b className="text-primary">{chunks}</b>,
            })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              deleteRoomMutation.mutate();
            }}
            variant="destructive"
          >
            {t("common.CRUD.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
