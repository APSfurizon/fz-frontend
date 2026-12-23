import { Button } from "@/components/common";
import { Dialog, DialogTrigger } from "@/components/dialogs";
import { UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

export default function InviteRoommate() {
  const t = useTranslations();
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <UserPlus />
        {t("furpanel.room.actions.invite")}
      </DialogTrigger>
    </Dialog>
  );
}
