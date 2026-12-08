import { Button } from "@/components/common";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/dialogs";
import { InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { cn } from "cn";
import "cropperjs/dist/cropper.css";
import { reject } from "lodash";
import { FolderOpen, Scissors } from "lucide-react";
import { useTranslations } from "next-intl";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import Cropper, { ReactCropperElement } from "react-cropper";
import { InputGroup } from "../base";

export type ImageInputProps = Omit<React.ComponentProps<"input">, "type"> & {
  requireCrop?: boolean;
  aspectRatio?: number;
  onValueChange?(newValue: Blob): void;
};

export const VALID_FILE_TYPES = ["image/gif", "image/jpeg", "image/png", "image/bmp", "image/webp", "image/tiff"];

export function ImageInput({ className, aspectRatio, requireCrop = false, ...props }: Readonly<ImageInputProps>) {
  const t = useTranslations();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [value, setValue] = useState<Blob | null>(null);

  const cropperRef = useRef<ReactCropperElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const cleanupPreviewUrl = () => {
    if (!previewUrl) return;
    URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
  };

  const onFileSelect = (e: ChangeEvent<HTMLInputElement, HTMLInputElement>) => {
    cleanupPreviewUrl();
    const file = e.currentTarget.files?.[0] ?? null;
    setFile(file);
    setValue(null);
    if (!file) return;

    if (requireCrop) {
      setCropDialogOpen(true);
    } else {
      confirmValue(file);
    }
  };

  const confirmValue = (image: Blob) => {
    setValue(image);
    props.onValueChange?.(image);
  };

  const onConfirmCrop = () => {
    cropperRef.current?.cropper.crop();
    return new Promise<Blob>((resolve) => {
      cropperRef.current?.cropper
        .getCroppedCanvas()
        .toBlob((b) => (b ? resolve(b) : reject(new Error("unknown"))), "image/png", 1);
    })
      .then((b: Blob) => confirmValue(b))
      .catch((e) => console.error(e))
      .finally(() => setCropDialogOpen(false));
  };

  useEffect(() => {
    if (file && cropDialogOpen && !previewUrl) {
      setPreviewUrl(URL.createObjectURL(file));
    }
    if (!cropDialogOpen && !value && requireCrop) {
      setFile(null);
    }
  }, [file, cropDialogOpen]);

  useEffect(() => {
    return () => cleanupPreviewUrl();
  }, []);

  return (
    <>
      <InputGroup className={cn("max-w-xs", className)}>
        {/* The actual file picker */}
        <InputGroupInput
          ref={inputRef}
          {...props}
          className="hidden"
          type="file"
          onChange={onFileSelect}
          accept={VALID_FILE_TYPES.join(",")}
        />
        <InputGroupInput type="text" disabled value={file?.name ?? ""} placeholder={props.placeholder} />
        <InputGroupAddon>
          <InputGroupButton
            disabled={props.disabled || props.readOnly}
            variant="default"
            title={t("components.image_input.form.browse")}
            onClick={() => inputRef.current?.click()}
          >
            <FolderOpen />
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            title={t("components.image_input.form.crop")}
            disabled={props.disabled || props.readOnly || !file}
            onClick={() => setCropDialogOpen(true)}
          >
            <Scissors />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <Dialog open={cropDialogOpen} onOpenChange={setCropDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("components.image_input.form.crop")}</DialogTitle>
          </DialogHeader>
          {previewUrl && (
            <Cropper
              ref={cropperRef}
              src={previewUrl}
              initialAspectRatio={1}
              guides={false}
              viewMode={1}
              aspectRatio={aspectRatio}
              minCropBoxWidth={100}
              minCropBoxHeight={100}
              zoomable={false}
            />
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>{t("common.cancel")}</DialogClose>
            {/* eslint-disable-next-line @typescript-eslint/no-misused-promises */}
            <Button onClick={onConfirmCrop}>{t("common.confirm")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
