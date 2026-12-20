import { MediaData } from "../media";
import { ApiResponse } from "../networking";
import { SponsorType, UserData } from "../user/main";

export interface BadgeStatusApiResponse extends ApiResponse {
  badgeEditingDeadline: string;
  mainBadge?: UserData;
  allowedModifications: boolean;
  fursuits: FursuitListResponse;
}

export interface FursuitDetails {
  id: number;
  name: string;
  species: string;
  propic?: MediaData;
  sponsorship: SponsorType;
}
export interface FursuitEventData {
  bringingToEvent: boolean;
  ownerId: number;
  showInFursuitCount: boolean;
  showOwner: boolean;
  fursuit: FursuitDetails;
}
export interface FursuitListResponse {
  fursuits: FursuitEventData[];
  bringingToEvent: number;
  maxFursuitsBroughtToEvent: number;
  maxExtraFursuitBadges: number;
  canBringFursuitsToEvent: boolean;
  allowEditBringFursuitToEvent: boolean;
}

export interface ChangeBadgeInfoApiData {
  userId?: number;
  fursonaName: string;
  locale: string;
}
