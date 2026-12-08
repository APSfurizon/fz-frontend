import { BadgeStatusApiResponse } from "@/lib/api/badge/rest";
import BadgeEditInfo from "./BadgeEditInfo";
import BadgeImageUpload from "./BadgeImageUpload";

export default function BadgeEdit({
  data,
  onEdit,
}: Readonly<{
  data?: BadgeStatusApiResponse;
  onEdit(): void;
}>) {
  return (
    <div className="badge-editor grid gap-3">
      <BadgeImageUpload data={data} onEdit={onEdit} />
      <BadgeEditInfo data={data} onEdit={onEdit} />
    </div>
  );
}
