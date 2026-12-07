import { MediaData } from "../media";
import { SponsorType } from "../user/main";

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
