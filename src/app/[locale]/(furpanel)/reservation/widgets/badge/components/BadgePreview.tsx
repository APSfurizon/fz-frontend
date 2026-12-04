"use client";
import { Skeleton } from "@/components/common";
import { BadgeStatusApiResponse } from "@/lib/api/badge/badge";
import { EMPTY_PROFILE_PICTURE_SRC } from "@/lib/constants";
import { cn, languageToCountryCode } from "@/lib/utils";
import BadgeBgDark from "@public/images/widgets/badge/placeholder/dark.svg";
import BadgeBgLight from "@public/images/widgets/badge/placeholder/light.svg";
import Image from "next/image";
import TiltableBadge from "./TiltableBadge";

export default function BadgePreview({ data }: Readonly<{ data?: BadgeStatusApiResponse }>) {
  return (
    <div className="badge-preview__container">
      <TiltableBadge>
        <div
          className={cn(
            "badge-preview",
            "drop-shadow-2xl",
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
            {/*
                    eslint-disable-next-line
                    @typescript-eslint/no-unsafe-assignment,
                    @typescript-eslint/no-unsafe-member-access
                  */}
            <source srcSet={BadgeBgDark.src} media="(prefers-color-scheme: dark)" />
            <Image
              className="badge-background"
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
          <div className="badge-preview__picture-container absolute top-0 mt-10 w-full">
            {data ? (
              <>
                <Image
                  unoptimized
                  className="border-border mx-auto rounded-xl border hover:after:content-[a]"
                  alt=""
                  src={data.mainBadge?.propic?.mediaUrl ?? EMPTY_PROFILE_PICTURE_SRC}
                  width={120}
                  height={120}
                />
              </>
            ) : (
              <>
                <Skeleton className="h-30 w-30" />
              </>
            )}
          </div>
          <div className="badge-preview__name-container absolute top-45 w-full">
            {data ? (
              <p
                className={cn(
                  "text-foreground",
                  "mx-auto",
                  "w-min",
                  "text-xl",
                  "font-black",
                  "text-shadow-lg",
                  "text-shadow-white",
                  "dark:text-shadow-black"
                )}
              >
                {data?.mainBadge?.fursonaName}
              </p>
            ) : (
              <Skeleton className="h-7 w-15" />
            )}
          </div>
          <div className="badge-preview__flag-container absolute top-71 right-5">
            {data ? (
              <span
                className={cn(
                  "fi fis rounded-sm text-xl",
                  "fi-" + languageToCountryCode(data.mainBadge?.locale ?? "un")
                )}
              />
            ) : (
              <Skeleton className="h-5.5 w-5.5" />
            )}
          </div>
        </div>
      </TiltableBadge>
    </div>
  );
}
