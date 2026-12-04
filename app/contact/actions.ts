"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { contactSchema, type ContactState } from "@/lib/contact";

const MAX_PER_EMAIL_PER_HOUR = 3;

export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Spam trap: real visitors never see this hidden field, so they never fill it.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "success" }; // pretend it worked so bots learn nothing
  }

  const values = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return {
      status: "error",
      values,
      errors: {
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        message: fieldErrors.message?.[0],
      },
    };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recent = await prisma.contactMessage.count({
      where: { email, createdAt: { gte: oneHourAgo } },
    });
    if (recent >= MAX_PER_EMAIL_PER_HOUR) {
      return {
        status: "error",
        values,
        message:
          "You have sent several messages recently. Please wait a while before sending another.",
      };
    }

    await prisma.contactMessage.create({
      data: { name: parsed.data.name, email, message: parsed.data.message },
    });
    return { status: "success" };
  } catch (error) {
    console.error("Contact message failed:", error);
    return {
      status: "error",
      values,
      message:
        "Something went wrong on our side. Please try again in a moment.",
    };
  }
}
