import { useUser } from "@/components/context/userProvider";
import Icon from "@/components/icon";
import { ThemeSelector } from "@/components/theming";
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Permissions } from "@/lib/api/permission";
import { UserDisplayResponse } from "@/lib/api/user";
import { GALLERY_ENABLED, NOSECOUNT_ENABLED, SCHEDULE_ENABLED } from "@/lib/constants";
import { BedDouble, IdCardLanyard, Ticket } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import LanguageSelector from "./languageSelector";
import UserDropDown from "./userDropdown";

export default function HeaderLinks(props: Readonly<{ userData: UserDisplayResponse | null }>) {
  const t = useTranslations("common");
  const { userDisplay } = useUser();
  const canViewAdminPages = props.userData?.permissions?.includes(Permissions.CAN_SEE_ADMIN_PAGES);

  return (
    <NavigationMenuList className="hidden w-full items-center sm:flex">
      {/* Reservation item */}
      <NavigationMenuItem>
        <NavigationMenuTrigger>{t("header.links.reservation.title")}</NavigationMenuTrigger>
        <NavigationMenuContent>
          {/* TODO: Check if no ticket <NavigationMenuLink>{t("header.links.reservation.links.manage.title")}</NavigationMenuLink> */}
          <NavigationMenuLink render={<Link href="/reservation" />}>
            <Ticket />
            {t("header.links.reservation.links.my_booking.title")}
          </NavigationMenuLink>
          <NavigationMenuLink render={<Link href="/reservation#badge" />}>
            <IdCardLanyard />
            {t("header.links.reservation.links.badge.title")}
          </NavigationMenuLink>
          <NavigationMenuLink render={<Link href="/reservation#accommodation" />}>
            <BedDouble />
            {t("header.links.reservation.links.room.title")}
          </NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
      {/* Convention item */}
      <NavigationMenuItem>
        <NavigationMenuTrigger>{t("header.links.convention.title")}</NavigationMenuTrigger>
        <NavigationMenuContent>
          {SCHEDULE_ENABLED && (
            <NavigationMenuLink render={<Link href="/schedule" />}>
              <Icon icon="CALENDAR_MONTH" />
              {t("header.links.convention.links.schedule.title")}
            </NavigationMenuLink>
          )}
          {GALLERY_ENABLED && (
            <NavigationMenuLink render={<Link href="/gallery/explore" />}>
              <Icon icon="IMAGE" />
              {t("header.links.convention.links.gallery.title")}
            </NavigationMenuLink>
          )}
          {NOSECOUNT_ENABLED && (
            <NavigationMenuLink render={<Link href="/nosecount" />}>
              <Icon icon="GROUPS" />
              {t("header.links.convention.links.nosecount.title")}
            </NavigationMenuLink>
          )}
        </NavigationMenuContent>
      </NavigationMenuItem>
      {canViewAdminPages && (
        <NavigationMenuItem>
          <NavigationMenuLink render={<Link href="/admin" />}>
            <Icon icon="SECURITY" />
            {t("header.links.admin.title")}
          </NavigationMenuLink>
        </NavigationMenuItem>
      )}
      <div className="flex-1" />
      <ThemeSelector />
      <LanguageSelector />
      {/* User dropdown */}
      {userDisplay?.display && <UserDropDown userData={userDisplay?.display} />}
      {!userDisplay && (
        <NavigationMenuItem>
          <NavigationMenuLink render={<Link href="/login" />}>
            <Icon icon="KEY" />
            {t("header.links.login.title")}
          </NavigationMenuLink>
        </NavigationMenuItem>
      )}
    </NavigationMenuList>
  );
}
