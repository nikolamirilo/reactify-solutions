"use client";

import {
  ButtonHTMLAttributes,
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { BookingTopic } from "@/constants/booking";
import BookingDialog, { BookingRequest } from "./BookingDialog";

export type OpenBooking = (options?: {
  mode?: "book" | "msg";
  topic?: BookingTopic;
  /** The token of a booked call to move to another time. */
  reschedule?: string;
}) => void;

const BookingContext = createContext<OpenBooking>(() => {});

/** Opens the booking dialog: `useBooking()()` books a call, `({ mode: "msg" })` writes a message. */
export const useBooking = () => useContext(BookingContext);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<BookingRequest | null>(null);
  const open = useCallback<OpenBooking>(
    (options) => setRequest({ mode: "book", ...options, at: Date.now() }),
    []
  );
  // Links like /#book-a-call (used in our emails) open the dialog.
  useEffect(() => {
    const check = () => {
      if (window.location.hash !== "#book-a-call") return;
      history.replaceState(null, "", window.location.pathname + window.location.search);
      open();
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [open]);
  return (
    <BookingContext.Provider value={open}>
      {children}
      <BookingDialog request={request} />
    </BookingContext.Provider>
  );
}

/** A button that opens the booking dialog. */
export function BookButton({
  topic,
  mode = "book",
  reschedule,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  topic?: BookingTopic;
  mode?: "book" | "msg";
  reschedule?: string;
}) {
  const open = useBooking();
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        open({ mode, topic, reschedule });
      }}
    >
      {children}
    </button>
  );
}
