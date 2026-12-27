import { CountrySearchResult } from "@/lib/api/geo";
import { FormApiAction } from "../../components/dataForm";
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
export class RegisterFormAction extends FormApiAction<RegisterData, RegisterResponse, ApiErrorResponse> {
  method = RequestType.POST;
  authenticated = false;
  urlAction = "authentication/register";
}

export class RegisterAction extends ApiAction<RegisterResponse, ApiErrorResponse> {
  method = RequestType.POST;
  authenticated = false;
  urlAction = "authentication/register";
}

/**
 * Checks the provided date is:
 * - Before today
 * - Not 120 years away
 * - At least 17 years old, as a minor can still order IF they turn 18 before attending
 * @param date the date string
 */
export function checkBirthday(date: Date) {
  const today = new Date();

  const minDate = new Date(today);
  minDate.setUTCFullYear(today.getUTCFullYear() - 120);

  const maxDate = new Date(today);
  maxDate.setUTCFullYear(today.getUTCFullYear() - 17);

  return date >= minDate && date <= maxDate;
}

/**
 * Checks the provided date is
 * - At least after a year ago
 *
 * @param date the date string
 */
export function checkIdExpiry(date: Date) {
  const today = new Date();

  const minDate = new Date(today);
  minDate.setUTCFullYear(today.getUTCFullYear() - 1);

  return date >= minDate;
}
