import { Button } from "@/components/common";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/dialogs";
import ErrorAlert from "@/components/errors/ErrorAlert";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { runRequest } from "@/lib/api/networking";
import { RoomSetShowInNosecountApiAction } from "@/lib/api/room";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useAccommodation } from "../AccommodationWidget";

export default function RoomVisibility() {
  const t = useTranslations();
  const { data, refreshData } = useAccommodation();
  const [inputValue, setInputValue] = useState<boolean | null>(data?.currentRoomInfo.showInNosecount ?? null);

  useEffect(() => {
    setInputValue(null);
  }, [data]);

  const roomVisibilityMutation = useMutation({
    mutationFn: (data: boolean) =>
      runRequest({
        action: new RoomSetShowInNosecountApiAction(),
        body: {
          showInNosecount: data,
        },
      }),
    onSuccess: () => {
      refreshData();
    },
  });

  const onCheckChange = (checked: boolean) => {
    setInputValue(checked);
    roomVisibilityMutation.mutate(checked);
  };

  const onOpenChange = (open: boolean) => {
    if (!open) {
      roomVisibilityMutation.reset();
    }
  };

  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger render={<Button type="button" variant="secondary" />}>
        {data?.currentRoomInfo.showInNosecount ? <Eye /> : <EyeOff />}
        {data?.currentRoomInfo.showInNosecount
          ? t("furpanel.room.actions.show_in_nosecount.shown")
          : t("furpanel.room.actions.show_in_nosecount.hidden")}
      </PopoverTrigger>
      <PopoverContent initialFocus={false} align="end">
        {roomVisibilityMutation.isError && <ErrorAlert error={roomVisibilityMutation.error} />}
        <div className="flex flex-row items-center">
          <Switch
            aria-invalid={roomVisibilityMutation.isError}
            id="show-in-nosecount"
            checked={inputValue ?? data?.currentRoomInfo.showInNosecount}
            onCheckedChange={onCheckChange}
          />
          <Label htmlFor="show-in-nosecount">{t("furpanel.room.actions.show_in_nosecount.title")}</Label>
        </div>
      </PopoverContent>
    </Popover>
  );
}
