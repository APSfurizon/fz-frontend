import { Button } from "@/components/common";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dialogs";
import ErrorAlert from "@/components/errors/ErrorAlert";
import { FursuitEventData } from "@/lib/api/badge";
import { MultipleBringFursuitToEventApiAction } from "@/lib/api/badge/fursuits";
import { runRequest } from "@/lib/api/networking";
import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { CheckCircle2, SquareDashedPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { MouseEvent, useState } from "react";
import FursuitCard from "./FursuitCard";

export default function FursuitSelectionDialog({
  disabled = false,
  fursuits = [],
  maxSelectable = 0,
  onEdit,
}: Readonly<{ disabled?: boolean; fursuits?: FursuitEventData[]; maxSelectable?: number; onEdit(): void }>) {
  const t = useTranslations();

  const [dialogOpen, setDialogOpen] = useState(false);

  const updateFursuitSelectionMutation = useMutation({
    mutationFn: (data: Record<number, boolean>) =>
      runRequest({
        action: new MultipleBringFursuitToEventApiAction(),
        body: {
          fursuitBroughtToEventMap: data,
        },
      }),
    onSuccess: () => {
      onEdit();
      setDialogOpen(false);
    },
  });

  // Selection logic
  const [selectedFursuits, setSelectedFursuits] = useState<Set<number>>(new Set<number>());

  const maxReached = selectedFursuits.size >= maxSelectable;

  const onSelectionClick = (e: MouseEvent<HTMLDivElement>, id: number) => {
    setSelectedFursuits((prev) => {
      const newSet = new Set<number>(prev);
      const max = maxSelectable;
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        if (max == 1) {
          newSet.clear();
          newSet.add(id);
        } else if (newSet.size < max) {
          newSet.add(id);
        }
      }
      return newSet;
    });
  };

  const onConfirm = () => {
    const newData: Record<number, boolean> = Object.fromEntries(
      fursuits.map((f) => [f.fursuit.id, selectedFursuits.has(f.fursuit.id)]) || []
    );

    updateFursuitSelectionMutation.mutate(newData);
  };

  // Dialog state lifecycle
  const onOpenChange = (open: boolean) => {
    if (updateFursuitSelectionMutation.isPending) {
      return;
    }
    if (open) {
      setSelectedFursuits(new Set<number>(fursuits.filter((f) => f.bringingToEvent).map((f) => f.fursuit.id)));
    }
    setDialogOpen(open);
  };

  const onOpenChangeComplete = (open: boolean) => {
    if (!open) {
      setSelectedFursuits(new Set<number>());
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} open={dialogOpen} modal>
      <DialogTrigger render={<Button disabled={disabled} />}>
        <SquareDashedPlus />
        {t("furpanel.fursuit.select_fursuits.title")}
      </DialogTrigger>
      <DialogContent className="@container/fursuit-selection sm:max-w-[min(1280px,80svw)]">
        <DialogHeader>
          <DialogTitle>{t("furpanel.fursuit.select_fursuits.title")}</DialogTitle>
          <DialogDescription>{t("furpanel.fursuit.select_fursuits.description", { max: maxSelectable })}</DialogDescription>
        </DialogHeader>
        <ErrorAlert error={updateFursuitSelectionMutation.error} />
        <div
          className={cn(
            "flex",
            "max-h-[50vh]",
            "flex-col",
            "items-center",
            "gap-4",
            "overflow-y-auto",
            "sm:flex-row",
            "sm:flex-wrap",
            "p-2"
          )}
        >
          {fursuits.map((fursuitData, index) => {
            const selected = selectedFursuits.has(fursuitData.fursuit.id);
            return (
              <div
                className={cn(
                  "relative",
                  "max-w-fit",
                  "cursor-pointer",
                  "border-3",
                  "transition-[border-color,scale]",
                  "hover:not-[.fursuit-selected]:border-dashed",
                  "hover:scale-105",
                  "active:scale-98",
                  "rounded-2xl",
                  selected && "fursuit-selected border-green-200 dark:border-green-950",
                  !selected && maxReached && "hover:cursor-not-allowed"
                )}
                key={index}
                onClick={(e) => onSelectionClick(e, fursuitData.fursuit.id)}
              >
                <CheckCircle2
                  className={cn(
                    "absolute",
                    "z-10",
                    "top-4",
                    "right-4",
                    "text-white",
                    "drop-shadow-black",
                    "drop-shadow-sm",
                    "transition-opacity",
                    "opacity-0",
                    selected && "opacity-100"
                  )}
                />
                <FursuitCard fursuit={fursuitData.fursuit} />
              </div>
            );
          })}
        </div>

        <DialogFooter className="sm:items-center">
          <p className="text-sm">
            {selectedFursuits.size} / {maxSelectable}
          </p>
          <div className="hidden grow sm:block"></div>
          <DialogClose render={<Button variant="outline">{t("common.cancel")}</Button>} />
          <Button disabled={updateFursuitSelectionMutation.isPending} onClick={onConfirm}>
            {t("common.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
