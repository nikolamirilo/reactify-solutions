"use server";
import InformationEmail from "@/components/Emails/InformationEmail";
import { resend } from "@/lib/resend";
import { technologiesData } from "@/constants";
import { ContactData } from "@/types";
import { addTestimonial } from "@/lib/testimonials";
import { revalidatePath } from "next/cache";

export async function addNewTestimonial(
  fullName: string,
  profession: string,
  content: string,
  rate: number
) {
  try {
    addTestimonial(fullName, profession, content, rate);
    revalidatePath("/", "layout");
    return true;
  } catch (error: any) {
    console.log(error);
    return false;
  }
}

export async function sendEmail(contactData: ContactData) {
  const { message, email, name, subject } = contactData
  try {
    const res = await resend.emails.send({
      from: 'office@reactify-solutions.com',
      to: 'reactify.developer@gmail.com',
      subject: subject,
      reply_to: email,
      react: InformationEmail({
        email, name, message, subject
      }) as React.ReactElement,
    });
    console.log(res)
    if (res.error == null) {
      return true
    }
  } catch (error: any) {
    console.log(error)
    return false
  }
}
