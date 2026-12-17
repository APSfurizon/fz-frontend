import { Card, CardDescription, CardHeader, CardTitle } from "@/components/common";
import { FursuitDetails } from "@/lib/api/badge";
import { EMPTY_PROFILE_PICTURE_SRC } from "@/lib/constants";
import { cn } from "cn";
import Image from "next/image";

export default function FursuitCard({
  fursuit,
  className,
  ...props
}: Readonly<Omit<React.ComponentProps<"div">, "className"> & { fursuit: FursuitDetails; className?: string }>) {
  return (
    <Card {...props} className={cn("max-w-fit", className)}>
      <Image
        className="pointer-events-none select-none"
        alt=""
        width={192}
        height={192}
        src={fursuit.propic?.mediaUrl ?? EMPTY_PROFILE_PICTURE_SRC}
      ></Image>
      <CardHeader>
        <CardTitle>{fursuit.name}</CardTitle>
        <CardDescription>{fursuit.species}</CardDescription>
      </CardHeader>
    </Card>
  );
}
