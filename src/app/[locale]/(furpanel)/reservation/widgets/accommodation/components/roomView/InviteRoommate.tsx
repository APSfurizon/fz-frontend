import { Alert, AlertDescription, AlertTitle, Button, Item, ItemActions, ItemContent, ItemTitle } from "@/components/common";
import { getUsernameFallback } from "@/components/common/header/userDropdown";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dialogs";
import ErrorAlert from "@/components/errors/ErrorAlert";
import { useAppForm } from "@/components/form";
import { WebComboboxConfig } from "@/components/form/custom/webCombobox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FieldGroup } from "@/components/ui/field";
import { runRequest } from "@/lib/api/networking";
import { RoomInviteAction, RoomInviteApiData } from "@/lib/api/room";
import { GetUserByIdAction, UserSearchAction, UserSearchResult } from "@/lib/api/user";
import { buildSearchParams } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import z from "zod";
import { useAccommodation } from "../../AccommodationWidget";

class InviteRecipientWebCombobox extends WebComboboxConfig<UserSearchResult, string> {
  public itemToValue(option: UserSearchResult): string {
    return "" + option.id;
  }
  public searchFn(): (query: string, signal: AbortSignal, locale: string) => Promise<UserSearchResult[]> {
    return (query: string, signal: AbortSignal) =>
      runRequest({
        action: new UserSearchAction(),
        searchParams: buildSearchParams({ name: query, "filter-not-in-room": "true" }),
        signal: signal,
      }).then((results) => results.users);
  }
  public inquiringFn(): (values: string, signal: AbortSignal) => Promise<UserSearchResult[]> {
    return (values: string) =>
      runRequest({
        action: new GetUserByIdAction(),
        searchParams: buildSearchParams({ id: values }),
      }).then((result) => result.users);
  }
  public optionsRenderer(option: UserSearchResult): React.ReactNode {
    return (
      <p className="flex items-center gap-1">
        <Avatar size="sm">
          <AvatarImage src={option.propic?.mediaUrl} />
          <AvatarFallback>{getUsernameFallback(option.description ?? "")}</AvatarFallback>
        </Avatar>
        {option?.description}
      </p>
    );
  }
  public selectionsRenderer(selection: UserSearchResult): React.ReactNode {
    return (
      <p className="flex items-center gap-1">
        <Avatar size="sm" className="scale-75">
          <AvatarImage src={selection.propic?.mediaUrl} />
          <AvatarFallback>{getUsernameFallback(selection.description ?? "")}</AvatarFallback>
        </Avatar>
        {selection?.description}
      </p>
    );
  }
  override itemToLabel(): (option: UserSearchResult, locale: string) => string {
    return (option: UserSearchResult) => option.description!;
  }
}

function InviteButton(props: React.ComponentProps<typeof Item>) {
  const t = useTranslations();
  return (
    <Item
      {...props}
      variant="outline"
      className="bg-primary text-primary-foreground hover:bg-primary/80 [a]:hover:bg-primary/80"
      render={
        <Link href="#">
          <ItemContent>
            <ItemTitle>{t("furpanel.room.actions.invite.title")}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <UserPlus className="size-4" />
          </ItemActions>
        </Link>
      }
    />
  );
}

export default function InviteRoommate() {
  const t = useTranslations();
  const { data, refreshData } = useAccommodation();
  const maxInvitable = data!.currentRoomInfo.roomData.roomCapacity - data!.currentRoomInfo.guests.length;

  const inviteRoommatesMutation = useMutation({
    mutationFn: (data: RoomInviteApiData) =>
      runRequest({
        action: new RoomInviteAction(),
        body: data,
      }),
    onSuccess: () => refreshData(),
  });

  const inviteRoommatesForm = useAppForm({
    defaultValues: {
      roomId: data!.currentRoomInfo.roomId,
      userIds: "",
      force: false,
      forceExit: false,
    },
    validators: {
      onChange: z.object({
        roomId: z.number().nonoptional({ error: "Room id empty" }),
        userIds: z
          .string()
          .nonempty({ error: t("furpanel.room.actions.invite.input.user_ids.validation.empty") })
          .transform((a) => a.split(",").map((v) => Number(v)))
          .refine((a) => a.every((v) => !Number.isNaN(v)), { error: t("components.input.validation_fail") }),
        force: z.boolean(),
        forceExit: z.boolean(),
      }),
    },
    onSubmit: ({ value }) => {
      const toSend: RoomInviteApiData = {
        roomId: value.roomId,
        userIds: value.userIds.split(",").map((v) => Number(v)),
        force: value.force,
        forceExit: value.forceExit,
      };
      inviteRoommatesMutation.mutate(toSend);
    },
  });

  const onClose = (open: boolean) => {
    if (!open) {
      inviteRoommatesMutation.reset();
      inviteRoommatesForm.reset();
    }
  };

  return (
    <Dialog onOpenChangeComplete={onClose}>
      <DialogTrigger nativeButton={false} render={<InviteButton />}></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("furpanel.room.actions.invite.title")}</DialogTitle>
          <DialogDescription>{t("furpanel.room.actions.invite.description", { num: maxInvitable })}</DialogDescription>
        </DialogHeader>
        {inviteRoommatesMutation.isSuccess && (
          <Alert className="text-green-700 dark:text-green-200">
            <CheckCircle2 />
            <AlertTitle>{t("furpanel.room.messages.room_share_invite_sent.title")}</AlertTitle>
            <AlertDescription>{t("furpanel.room.messages.room_share_invite_sent.description")}</AlertDescription>
          </Alert>
        )}
        {inviteRoommatesMutation.isError && <ErrorAlert error={inviteRoommatesMutation.error} />}
        <form
          id="invite-roommates-form"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            inviteRoommatesForm.handleSubmit();
          }}
        >
          <FieldGroup>
            <inviteRoommatesForm.AppField
              name="userIds"
              key="userIds"
              children={(field) => (
                <field.WebComboboxField
                  multiple
                  max={maxInvitable}
                  label={t("furpanel.booking.input.transfer_user.label")}
                  config={new InviteRecipientWebCombobox()}
                  placeholder={t("furpanel.booking.input.transfer_user.placeholder")}
                />
              )}
            ></inviteRoommatesForm.AppField>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <DialogClose render={<Button variant="outline">{t("common.cancel")}</Button>} />
            <Button form="invite-roommates-form" type="submit">
              {t("common.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
