import { CountrySearchResult } from "@/lib/api/geo";
import { FormApiAction, FormDTOBuilder, getData } from "../../components/dataForm";
import { ApiAction, ApiErrorResponse, ApiResponse, RequestType } from "../networking/types";
import { UserPersonalInfo } from "../user/main";

export const extractPhonePrefix = (r?: CountrySearchResult) => {
  return r?.phonePrefix ?? "";
};

/*****************************/
/*         Entities          */
/*****************************/

export interface RegisterData {
  email?: string;
  password?: string;
  fursonaName?: string;
  personalUserInformation?: UserPersonalInfo;
}

export interface RegisterResponse extends ApiResponse {
  success: boolean;
}

export class RegisterDTOBuilder implements FormDTOBuilder<RegisterData> {
  mapToDTO = (data: FormData) => {
    const personalUserInformation: UserPersonalInfo = {
      firstName: getData(data, "firstName"),
      lastName: getData(data, "lastName"),
      sex: getData(data, "sex"),
      gender: getData(data, "gender"),
      allergies: getData(data, "allergies"),
      fiscalCode: getData(data, "fiscalCode"),
      birthCity: getData(data, "birthCity"),
      birthRegion: getData(data, "birthRegion"),
      birthCountry: getData(data, "birthCountry"),
      birthday: getData(data, "birthday"),
      citizenship: getData(data, "citizenship"),
      residenceAddress: getData(data, "residenceAddress"),
      residenceZipCode: getData(data, "residenceZipCode"),
      residenceCity: getData(data, "residenceCity"),
      residenceRegion: getData(data, "residenceRegion"),
      residenceCountry: getData(data, "residenceCountry"),
      prefixPhoneNumber: getData(data, "phonePrefix"),
      phoneNumber: getData(data, "phoneNumber"),
      telegramUsername: getData(data, "telegramUsername"),
      idType: getData(data, "idType"),
      idNumber: getData(data, "idNumber"),
      idIssuer: getData(data, "idIssuer"),
      idExpiry: getData(data, "idExpiry"),
      shirtSize: getData(data, "shirtSize"),
    };

    const toReturn: RegisterData = {
      email: getData(data, "email")?.toString(),
      password: getData(data, "password")?.toString(),
      fursonaName: getData(data, "fursonaName")?.toString(),
      personalUserInformation: personalUserInformation,
    };
    return toReturn;
  };
}

export class RegisterFormAction extends FormApiAction<RegisterData, RegisterResponse, ApiErrorResponse> {
  method = RequestType.POST;
  authenticated = false;
  dtoBuilder = new RegisterDTOBuilder();
  urlAction = "authentication/register";
}

export class RegisterAction extends ApiAction<RegisterResponse, ApiErrorResponse> {
  method = RequestType.POST;
  authenticated = false;
  urlAction = "authentication/register";
}

/**
 * Checks the current date is:
 * - Before today
 * - Not 100 years away
 * - At least 18 years old
 * @param date the date string
 */
export function checkBirthday(date: string) {
  const birthDate = new Date(`${date}T00:00:00.000Z`);
  const today = new Date();

  const minDate = new Date(today);
  minDate.setUTCFullYear(today.getUTCFullYear() - 100);

  const maxDate = new Date(today);
  maxDate.setUTCFullYear(today.getUTCFullYear() - 18);

  return birthDate >= minDate && birthDate <= maxDate;
}
