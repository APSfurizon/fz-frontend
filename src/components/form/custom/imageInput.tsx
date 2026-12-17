import { Button } from "@/components/common";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/dialogs";
import { InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { UPLOAD_SELECTOR_MIN_SIZE } from "@/lib/constants";
import { cn } from "cn";
import "cropperjs/dist/cropper.css";
import { FolderOpen, Scissors } from "lucide-react";
import { useTranslations } from "next-intl";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import Cropper, { ReactCropperElement } from "react-cropper";
import { InputGroup } from "../base";

type CropConfig =
  | {
      requireCrop: true;
      maxCropWidth: number;
      maxCropHeight: number;
      aspectRatio: number;
    }
  | {
      requireCrop?: false;
      maxCropWidth?: never;
      maxCropHeight?: never;
      aspectRatio?: never;
    };

export type ImageInputProps = Omit<React.ComponentProps<"input">, "type" | "value"> & {
  value?: File | null;
  onValueChange?(newValue: File): void;
} & CropConfig;

export const VALID_FILE_TYPES = ["image/gif", "image/jpeg", "image/png", "image/bmp", "image/webp", "image/tiff"];

export function ImageInput({
  className,
  requireCrop = false,
  aspectRatio = 1,
  maxCropWidth,
  maxCropHeight,
  value: propValue,
  onValueChange,
  ...props
}: Readonly<ImageInputProps>) {
  const t = useTranslations();
  const inputRef = useRef<HTMLInputElement>(null);
  /** The file selected by the picker */
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  /** The file to be used, which could also be the same of the picker */
  const [, setInternalValue] = useState<File | null>(null);

  const cropperRef = useRef<ReactCropperElement>(null);

  const [cropDialogOpen, setCropDialogOpen] = useState(false);

  const onFileSelect = (e: ChangeEvent<HTMLInputElement, HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0] ?? null;
    setSelectedFile(file);
    updatePreviewUrl(file);
    setInternalValue(null);
    if (!file) return;

    if (requireCrop) {
      setCropDialogOpen(true);
    } else {
      confirmValue(file);
    }
  };

  const onConfirmCrop = () => {
    if (!selectedFile) return Promise.reject(new Error("No file"));
    cropperRef.current?.cropper.crop();
    return new Promise<Blob>((resolve, reject) => {
      cropperRef.current?.cropper
        .getCroppedCanvas({
          maxWidth: maxCropWidth,
          maxHeight: maxCropHeight,
          imageSmoothingEnabled: true,
          imageSmoothingQuality: "high",
          fillColor: "#000",
        })
        .toBlob((b) => (b ? resolve(b) : reject(new Error("unknown"))), "image/png", 1);
    })
      .then((b: Blob) => {
        const toConfirm = new File([b], selectedFile.name, {
          type: selectedFile?.type ?? b.type,
          lastModified: Date.now(),
        });
        confirmValue(toConfirm);
      })
      .catch((e) => console.error(e))
      .finally(() => setCropDialogOpen(false));
  };

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  /** Updates the cropper's image dataUrl */
  useEffect(() => {}, [selectedFile]);

  const updatePreviewUrl = (file: File | null) => {
    if (file == null) {
      setPreviewUrl(null);
      return;
    }

    const onLoaded = () => {
      if (reader.result && typeof reader.result == "string") {
        setPreviewUrl(reader.result);
      }
      reader.removeEventListener("load", onLoaded);
      reader.removeEventListener("error", onLoaded);
    };

    const reader = new FileReader();
    reader.addEventListener("load", onLoaded);
    reader.addEventListener("error", onLoaded);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    setInternalValue(propValue ?? null);
    if (!selectedFile && propValue) {
      updatePreviewUrl(propValue);
    }
    setSelectedFile(propValue ?? null);
  }, [propValue]);

  const confirmValue = (image: File) => {
    setInternalValue(image);
    onValueChange?.(image);
  };

  return (
    <>
      <InputGroup className={cn(className)}>
        {/* The actual file picker */}
        <InputGroupInput
          ref={inputRef}
          {...props}
          className="hidden"
          type="file"
          onChange={onFileSelect}
          accept={VALID_FILE_TYPES.join(",")}
        />
        <InputGroupInput type="text" disabled value={selectedFile?.name ?? ""} placeholder={props.placeholder} />
        <InputGroupAddon>
          <InputGroupButton
            type="button"
            className="text-xs"
            disabled={props.disabled || props.readOnly}
            variant="secondary"
            title={t("components.image_input.form.browse")}
            onClick={() => inputRef.current?.click()}
          >
            <FolderOpen />
            {t("components.image_input.form.browse")}
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="button"
            title={t("components.image_input.form.crop")}
            disabled={props.disabled || props.readOnly || !selectedFile}
            onClick={() => setCropDialogOpen(true)}
          >
            <Scissors />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <Dialog open={cropDialogOpen} onOpenChange={setCropDialogOpen}>
        <DialogContent className="w-[90vw] max-w-4xl!">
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
              minCropBoxWidth={UPLOAD_SELECTOR_MIN_SIZE}
              minCropBoxHeight={UPLOAD_SELECTOR_MIN_SIZE}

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
