import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import {
  landingPageContentSchema,
  type GenerateAiInput,
  type LandingPageContentInput,
} from "./pages.validation";

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  usageMetadata?: {
    totalTokenCount?: number;
  };
  error?: {
    message?: string;
  };
}

export async function generateContentWithGemini(
  input: GenerateAiInput,
): Promise<{ content: LandingPageContentInput; tokensUsed: number | null; model: string }> {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      503,
      "GEMINI_API_KEY is not set in server/.env. Add your Google AI Studio key and restart the server.",
    );
  }

  const languageLabel = input.language === "bn" ? "natural Bangladeshi Bangla (বাংলা)" : "concise English";

  const prompt = `You are a senior conversion copywriter for Bangladeshi F-commerce Cash on Delivery (COD) landing pages.
Write high-converting, realistic, trustworthy product landing page copy in ${languageLabel}.
Do NOT use emojis anywhere. Keep headlines punchy and authentic for Bangladeshi online buyers.

Product details:
- Product Name: ${input.productName}
- Description / Summary: ${input.description}
- Regular Price: ${input.regularPrice} BDT
- Offer Price: ${input.offerPrice} BDT
- Offer Text: ${input.offerText || "Limited time discount"}
- Delivery Inside Dhaka: ${input.deliveryInsideDhaka} BDT
- Delivery Outside Dhaka: ${input.deliveryOutsideDhaka} BDT
- Selected Layout Style: ${input.layoutId}

Return ONLY valid JSON matching this exact schema (no markdown fences, no extra keys):
{
  "heroBadge": "short 2-4 word badge",
  "headline": "strong benefit-driven headline",
  "subheadline": "1-2 sentence value proposition mentioning COD",
  "ctaLabel": "short action button text",
  "painPointsTitle": "heading about buyer pain points",
  "painPoints": ["point 1", "point 2", "point 3"],
  "benefitsTitle": "Why Choose Us heading",
  "benefits": [
    { "title": "short benefit title", "description": "1 sentence proof" },
    { "title": "short benefit title", "description": "1 sentence proof" },
    { "title": "short benefit title", "description": "1 sentence proof" }
  ],
  "galleryTitle": "photo gallery heading",
  "gallery": ["caption 1", "caption 2", "caption 3"],
  "reviewsTitle": "customer reviews heading",
  "reviews": [
    { "name": "realistic Bangladeshi customer name", "location": "area, city in BD", "rating": 5, "text": "natural 1-2 sentence review" },
    { "name": "realistic Bangladeshi customer name", "location": "area, city in BD", "rating": 5, "text": "natural 1-2 sentence review" }
  ],
  "offerTitle": "special offer box title",
  "offerPoints": ["bullet 1", "bullet 2", "bullet 3"],
  "formTitle": "COD order form heading",
  "guaranteeText": "short trust / inspection before paying guarantee"
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    }),
  });

  const body = (await response.json().catch(() => null)) as GeminiApiResponse | null;

  if (!response.ok) {
    throw new AppError(
      502,
      body?.error?.message ?? `Gemini API request failed with status ${response.status}`,
    );
  }

  const rawText = body?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new AppError(502, "Gemini returned an empty response. Please try again.");
  }

  let parsedJson: unknown;
  try {
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new AppError(502, "Gemini returned invalid JSON. Please try again.");
  }

  const validated = landingPageContentSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AppError(502, "Gemini response did not match the landing page schema. Please try again.");
  }

  return {
    content: validated.data,
    tokensUsed: body?.usageMetadata?.totalTokenCount ?? null,
    model: env.GEMINI_MODEL,
  };
}
