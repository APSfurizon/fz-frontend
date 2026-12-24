import { Logo } from "@/components/branding";
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTrigger } from "@/components/dialogs";
import { ThemeSelector } from "@/components/theming";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserDisplayResponse } from "@/lib/api/user";
import { APP_LINKS, SHOW_APP_BANNER } from "@/lib/constants";
import { LogIn, LogOut, Menu, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { currentDeviceType, DEVICE_TYPE } from "../header/header";
import { getUsernameFallback } from "../header/userDropdown";
import DrawerLinks from "./drawerLinks";

export default function HeaderDrawer(props: Readonly<{ userData?: UserDisplayResponse | null }>) {
  const t = useTranslations("common");

  const locale = useLocale();
  const language = locale.split("-")[0];
  const deviceTypeLower = currentDeviceType.toString().toLowerCase();
  const appBadgeSrc = `/images/app-badge/${deviceTypeLower}/${deviceTypeLower}_${language}.png`;

  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger className="hamburger-menu" render={<Button variant="ghost" size="icon" title={t("menu")} />}>
        <Menu />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="flex flex-row">
          <Logo width={150} height={33} />
          <div className="flex-auto"></div>
          <DrawerClose render={<Button variant="ghost" title={t("close")} />}>
            <X />
          </DrawerClose>
        </DrawerHeader>
        <div className="font-heading mt-5 pl-4">
          <DrawerLinks userData={props.userData} />
        </div>
        <DrawerFooter className="bg-sidebar-accent pt-4">
          {/* Phone app */}
          {[DEVICE_TYPE.ANDROID, DEVICE_TYPE.APPLE].includes(currentDeviceType) && SHOW_APP_BANNER && (
            <>
              <div className="horizontal-list gap-2mm align-items-center">
                <span className="text-muted-foreground font-sans text-sm text-nowrap">{t("header.app_badge")}</span>
                <div className="spacer"></div>
                <a target="_blank" href={APP_LINKS[deviceTypeLower] ?? ""}>
                  <Image className="app-badge" src={appBadgeSrc} width={135} height={40} alt={t("header.alt_app_badge")}></Image>
                </a>
              </div>
            </>
          )}
          {/* User */}
          <div className="user-container flex flex-row items-center">
            <DrawerClose nativeButton={false} className="flex flex-row items-center gap-0.5" render={<Link href="/user" />}>
              <Avatar size="lg">
                <AvatarImage src={props.userData?.display?.propic?.mediaUrl} alt={props.userData?.display?.fursonaName} />
                <AvatarFallback>{getUsernameFallback(props.userData?.display?.fursonaName ?? "")}</AvatarFallback>
              </Avatar>
              &nbsp;
              <span className="font-heading font-bold">{props.userData?.display?.fursonaName}</span>
            </DrawerClose>
            <div className="flex-auto"></div>
            <ThemeSelector className="mr-3" />
            <DrawerClose
              nativeButton={false}
              render={
                props.userData ? (
                  <Button
                    nativeButton={false}
                    variant="destructive"
                    render={<Link href="/logout" />}
                    title={t("header.links.logout.title")}
                  />
                ) : (
                  <Button
                    nativeButton={false}
                    variant="default"
                    render={<Link href="/login" />}
                    title={t("header.links.login.title")}
                  />
                )
              }
            >
              {props.userData ? <LogOut /> : <LogIn />}
              {!props.userData ? t("header.links.login.title") : ""}
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
