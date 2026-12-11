import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const researchSchema = {
  type: "object",
  properties: {
    found: { type: "boolean" },
    product_name: { type: "string" },
    brand: { type: "string" },
    price: { type: "string" },
    rating: { type: "number" },
    review_count: { type: "number" },
    product_url: { type: "string" },
    image_url: { type: "string" },
    match_note: { type: "string" },
    slogan: { type: "string" },
  },
  required: ["found", "product_name", "brand", "price", "match_note", "slogan"],
};

export const createAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productName: z.string().trim().min(1).max(120),
      athleteName: z.string().trim().min(1).max(120),
      personDescription: z.string().trim().min(1).max(1200),
      personImageUri: z.string().min(1).max(600),
    }),
  )
  .handler(async ({ data, context }) => {
    const ad = await context.getBase44().entities.Ad.create({
      product_name: data.productName,
      athlete_name: data.athleteName,
      person_description: data.personDescription,
      person_image_uri: data.personImageUri,
      status: "draft",
    });
    return { id: ad.id };
  });

export const researchProduct = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const ad = await base44.entities.Ad.get(data.id);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      model: "gemini_3_1_pro",
      add_context_from_internet: true,
      response_json_schema: researchSchema,
      prompt: `You are a beauty-retail researcher and copywriter for an advertising studio.

The client typed this product: "${ad.product_name}"

TASK 1 — Find the top-ranked version at Sephora.
Search sephora.com for this product and identify the single best-ranked match sold at Sephora in the US: the best-selling and highest-rated / most-reviewed version of that product type. Prefer a match from the same brand when that brand is sold at Sephora; if it is not, choose the closest top-ranked equivalent and say so in match_note.
Report:
- product_name: the exact product name as Sephora lists it
- brand: the brand name
- price: the current price, formatted like "$42.00"
- rating: the star rating as a number, e.g. 4.6
- review_count: the number of reviews as a plain number
- product_url: the full sephora.com product page URL
- image_url: the product image URL from Sephora if you can find one, otherwise an empty string
- match_note: one sentence (max 25 words) on why this is the top-ranked pick
- found: true if you found it on Sephora, otherwise false

TASK 2 — Write the advertising slogan.
Write one slogan for a beauty advertisement that pairs that product with this athlete.
Athlete name: "${ad.athlete_name || "the athlete"}"
Athlete information: "${ad.person_description}"
Rules: write the slogan in the tone, personality and energy of the athlete information, as if written for ${ad.athlete_name || "the athlete"} by name; use the product name (or brand); maximum 9 words; present tense; confident campaign voice; no hashtags, no quotation marks, no emojis, no call to action, no period at the end.

Return only the JSON object.`,
    });

    const patch = {
      sephora_product_name: result.product_name || ad.product_name,
      sephora_brand: result.brand || "",
      sephora_price: result.price || "",
      sephora_rating: typeof result.rating === "number" ? result.rating : null,
      sephora_review_count: typeof result.review_count === "number" ? result.review_count : null,
      sephora_url: result.product_url || "",
      sephora_image_url: result.image_url || "",
      sephora_match_note: result.match_note || "",
      slogan: result.slogan || "",
      status: "researched",
    };

    return base44.entities.Ad.update(data.id, patch);
  });

export const paintAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const core = base44.asServiceRole.integrations.Core;
    const ad = await base44.entities.Ad.get(data.id);

    const { signed_url } = await core.CreateFileSignedUrl({
      file_uri: ad.person_image_uri,
      expires_in: 1800,
    });

    const productLabel = [ad.sephora_brand, ad.sephora_product_name || ad.product_name]
      .filter(Boolean)
      .join(" ");

    const productLine = ad.sephora_image_url
      ? `The second reference image is the exact product (${productLabel}); reproduce its real packaging, shape, colour and label faithfully.`
      : `The product is ${productLabel}; render its packaging as a realistic premium beauty product.`;

    const prompt = `Create a high-end beauty advertisement photograph.
The first reference image is the model: preserve their face, hair, age, build, skin tone and expression exactly as shown. Details about them: ${ad.person_description}
${productLine}
Composition: vertical 4:5 advertising frame, the model from the chest up at a three-quarter angle, holding the product up near the face so it is clearly visible and in focus, with calm negative space in the upper third.
Lighting: soft directional studio light with a warm rim light, gentle shadow, neutral gradient backdrop.
Style: luxury cosmetics campaign photography, shallow depth of field, crisp skin texture and packaging detail, editorial colour grade.
No text, no headline, no watermark, no extra logos.`;

    const references = ad.sephora_image_url ? [signed_url, ad.sephora_image_url] : [signed_url];

    let url;
    try {
      ({ url } = await core.GenerateImage({ prompt, existing_image_urls: references }));
    } catch (error) {
      if (references.length === 1) throw error;
      ({ url } = await core.GenerateImage({ prompt, existing_image_urls: [signed_url] }));
    }

    return base44.entities.Ad.update(data.id, { ad_image_url: url, status: "ready" });
  });