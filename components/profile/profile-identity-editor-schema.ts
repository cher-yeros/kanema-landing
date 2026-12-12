import * as yup from "yup";

import { isValidEthiopiaLocalPhone } from "@/lib/ethiopia-phone";
import { normalizeUsername, usernameValidationError } from "@/lib/username";

const ROLE_VALUES = [
  "creative",
  "producer",
  "business",
  "student",
  "volunteer",
  "other",
] as const;

export function createProfileIdentityEditorSchema(interestIds: string[]) {
  return yup.object({
    fullName: yup.string().trim().required("Please provide your full name."),
    phone: yup
      .string()
      .trim()
      .required("Please provide your phone number.")
      .test(
        "ethiopia-mobile",
        "Enter a valid 9-digit mobile number starting with 9 or 7.",
        (value) => !value || isValidEthiopiaLocalPhone(value),
      ),
    email: yup
      .string()
      .trim()
      .default("")
      .test(
        "optional-email",
        "Please enter a valid email address.",
        (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      ),
    gender: yup
      .string()
      .oneOf(["MALE", "FEMALE"], "Please select Male or Female.")
      .required("Please select Male or Female."),
    city: yup.string().trim().default(""),
    role: yup
      .string()
      .oneOf([...ROLE_VALUES], "Select a role.")
      .required("Select a role."),
    interests: yup.array().of(yup.string().oneOf(interestIds)).default([]),
    portfolioUrl: yup
      .string()
      .trim()
      .default("")
      .test(
        "optional-url",
        "Please enter a valid URL.",
        (v) => !v || /^https?:\/\/[^\s]+$/.test(v),
      ),
    message: yup.string().trim().default(""),
    avatarUrl: yup.string().trim().default(""),
    coverUrl: yup.string().trim().default(""),
    username: yup
      .string()
      .trim()
      .default("")
      .transform((v) => normalizeUsername(String(v ?? "")))
      .test(
        "username-format",
        "Enter a valid username.",
        (value) => !value || !usernameValidationError(value),
      ),
  });
}

export type ProfileIdentityEditorValues = {
  fullName: string;
  phone: string;
  email: string;
  gender: "MALE" | "FEMALE";
  city: string;
  role: (typeof ROLE_VALUES)[number];
  interests: string[];
  portfolioUrl: string;
  message: string;
  avatarUrl: string;
  coverUrl: string;
  username: string;
};

export const COMMUNITY_JOIN_ROLE_GRAPHQL: Record<string, string> = {
  creative: "CREATIVE",
  producer: "PRODUCER",
  business: "BUSINESS",
  student: "STUDENT",
  volunteer: "VOLUNTEER",
  other: "OTHER",
};

export const COMMUNITY_JOIN_ROLE_FROM_GRAPHQL: Record<
  string,
  ProfileIdentityEditorValues["role"]
> = {
  CREATIVE: "creative",
  PRODUCER: "producer",
  BUSINESS: "business",
  STUDENT: "student",
  VOLUNTEER: "volunteer",
  OTHER: "other",
};

export function mapCommunityJoinRole(role: string): string {
  const key = role.trim().toLowerCase();
  return COMMUNITY_JOIN_ROLE_GRAPHQL[key] ?? "OTHER";
}
