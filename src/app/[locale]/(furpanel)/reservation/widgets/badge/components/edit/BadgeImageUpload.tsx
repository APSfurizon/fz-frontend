import { Alert, AlertDescription, AlertTitle, Button } from "@/components/common";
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
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/dialogs";
import ErrorMessage from "@/components/errorMessage";
import { useAppForm } from "@/components/form";
import { FieldGroup } from "@/components/ui/field";
import { BadgeStatusApiResponse, DeleteBadgeAction, UploadBadgeAction } from "@/lib/api/badge";
import { ApiErrorResponse, runRequest } from "@/lib/api/networking";
import { EMPTY_PROFILE_PICTURE_SRC, FULL_UPLOAD_MAX_HEIGHT, FULL_UPLOAD_MAX_WIDTH } from "@/lib/constants";
import { useSelector } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircleIcon, Info, Save, Trash } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

export default function BadgeImageUpload({ data, onEdit }: Readonly<{ data?: BadgeStatusApiResponse; onEdit(): void }>) {
  const t = useTranslations();
  const uploadBadgeImageMutation = useMutation({
    mutationFn: (formData: FormData) =>
      runRequest({
        action: new UploadBadgeAction(),
        body: formData,
      }),
    onSuccess: () => {
      onEdit();
      uploadBadgeImageForm.reset();
    },
  });

  const uploadBadgeImageForm = useAppForm({
    defaultValues: {
      image: null as unknown as Blob,
    },
    onSubmit: ({ value }) => {
      const toSend = new FormData();
      toSend.append("image", value.image);
      uploadBadgeImageMutation.mutate(toSend);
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

  // Image preview
  const fileBlob = useSelector(uploadBadgeImageForm.store, (s) => s.values.image);
  const [blobSrc, setBlobSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!fileBlob) {
      setBlobSrc(null);
      return;
    }

    const objectUrl = URL.createObjectURL(fileBlob);
    setBlobSrc(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [fileBlob]);

  // Can save logic
  const isDirty = useSelector(uploadBadgeImageForm.store, (s) => s.isDirty);

  const canUpload = useMemo(() => !uploadBadgeImageMutation.isPending && isDirty, [isDirty, uploadBadgeImageMutation.isPending]);

  return (
    <div className="badge-editor__image">
      <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.badge.picture.title")}</h2>
      <div className="border-border relative rounded-2xl border bg-black">
        <Popover>
          <PopoverTrigger
            className={cn("dark absolute right-0 rounded-2xl", !isDirty && "hidden")}
            render={<Button variant="ghost" />}
          >
            <Info className="text-white" />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-fit">
            <PopoverHeader>
              <PopoverTitle>{t("furpanel.badge.picture.preview.title")}</PopoverTitle>
              <PopoverDescription>{t("furpanel.badge.picture.preview.description")}</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
        <div className="mx-auto w-max">
          <Image
            width={250}
            height={250}
            alt=""
            src={blobSrc ?? data?.mainBadge?.propic?.mediaUrl ?? EMPTY_PROFILE_PICTURE_SRC}
          />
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
        <form
          id="badge-upload-form"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            uploadBadgeImageForm.handleSubmit();
          }}
        >
          <FieldGroup className="mb-3">
            <uploadBadgeImageForm.AppField
              name="image"
              key="image"
              children={(field) => (
                <field.ImageInputField
                  required
                  requireCrop
                  aspectRatio={FULL_UPLOAD_MAX_WIDTH / FULL_UPLOAD_MAX_HEIGHT}
                  maxCropWidth={FULL_UPLOAD_MAX_WIDTH}
                  maxCropHeight={FULL_UPLOAD_MAX_HEIGHT}
                />
              )}
            />
          </FieldGroup>
          <uploadBadgeImageForm.AppForm>
            <div className="float-end">
              <uploadBadgeImageForm.Button
                className="mr-1"
                type="submit"
                form="badge-upload-form"
                disabled={!canUpload}
                title={t("common.CRUD.save")}
              >
                <Save />
                {t("common.CRUD.save")}
                {canUpload ? "*" : ""}
              </uploadBadgeImageForm.Button>
              <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogTrigger
                  render={
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={!data?.mainBadge?.propic || deleteBadgeImageMutation.isPending}
                    />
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
            </div>
          </uploadBadgeImageForm.AppForm>
        </form>
      </div>
    </div>
  );
}
