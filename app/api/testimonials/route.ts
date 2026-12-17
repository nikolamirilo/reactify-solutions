import { NextResponse } from "next/server";
import { listTestimonials } from "@/lib/testimonials";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(listTestimonials());
  } catch (error) {
    console.error("Could not read testimonials:", error);
    return NextResponse.json({ error: "Could not read testimonials" }, { status: 500 });
  }
}
