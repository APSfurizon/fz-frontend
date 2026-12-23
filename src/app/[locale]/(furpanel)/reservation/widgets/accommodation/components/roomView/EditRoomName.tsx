import { Button } from "@/components/common";
import ErrorMessage from "@/components/errorMessage";
import { useAppForm } from "@/components/form";
import { ApiErrorResponse, runRequest } from "@/lib/api/networking";
import { RoomRenameAction, RoomRenameData } from "@/lib/api/room";
import { useSelector } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { Edit, Save, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { MouseEvent, useState } from "react";
import z from "zod";
import { useAccommodation } from "../../AccommodationWidget";
import DeleteRoom from "./DeleteRoom";

export default function EditRoomName() {
  const t = useTranslations();
  const { data, refreshData, isPastEditThreshold } = useAccommodation();
  const [isEditing, setEditing] = useState(false);

  const editRoomNameMutation = useMutation({
    mutationFn: (data: RoomRenameData) =>
      runRequest({
        action: new RoomRenameAction(),
        body: data,
      }),
    onSuccess: () => {
      resetForm();
      refreshData();
    },
  });

  const editRoomNameForm = useAppForm({
    defaultValues: {
      roomName: data!.currentRoomInfo.roomName ?? "",
      roomId: data!.currentRoomInfo.roomId,
    },
    validators: {
      onChange: z.object({
        roomName: z
          .string()
          .nonempty({ error: t("components.input.field_required") })
          .regex(/^[\p{L}\p{N}\p{M}_\-/!"'()[\].,&\\? ]{4,63}$/u, { error: t("furpanel.room.input.rename_new_name.regex_fail") }),
        roomId: z.int({ error: "RoomId is not an integer" }),
      }),
    },
    onSubmit: ({ value }) => {
      const toSend: RoomRenameData = {
        name: value.roomName,
        roomId: value.roomId,
      };

      editRoomNameMutation.mutate(toSend);
    },
  });

  const isDirty = useSelector(editRoomNameForm.store, (s) => s.isDirty);

  const enableEdit = () => {
    if (!isPastEditThreshold) {
      setEditing(true);
    }
  };

  const resetForm = (e?: MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    setEditing(false);
    editRoomNameForm.reset();
    editRoomNameMutation.reset();
  };

  return (
    <>
      {editRoomNameMutation.error && <ErrorMessage error={editRoomNameMutation.error as ApiErrorResponse} />}
      <form
        id="edit-room-name"
        className="flex gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          editRoomNameForm.handleSubmit();
        }}
        onClick={() => enableEdit()}
      >
        <editRoomNameForm.AppField
          name="roomName"
          key="roomName"
          children={(field) => (
            <field.TextField
              className={cn(!isEditing && "font-heading border-none font-semibold shadow-none")}
              readOnly={!isEditing}
              placeholder={t("furpanel.room.input.rename_new_name.placeholder")}
            />
          )}
        />
        <Button
          type="button"
          className={cn(!isEditing && "hidden", "ml-2")}
          variant="secondary"
          title={t("common.cancel")}
          onClick={resetForm}
        >
          <X />
        </Button>
        <editRoomNameForm.Button
          type="submit"
          form="edit-room-name"
          disabled={editRoomNameMutation.isPending || isPastEditThreshold}
          className={cn(!isEditing && "hidden")}
          title={t("common.CRUD.save")}
        >
          <Save />
          {t("common.CRUD.save")}
          {isDirty && "*"}
        </editRoomNameForm.Button>
        <Button type="button" variant="secondary" className={cn(isEditing && "hidden")} title={t("furpanel.room.actions.rename")}>
          <Edit />
        </Button>
        <DeleteRoom />
      </form>
    </>
  );
}
