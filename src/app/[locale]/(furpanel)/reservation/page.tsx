import ErrorAlert from "@/components/errors/ErrorAlert";
import { GetBadgeStatusAction } from "@/lib/api/badge/rest";
import { ApiErrorResponse } from "@/lib/api/networking";
import { runRequest } from "@/lib/api/networking/main";
import { BookingOrderApiAction, calculateReservationData } from "@/lib/api/reservation";
import { RoomInfoApiAction } from "@/lib/api/room";
import "@/styles/furpanel/booking.css";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { ERROR_COOKIE_NAME } from "./link/route";
import { AccommodationWidget, BadgeWidget, ReservationWidget } from "./widgets";
import Countdown from "./widgets/countdown/countdown";
import FursuitWidget from "./widgets/fursuit/FursuitWidget";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t("furpanel.booking.title") + " - Furpanel",
  };
}

export default async function ReservationPage() {
  const cookieStore = await cookies();
  const queryClient = new QueryClient();
  const t = await getTranslations();

  const linkError =
    cookieStore.has(ERROR_COOKIE_NAME) && cookieStore.get(ERROR_COOKIE_NAME)?.value
      ? (JSON.parse(cookieStore.get(ERROR_COOKIE_NAME)!.value) as ApiErrorResponse)
      : null;

  // Reservation data
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  const reservationData = await queryClient.query({
    queryKey: ["reservation-widget"],
    queryFn: ({ signal }) =>
      runRequest({ action: new BookingOrderApiAction(), cookieStore, signal }).then((result) => calculateReservationData(result)),
    staleTime: 10_000,
  });
  // Badge data
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  await queryClient.query({
    queryKey: ["badge-widget"],
    queryFn: ({ signal }) => runRequest({ action: new GetBadgeStatusAction(), cookieStore, signal }),
    staleTime: 10_000,
  });
  // Fursuit badge data
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  await queryClient.query({
    queryKey: ["fursuit-widget"],
    queryFn: ({ signal }) => runRequest({ action: new GetBadgeStatusAction(), cookieStore, signal }),
    staleTime: 10_000,
  });
  // Accommodation data
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  await queryClient.query({
    queryKey: ["accommodation-widget"],
    queryFn: ({ signal }) => runRequest({ action: new RoomInfoApiAction(), cookieStore, signal }),
    staleTime: 10_000,
  });

  return (
    <>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <div className="widget-container mx-auto grid w-full max-w-7xl gap-3 p-1">
          {linkError && <ErrorAlert error={linkError} />}
          <h1 className="font-heading mb-3 text-xl font-bold">{t("furpanel.booking.your_booking")}</h1>
          {reservationData.hasOrder ? <ReservationWidget /> : <Countdown />}
          <BadgeWidget />
          <FursuitWidget />
          <AccommodationWidget />
        </div>
      </HydrationBoundary>
    </>
  );
}
