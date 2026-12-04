import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "That name is too long."),
  email: z
    .email("Please enter a valid email address.")
    .max(120, "That email address is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Please write a little more (at least 10 characters).")
    .max(2000, "Please keep your message under 2000 characters."),
});

// What the server action sends back to the form
export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string; // a general error not tied to one field
  errors?: Partial<Record<"name" | "email" | "message", string>>;
  values?: { name: string; email: string; message: string }; // so we can refill the form
};
