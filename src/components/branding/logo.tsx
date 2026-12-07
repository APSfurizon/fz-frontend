import { ClassValue, cn } from "cn";
import Image from "next/image";

type LogoImage = {
  url: string;
  additionalClass?: ClassValue;
};

export default function Logo({
  width,
  height,
  className,
  alt = "Logo",
}: Readonly<{ width: number; height: number; className?: ClassValue; alt?: string }>) {
  const urls: LogoImage[] = [
    {
      url: "/images/logo_light.svg",
      additionalClass: "dark:hidden",
    },
    {
      url: "/images/logo_dark.svg",
      additionalClass: "hidden dark:block",
    },
  ];
  return urls.map((entry, index) => (
    <Image
      key={index}
      className={cn(className ?? "", entry.additionalClass ?? "")}
      src={entry.url}
      alt={alt}
      width={width}
      height={height}
      loading="eager"
    />
  ));
}
