import { Alert, AlertDescription, AlertTitle, Button, ButtonGroup } from "@/components/common";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/dialogs";
import ErrorMessage from "@/components/errorMessage";
import { BadgeStatusApiResponse, DeleteBadgeAction, UploadBadgeAction } from "@/lib/api/badge/rest";
import { ApiErrorResponse, runRequest } from "@/lib/api/networking";
import { EMPTY_PROFILE_PICTURE_SRC } from "@/lib/constants";
import { useMutation } from "@tanstack/react-query";
import { AlertCircleIcon, Folder, Trash } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRef, useState } from "react";
import BadgeEditInfo from "./BadgeEditInfo";

export default function BadgeEdit({
  data,
  onEdit,
}: Readonly<{
  data?: BadgeStatusApiResponse;
  onEdit(): void;
}>) {
  const t = useTranslations();

  const inputRef = useRef<HTMLInputElement>(null);

  const uploadBadgeImageMutation = useMutation({
    mutationFn: (data: FormData) =>
      runRequest({
        action: new UploadBadgeAction(),
        body: data,
      }),
    onSuccess: () => {
      onEdit();
    },
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const deleteBadgeImageMutation = useMutation({
    mutationFn: () =>
      runRequest({
        action: new DeleteBadgeAction(),
      }),
    onSuccess: () => {
      onEdit();
    },
  });

  return (
    <div className="badge-editor grid gap-3">
      <div className="badge-editor__image">
        <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.badge.picture.title")}</h2>
        <div className="border-border rounded-2xl border bg-black">
          <div className="mx-auto w-max">
            <Image width={250} height={250} alt="" src={data?.mainBadge?.propic?.mediaUrl ?? EMPTY_PROFILE_PICTURE_SRC} />
          </div>
        </div>

        <div className="mt-3">
          {uploadBadgeImageMutation.error && (
            <Alert variant="destructive" className="mt-3">
              <AlertCircleIcon />
              <AlertTitle>{t("common.error")}</AlertTitle>
              <AlertDescription>
                <ErrorMessage error={uploadBadgeImageMutation.error as ApiErrorResponse} />
              </AlertDescription>
            </Alert>
          )}
          {deleteBadgeImageMutation.error && (
            <Alert variant="destructive" className="mt-3">
              <AlertCircleIcon />
              <AlertTitle>{t("common.error")}</AlertTitle>
              <AlertDescription>
                <ErrorMessage error={deleteBadgeImageMutation.error as ApiErrorResponse} />
              </AlertDescription>
            </Alert>
          )}
          <ButtonGroup className="float-end">
            <Button>
              <Folder />
              {t("common.CRUD.browse")}
            </Button>
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogTrigger
                render={
                  <Button variant="destructive" disabled={!data?.mainBadge?.propic || deleteBadgeImageMutation.isPending} />
                }
              >
                <Trash />
                {t("common.CRUD.delete")}
              </AlertDialogTrigger>
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogMedia>
                    <Trash />
                  </AlertDialogMedia>
                  <AlertDialogTitle>{t("furpanel.badge.messages.confirm_deletion.title")}</AlertDialogTitle>
                  <AlertDialogDescription>{t("furpanel.badge.messages.confirm_deletion.description")}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      deleteBadgeImageMutation.mutate();
                      setDeleteDialogOpen(false);
                    }}
                    variant="destructive"
                  >
                    {t("common.CRUD.delete")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </ButtonGroup>
        </div>
      </div>
      <BadgeEditInfo data={data} onEdit={onEdit} />
    </div>
  );
}
