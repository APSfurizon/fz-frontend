"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  ButtonGroup,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Skeleton,
} from "@/components/common";
import { runRequest } from "@/lib/api/networking";
import {
  Board,
  BookingOrderApiAction,
  calculateReservationData,
  mapOrderStatusToBadgeVariant,
  OrderEditLinkApiAction,
  OrderRetryLinkApiAction,
  TicketType,
  translateBoard,
  translateExtraDays,
  translateOrderStatus,
  translateSponsorship,
} from "@/lib/api/reservation";
import { EVENT_BANNER, EVENT_LOGO, EVENT_MAIN_LOCATION_NAME, EVENT_NAME, GROUP_CHAT_URL } from "@/lib/constants";
import { translateNullable } from "@/lib/translations";
import "@/styles/furpanel/reservation/widgets/reservation/reservationWidget.scss";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  BedDouble,
  CalendarPlus,
  ChevronRight,
  ConciergeBell,
  Edit,
  ExternalLink,
  Gift,
  HouseArrowRight,
  IdCard,
  MapPinned,
  RefreshCcw,
  Send,
  TicketSlash,
  Utensils,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { CSSProperties, useState } from "react";
import { WidgetBaseProps } from "../types";
import QrCodeModal from "./components/qrCodeModal";
import ReservationErrors from "./components/reservationErrors";
import TransferOrderModal from "./components/transferOrderModal";

type ReservationWidgetProps = WidgetBaseProps;

export default function ReservationWidget({}: Readonly<ReservationWidgetProps>) {
  // Translation functions
  const t = useTranslations();
  const locale = useLocale();
  const formatter = useFormatter();

  const query = useQuery({
    queryKey: ["reservation-widget"],
    queryFn: ({ signal }) =>
      runRequest({ action: new BookingOrderApiAction(), signal }).then((result) => calculateReservationData(result)),
    staleTime: 10_000,
  });

  // Mutations

  /** The mutation triggered when the user requests to retry payment */
  const getRetryPaymentLinkMutation = useMutation({
    mutationFn: () => runRequest({ action: new OrderRetryLinkApiAction() }),
    onSuccess: (data) => {
      window.open(data.link, "_blank")?.focus();
    },
    onError: (/*data*/) => {
      // No-op
    },
  });

  /** The mutation triggered when the user requests to edit their order */
  const getEditLinkMutation = useMutation({
    mutationFn: () => runRequest({ action: new OrderEditLinkApiAction() }),
    onSuccess: (data) => {
      window.open(data.link, "_blank")?.focus();
    },
    onError: (/*data*/) => {
      // No-op
    },
  });

  // UI variables
  /** First render time */
  const [now] = useState(new Date());

  /** Whether the current date is past the reservation editing threshold date */
  const orderEditingLocked = !query.data || query.data.editBookEndDate.getTime() - now.getTime() < 0;

  /**The formatted list of daily days the ticket includes */
  const formattedDailyDays = query.data?.dailyDays
    ?.map((dt) => formatter.dateTime(dt, { day: "2-digit", month: "short" }))
    .join(", ");

  /** Mapping ticket type names */
  const translateTicket = (type: TicketType) => {
    switch (type) {
      case "DAILY":
        return t("furpanel.booking.items.ticket.unformatted.daily_ticket");
      case "NONE":
        return t("furpanel.booking.items.ticket.unformatted.none_ticket");
      case "SPONSOR":
        return t.rich("furpanel.booking.items.ticket.formatted.sponsor_ticket", {
          sponsor: (chunks) => <b className="sponsor-highlight">{chunks}</b>,
        });
      case "SUPER_SPONSOR":
        return t.rich("furpanel.booking.items.ticket.formatted.super_sponsor_ticket", {
          supersponsor: (chunks) => <b className="super-sponsor-highlight">{chunks}</b>,
        });
      case "ULTRA_SPONSOR":
        return t.rich("furpanel.booking.items.ticket.formatted.ultra_sponsor_ticket", {
          ultrasponsor: (chunks) => <b className="ultra-sponsor-highlight">{chunks}</b>,
        });
      default:
        console.warn("No translation for ticket type", type);
        return type;
    }
  };

  /** The venue's location on google maps */
  const geoLink = new URL("/maps/search/", "https://www.google.com");
  geoLink.searchParams.append("api", "1");
  geoLink.searchParams.append("query", `${EVENT_MAIN_LOCATION_NAME},${query.data?.geoLatitude},${query.data?.geoLongitude}`);

  const hasGeoData = query.data?.geoLatitude && query.data?.geoLongitude;

  const hasExtraDays = query.data?.order && query.data.order.extraDays !== "NONE";

  const hasRoom = query.data?.order && query.data.order.room;

  const hasBoard = query.data?.order && query.data.order.board && query.data.order.board !== Board.NONE;

  const hasSponsor = query.data?.order && query.data.order.sponsorship !== "NONE";

  const hasErrors = !!query.data?.errors?.length;

  const loading = !query?.data?.order || query.isPending || query.isError;

  return (
    <>
      <div className="reservation-widget">
        <Card
          className="reservation-card"
          style={{ "--reservation-card-background-url": `url('${EVENT_BANNER}')` } as CSSProperties}
        >
          <CardHeader className="reservation-card__header">
            <CardTitle>
              {EVENT_LOGO && (
                <Image
                  unoptimized
                  className="event-logo drop-shadow-lg drop-shadow-black"
                  alt={t("furpanel.booking.event_logo")}
                  src={EVENT_LOGO}
                  width={80}
                  height={80}
                  style={{ height: "auto" }}
                />
              )}
              {!EVENT_LOGO && <h2>{EVENT_NAME}</h2>}
            </CardTitle>
            <CardDescription>
              {loading || !query.data || !query.data.order ? (
                <>
                  <Skeleton className="h-6.5 w-30" />
                  <Skeleton className="h-5 w-20" />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <p className="drop-shadow-l text-l xs:text-xl font-heading font-medium text-white sm:text-2xl">
                      {translateTicket(query.data?.ticketType ?? "NONE")}
                    </p>
                    <Badge variant={mapOrderStatusToBadgeVariant(query.data.order.orderStatus)}>
                      {translateOrderStatus(t, query.data.order.orderStatus)}
                    </Badge>
                  </div>
                  <p className="drop-shadow-l font-mono text-white">#{query.data.order.code}</p>
                </>
              )}
            </CardDescription>
            <CardAction>
              {loading ? (
                <Skeleton className="h-9 w-9.5" />
              ) : (
                <ButtonGroup orientation="horizontal" className="gap-1">
                  {/** Retry payment button */}
                  {query.data?.shouldRetry && (
                    <Button
                      title={t("furpanel.booking.retry_payment")}
                      disabled={getRetryPaymentLinkMutation.isPending}
                      className="text-foreground bg-yellow-400"
                      variant="secondary"
                      onClick={() => getRetryPaymentLinkMutation.mutate()}
                    >
                      <RefreshCcw />
                      {t("furpanel.booking.retry_payment")}
                    </Button>
                  )}
                  {!orderEditingLocked && (
                    <Button
                      title={t("furpanel.booking.edit_booking")}
                      disabled={getEditLinkMutation.isPending}
                      onClick={() => getEditLinkMutation.mutate()}
                    >
                      <Edit />
                    </Button>
                  )}
                  {query.data?.order && <QrCodeModal secret={query.data.order.checkinSecret} />}
                </ButtonGroup>
              )}
            </CardAction>
          </CardHeader>
          <CardContent className="mt-6">
            {/** Reservation errors */}
            {hasErrors && <ReservationErrors errors={query.data!.errors} />}
            <div className="reservation-card__notices grid-two-cols gap-3">
              {/** Edit lock notice */}
              {query.data?.editBookEndDate && (
                <Alert>
                  <AlertCircleIcon />
                  <AlertTitle>
                    {orderEditingLocked
                      ? t("furpanel.booking.messages.editing_locked.title")
                      : t("furpanel.booking.messages.editing_locked_warning.title")}
                  </AlertTitle>
                  <AlertDescription>
                    {orderEditingLocked
                      ? t("furpanel.booking.messages.editing_locked.description", {
                          lockDate: formatter.dateTime(query.data.editBookEndDate),
                        })
                      : t("furpanel.booking.messages.editing_locked_warning.description", {
                          lockDate: formatter.dateTime(query.data.editBookEndDate),
                        })}
                  </AlertDescription>
                </Alert>
              )}
              {/** Join chat notice */}
              {GROUP_CHAT_URL && query.data?.order && (
                <Alert>
                  <Send />
                  <AlertTitle>{t("furpanel.booking.messages.invite_group.title")}</AlertTitle>
                  <AlertDescription>
                    {t.rich("furpanel.booking.messages.invite_group.description", {
                      link: () => (
                        <a className="highlight" target="_blank" href={new URL(GROUP_CHAT_URL!).toString()}>
                          {GROUP_CHAT_URL}
                        </a>
                      ),
                    })}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/** Reservation overview information */}
            <div className="reservation-card__overview flex flex-col gap-3">
              <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.booking.information.title")}</h2>
              <div className="grid-two-cols gap-3">
                {query.data?.order?.checkinDate && (
                  <Item variant="outline">
                    <ItemMedia>
                      <ConciergeBell />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t("furpanel.booking.information.check_in_date")}</ItemTitle>
                      <ItemDescription>
                        {formatter.dateTime(new Date(query.data.order.checkinDate), {
                          dateStyle: "full",
                        })}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                )}
                {query.data?.order?.checkoutDate && (
                  <Item variant="outline">
                    <ItemMedia>
                      <HouseArrowRight />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t("furpanel.booking.information.check_out_date")}</ItemTitle>
                      <ItemDescription>
                        {formatter.dateTime(new Date(query.data.order.checkoutDate), {
                          dateStyle: "full",
                        })}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                )}
                <div className="flex flex-row gap-3">
                  {hasGeoData && (
                    <Item variant="outline">
                      <ItemMedia>
                        <MapPinned />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{t("furpanel.booking.information.convention_venue")}</ItemTitle>
                        <ItemDescription>
                          <Link href={geoLink} className="flex items-center gap-1">
                            {EVENT_MAIN_LOCATION_NAME}
                            <ExternalLink size={16} />
                          </Link>
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                  )}
                </div>
              </div>
            </div>
            {/** Reservation items */}
            <div className="reservation-card__items flex flex-col gap-3">
              <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.booking.items.included_with_your_ticket")}</h2>
              <div className="reservation-card__items__container grid-two-cols gap-3">
                {/** Daily days */}
                {query.data?.isDaily && (
                  <Item variant="outline">
                    <ItemMedia>
                      <TicketSlash />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t("furpanel.booking.items.ticket.unformatted.daily_ticket")}</ItemTitle>
                      <ItemDescription>
                        {t("furpanel.booking.items.daily_days", { days: formattedDailyDays ?? "" })}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                )}
                {hasSponsor && (
                  <Item variant="outline">
                    <ItemMedia>
                      <Gift />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>
                        <span>
                          {t.rich("furpanel.booking.items.sponsorship_gadgets.title", {
                            sponsortype: () => translateSponsorship(t, query.data!.order!.sponsorship),
                          })}
                        </span>
                      </ItemTitle>
                      <ItemDescription>{t("furpanel.booking.items.sponsorship_gadgets.description")}</ItemDescription>
                    </ItemContent>
                  </Item>
                )}
                {query.data?.hasActiveMembershipForEvent && (
                  <Item variant="outline">
                    <ItemMedia>
                      <IdCard />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t("furpanel.booking.items.membership_card")}</ItemTitle>
                    </ItemContent>
                  </Item>
                )}
                {hasExtraDays && (
                  <Item variant="outline">
                    <ItemMedia>
                      <CalendarPlus />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t("furpanel.booking.items.extra_days")}</ItemTitle>
                      <ItemDescription>{translateExtraDays(t, query.data!.order!.extraDays)}</ItemDescription>
                    </ItemContent>
                  </Item>
                )}
                {hasRoom && (
                  <Item variant="outline">
                    <ItemMedia>
                      <BedDouble />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>
                        {translateNullable(query.data!.order!.room.roomTypeNames, locale) ?? t("furpanel.booking.items.room")}
                      </ItemTitle>
                      <ItemDescription>
                        {t("furpanel.booking.items.room_capacity", {
                          capacity: query.data!.order!.room.roomCapacity,
                        })}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Link href="#accommodation">
                        <Button variant="outline">
                          <ChevronRight />
                        </Button>
                      </Link>
                    </ItemActions>
                  </Item>
                )}
                {hasBoard && (
                  <Item variant="outline">
                    <ItemMedia>
                      <Utensils />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{translateBoard(t, query.data!.order!.board)}</ItemTitle>
                    </ItemContent>
                  </Item>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            {/** Transfer order */}
            <div className="grow"></div>
            <ButtonGroup>{query.data?.exchangeSupported && query.data.canExchange && <TransferOrderModal />}</ButtonGroup>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
