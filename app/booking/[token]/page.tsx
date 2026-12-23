import { Metadata } from "next";
import { notFound } from "next/navigation";
import { topicLabel } from "@/constants/booking";
import { findBooking, isBookingStoreConfigured } from "@/lib/bookings";
import ManageCall from "./ManageCall";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your call",
  robots: { index: false, follow: false },
};

/** The page our booking emails link to: see the call, or cancel it. */
export default async function BookingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isBookingStoreConfigured()) notFound();
  const booking = await findBooking(token).catch(() => null);
  if (!booking) notFound();

  return (
    <section className="pb-20 pt-[8.75rem] md:pb-28 md:pt-[10.625rem]">
      <div className="container">
        <ManageCall
          token={token}
          startAt={booking.startAt.toISOString()}
          minutes={Math.round((booking.endAt.getTime() - booking.startAt.getTime()) / 60_000)}
          name={booking.name}
          email={booking.email}
          topic={topicLabel(booking.topic)}
          meetUrl={booking.meetUrl ?? ""}
          cancelled={booking.status === "cancelled"}
          past={booking.startAt.getTime() < Date.now()}
        />
      </div>
    </section>
  );
}
