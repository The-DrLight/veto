import { z } from "zod";
import {
  DOC_TYPES,
  JURISDICTIONS,
  NEGOTIATION_GOALS,
  NEGOTIATION_POSITIONS,
  PLAIN_LANGUAGES,
  PLAIN_ROLES,
  SCAN_ROLES,
  SUGGESTER_DOC_TYPES,
  SUGGESTER_JURISDICTIONS,
} from "./constants";

const text = (max: number) => z.string().trim().min(1).max(max);

/**
 * Everything the client may send to the AI endpoint. Closed enums for every
 * selector and hard length caps for every free-text field. There is deliberately
 * no field for a system prompt.
 */
export const GenerateInput = z.discriminatedUnion("feature", [
  z.object({
    feature: z.literal("draft"),
    docType: z.enum(DOC_TYPES),
    jurisdiction: z.enum(JURISDICTIONS),
    fields: z
      .array(z.object({ label: text(80), value: text(1000) }))
      .min(1)
      .max(12),
    extra: z.string().trim().max(2000).optional(),
  }),
  z.object({
    feature: z.literal("scan"),
    role: z.enum(SCAN_ROLES),
    contract: text(30000),
  }),
  z.object({
    feature: z.literal("plain"),
    language: z.enum(PLAIN_LANGUAGES),
    role: z.enum(PLAIN_ROLES),
    clause: text(8000),
  }),
  z.object({
    feature: z.literal("negotiate"),
    position: z.enum(NEGOTIATION_POSITIONS),
    goal: z.enum(NEGOTIATION_GOALS),
    contract: text(30000),
  }),
  z.object({
    feature: z.literal("clauses"),
    docType: z.enum(SUGGESTER_DOC_TYPES),
    jurisdiction: z.enum(SUGGESTER_JURISDICTIONS),
    draft: text(30000),
  }),
]);
export type GenerateData = z.infer<typeof GenerateInput>;
