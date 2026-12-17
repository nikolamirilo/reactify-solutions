"use client";

import {
  ButtonHTMLAttributes,
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";
import type { BookingTopic } from "@/constants/booking";
import BookingDialog, { BookingRequest } from "./BookingDialog";

export type OpenBooking = (options?: { mode?: "book" | "msg"; topic?: BookingTopic }) => void;

const BookingContext = createContext<OpenBooking>(() => {});

/** Opens the booking dialog: `useBooking()()` books a call, `({ mode: "msg" })` writes a message. */
export const useBooking = () => useContext(BookingContext);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<BookingRequest | null>(null);
  const open = useCallback<OpenBooking>(
    (options) => setRequest({ mode: "book", ...options, at: Date.now() }),
    []
  );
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
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  topic?: BookingTopic;
  mode?: "book" | "msg";
}) {
  const open = useBooking();
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        open({ mode, topic });
      }}
    >
      {children}
    </button>
  );
}
