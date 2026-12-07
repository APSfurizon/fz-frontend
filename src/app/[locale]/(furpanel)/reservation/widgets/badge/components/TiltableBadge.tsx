"use client";
import { cn } from "@/lib/utils";
import "@/styles/widgets/badge/components/tiltableBadge.scss";
import { MouseEvent, useState } from "react";

type Coordinates = { x: number; y: number };

export default function TiltableBadge({
  children,
  className,
  maxTilt = 25,
}: Readonly<{ children: React.ReactNode; className?: string; maxTilt?: number }>) {
  const [coordinates, setCoordinates] = useState<Coordinates>();

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const rect = element.getBoundingClientRect();

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    setCoordinates({
      x: -py * maxTilt * 2,
      y: px * maxTilt * 2,
    });
  };

  const onMouseLeave = () => {
    setCoordinates(undefined);
  };

  return (
    <div
      onPointerMove={onMouseMove}
      onPointerLeave={onMouseLeave}
      onPointerCancel={onMouseLeave}
      className={cn("tiltable-badge", className ?? "")}
    >
      <div
        className="tiltable-badge__inner"
        style={{
          transform: `perspective(400px) rotateX(${coordinates?.x ?? 0}deg) rotateY(${coordinates?.y ?? 0}deg)`,
          transition: coordinates ? "none" : "all 0.5s ease",
        }}
      >
        {children}
      </div>
    </div>
  );
}
