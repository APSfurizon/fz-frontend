"use client";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/common";
import { GetBadgeStatusAction } from "@/lib/api/badge/badge";
import { runRequest } from "@/lib/api/networking";
import { EMPTY_PROFILE_PICTURE_SRC } from "@/lib/constants";
import { cn } from "@/lib/utils";
import BadgeBgDark from "@public/images/widgets/badge/placeholder/dark.svg";
import BadgeBgLight from "@public/images/widgets/badge/placeholder/light.svg";
import { useQuery } from "@tanstack/react-query";
import { IdCard } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import TiltableBadge from "./components/TiltableBadge";

export default function BadgeWidget() {
  // Translation functions
  const t = useTranslations();
  const locale = useLocale();
  const formatter = useFormatter();

  const query = useQuery({
    queryKey: ["badge-widget"],
    queryFn: ({ signal }) => runRequest({ action: new GetBadgeStatusAction(), signal }),
    staleTime: 10_000,
  });

  return (
    <div className="badge-widget" id="badge">
      <Card>
        <CardHeader>
          <CardTitle className="flex gap-2">
            <IdCard />
            {t("furpanel.badge.title")}
          </CardTitle>
          <CardDescription>Description what a badge is</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="badge-preview__container">
            <TiltableBadge>
              <div
                className={cn(
                  "badge-preview",
                  "border-border",
                  "relative",
                  "mx-auto",
                  "w-max",
                  "overflow-hidden",
                  "rounded-2xl",
                  "border"
                )}
              >
                {/* Background */}
                <picture className="badge-preview__background">
                  {/* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,
        @typescript-eslint/no-unsafe-member-access */}
                  <source srcSet={BadgeBgDark.src} media="(prefers-color-scheme: dark)" />
                  <Image
                    className="footer-logo"
                    /* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,
              @typescript-eslint/no-unsafe-member-access */
                    src={BadgeBgLight.src}
                    alt="Furizon logo"
                    width={210}
                    height={135}
                    style={{ width: "auto", height: "auto" }}
                  />
                </picture>
                {/* Picture and Selector */}
                <div className="badge_picture_container absolute top-0 mt-10 w-full">
                  <Image
                    unoptimized
                    className="border-border mx-auto rounded-xl border hover:after:content-[a]"
                    alt=""
                    src={query.data?.mainBadge?.propic?.mediaUrl ?? EMPTY_PROFILE_PICTURE_SRC}
                    width={120}
                    height={120}
                  />
                </div>
              </div>
            </TiltableBadge>
          </div>
        </CardContent>
        <CardFooter></CardFooter>
      </Card>
    </div>
  );
}
