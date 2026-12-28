import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/common";
import { getUsernameFallback } from "@/components/common/header/userDropdown";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RoomGuestHeader } from "@/lib/api/room";
import { Crown, Hourglass } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAccommodation } from "../../AccommodationWidget";
import DeleteRoom from "./DeleteRoom";
import EditRoomName from "./EditRoomName";
import InviteRoommate from "./InviteRoommate";

export function Roommate({ data, isOwner = false }: Readonly<{ data: RoomGuestHeader; isOwner?: boolean }>) {
  const t = useTranslations();
  return (
    <Item variant="outline" className="relative">
      {isOwner && (
        <Badge className="absolute -top-2 -right-2" title={t("furpanel.room.status_owner")}>
          <Crown />
        </Badge>
      )}
      {!data.roomGuest.confirmed && (
        <Badge className="absolute -top-2 -right-2" title={t("furpanel.room.status_invited")} variant="outline">
          <Hourglass />
        </Badge>
      )}
      <ItemMedia>
        <Avatar size="lg">
          <AvatarImage src={data.user.propic?.mediaUrl} />
          <AvatarFallback>{getUsernameFallback(data.user.fursonaName ?? "?")}</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-heading">{data.user.fursonaName}</ItemTitle>
        <ItemDescription></ItemDescription>
      </ItemContent>
    </Item>
  );
}

export default function RoomView() {
  const t = useTranslations();
  const { data, hasRoom } = useAccommodation();

  const canInvite = hasRoom && data!.currentRoomInfo.canInvite;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex">
          <EditRoomName className="mr-1 grow" />
          <DeleteRoom />
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 @lg/widget:grid-cols-2 @2xl/widget:grid-cols-3 @4xl/widget:grid-cols-4">
        {data?.currentRoomInfo.guests.map((guest, index) => (
          <Roommate key={index} data={guest} isOwner={guest.user.userId === data.currentRoomInfo.roomOwner.userId} />
        ))}
        {canInvite && <InviteRoommate />}
      </CardContent>
    </Card>
  );
}
