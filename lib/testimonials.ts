import { db } from "@/lib/db";
import type { Testimonial } from "@/types";

/** All testimonials, oldest first (the order the site has always shown). */
export function listTestimonials(): Testimonial[] {
  return db()
    .prepare("SELECT id, fullname, profession, content, rate FROM testimonials ORDER BY id")
    .all() as Testimonial[];
}

export function addTestimonial(fullname: string, profession: string, content: string, rate: number) {
  db()
    .prepare("INSERT INTO testimonials (fullname, profession, content, rate, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(fullname, profession, content, rate, Date.now());
}
