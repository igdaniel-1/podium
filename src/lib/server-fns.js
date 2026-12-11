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
      fileFormat: z.string().trim().min(1).max(160),
      fileAspectRatio: z.string().trim().min(1).max(20),
    }),
  )
  .handler(async ({ data, context }) => {
    const ad = await context.getBase44().entities.Ad.create({
      product_name: data.productName,
      athlete_name: data.athleteName,
      person_description: data.personDescription,
      person_image_uri: data.personImageUri,
      file_format: data.fileFormat,
      file_aspect_ratio: data.fileAspectRatio,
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

TASK 1 — Find this exact product on the web.
The client typed this product: "${ad.product_name}"
Search the web for that specific product — the exact brand, product line and variant they named, not a similar or better-selling alternative. Use the brand's own product page or a major retailer listing for it.
Report:
- product_name: the exact product name as the page lists it
- brand: the brand name
- price: the current price, formatted like "$42.00"
- rating: the star rating as a number, e.g. 4.6
- review_count: the number of reviews as a plain number
- product_url: the full URL of the page you used
- image_url: the product image URL from that page if you can find one, otherwise an empty string
- match_note: one sentence (max 25 words) describing the exact product you found and where you found it
- found: true if you found this specific product, otherwise false

TASK 2 — Write the advertising slogan.
Write one slogan for a beauty advertisement that pairs the product you found in TASK 1 with this athlete.
Athlete name: "${ad.athlete_name || "the athlete"}"
Athlete information: "${ad.person_description}"
Rules: ground the slogan in what that specific product actually is — its real name, its benefit, its character — and write it in the tone, personality and energy of the athlete information, as if written for ${ad.athlete_name || "the athlete"} by name; maximum 9 words; present tense; confident campaign voice; no hashtags, no quotation marks, no emojis, no call to action, no period at the end.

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

    const [ratioWidth, ratioHeight] = (ad.file_aspect_ratio || "4:5").split(":").map(Number);
    const orientation = ratioWidth && ratioHeight && ratioWidth > ratioHeight ? "horizontal" : "vertical";

    const prompt = `Create a high-end beauty advertisement photograph.
The first reference image is the model: preserve their face, hair, age, build, skin tone and expression exactly as shown. Details about them: ${ad.person_description}
${productLine}
Composition: ${orientation} ${ad.file_aspect_ratio || "4:5"} advertising frame${ad.file_format ? ` for ${ad.file_format}` : ""}, the model from the chest up at a three-quarter angle, holding the product up near the face so it is clearly visible and in focus, with calm negative space in the upper third.
Lighting: soft directional studio light with a warm rim light, gentle shadow, neutral gradient backdrop.
Style: luxury cosmetics campaign photography, shallow depth of field, crisp skin texture and packaging detail, editorial colour grade. Follow the brand's own campaign aesthetic and the retailer's presentation of that product, not any house style of the studio that commissioned it.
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

const NOTION_DATABASE_ID = "43309642-475a-8107-a7cc-dce2eadd5443";

function formatNotionProperty(prop) {
  if (!prop) return "";
  switch (prop.type) {
    case "title":
      return (prop.title || []).map((part) => part.plain_text).join("").trim();
    case "rich_text":
      return (prop.rich_text || []).map((part) => part.plain_text).join("").trim();
    case "select":
      return prop.select?.name || "";
    case "status":
      return prop.status?.name || "";
    case "multi_select":
      return (prop.multi_select || []).map((option) => option.name).join(", ");
    case "number":
      return prop.number === null || prop.number === undefined ? "" : String(prop.number);
    case "checkbox":
      return prop.checkbox ? "Yes" : "";
    case "date":
      return prop.date?.start || "";
    case "url":
      return prop.url || "";
    case "email":
      return prop.email || "";
    case "phone_number":
      return prop.phone_number || "";
    case "people":
      return (prop.people || []).map((person) => person.name).filter(Boolean).join(", ");
    case "formula": {
      const formula = prop.formula || {};
      if (typeof formula.string === "string") return formula.string;
      if (typeof formula.number === "number") return String(formula.number);
      return formula.boolean ? "Yes" : "";
    }
    case "files":
      return (prop.files || []).map((file) => file.name).filter(Boolean).join(", ");
    default:
      return "";
  }
}

export const searchAthletes = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ query: z.string().trim().max(120) }))
  .handler(async ({ data, context }) => {
    const connection = await context
      .getBase44()
      .asServiceRole.connectors.getConnection("notion")
      .catch(() => null);
    if (!connection) return { connected: false, results: [] };

    const headers = {
      Authorization: `Bearer ${connection.accessToken}`,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    };

    const databaseRes = await fetch(`https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}`, { headers });
    if (!databaseRes.ok) throw new Error(`Notion ${databaseRes.status}`);
    const database = await databaseRes.json();
    const dataSourceId = database.data_sources?.[0]?.id;
    if (!dataSourceId) return { connected: true, results: [] };

    const schemaRes = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}`, { headers });
    if (!schemaRes.ok) throw new Error(`Notion ${schemaRes.status}`);
    const schema = await schemaRes.json();
    const properties = schema.properties || {};
    const titleKey = Object.entries(properties).find(([, prop]) => prop.type === "title")?.[0];

    const body = { page_size: 20 };
    if (data.query && titleKey) {
      body.filter = { property: titleKey, title: { contains: data.query } };
    }

    const rowsRes = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}/query`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    if (!rowsRes.ok) throw new Error(`Notion ${rowsRes.status}`);
    const rows = await rowsRes.json();

    const results = (rows.results || []).map((page) => {
      const pageProperties = page.properties || {};
      const name = (titleKey && formatNotionProperty(pageProperties[titleKey])) || "Untitled athlete";
      const entries = Object.entries(pageProperties)
        .filter(([key, prop]) => key !== titleKey && prop.type !== "title")
        .map(([key, prop]) => ({ label: key, value: formatNotionProperty(prop) }))
        .filter((detail) => detail.value);
      const preferredKeys = ["Sport", "Priority", "Instagram followers"];
      const details = [
        ...preferredKeys.map((key) => entries.find((detail) => detail.label === key)).filter(Boolean),
        ...entries.filter((detail) => !preferredKeys.includes(detail.label)),
      ].slice(0, 3);
      return { id: page.id, name, details };
    });

    return { connected: true, results };
  });

function parseNotionNumber(prop) {
  if (!prop) return null;
  if (prop.type === "number") return typeof prop.number === "number" ? prop.number : null;
  const text = formatNotionProperty(prop);
  if (!text) return null;
  const compact = text.replace(/,/g, "");
  // Prefer a dollar amount; a trailing unit may belong to a range ("$10–25K" -> 10000).
  const match =
    compact.match(/\$\s*(\d+(?:\.\d+)?)(?:\s*[–—-]\s*(\d+(?:\.\d+)?))?\s*([kKmM])?/) ||
    compact.match(/(\d+(?:\.\d+)?)(?:\s*[–—-]\s*(\d+(?:\.\d+)?))?\s*([kKmM])?/);
  if (!match) return null;
  const base = Number(match[1]);
  const rangeEnd = match[2] === undefined ? null : Number(match[2]);
  const unit = (match[3] || "").toLowerCase();
  // "$10–25K": the unit applies to both ends. "$500–2K": only the last one carries it.
  const sharesUnit = rangeEnd === null || base <= rangeEnd;
  const multiplier = !sharesUnit ? 1 : unit === "k" ? 1000 : unit === "m" ? 1000000 : 1;
  return Math.round(base * multiplier);
}

export const searchBusinesses = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      query: z.string().trim().max(120),
      maxCost: z.number().int().min(0).max(100000000).optional(),
      minFollowers: z.number().int().min(0).max(1000000000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const connection = await context
      .getBase44()
      .asServiceRole.connectors.getConnection("notion")
      .catch(() => null);
    if (!connection) return { connected: false, columns: [], rows: [] };

    const headers = {
      Authorization: `Bearer ${connection.accessToken}`,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    };

    const databaseRes = await fetch(`https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}`, { headers });
    if (!databaseRes.ok) throw new Error(`Notion ${databaseRes.status}`);
    const database = await databaseRes.json();
    const dataSourceId = database.data_sources?.[0]?.id;
    if (!dataSourceId) return { connected: true, columns: [], rows: [] };

    const schemaRes = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}`, { headers });
    if (!schemaRes.ok) throw new Error(`Notion ${schemaRes.status}`);
    const schema = await schemaRes.json();
    const properties = schema.properties || {};
    const titleKey = Object.entries(properties).find(([, prop]) => prop.type === "title")?.[0];
    const allColumns = Object.keys(properties);
    const columns = titleKey
      ? [titleKey, ...allColumns.filter((column) => column !== titleKey)]
      : allColumns;
    const costField =
      columns.find((column) => /est\.?\s*cost/i.test(column)) ||
      columns.find((column) => /cost/i.test(column)) ||
      null;
    const followerField =
      columns.find((column) => /follower/i.test(column)) ||
      columns.find((column) => /audience/i.test(column)) ||
      null;

    const body = {
      page_size: data.maxCost === undefined && data.minFollowers === undefined ? 20 : 100,
    };
    if (data.query && titleKey) {
      body.filter = { property: titleKey, title: { contains: data.query } };
    }

    const rowsRes = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}/query`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    if (!rowsRes.ok) throw new Error(`Notion ${rowsRes.status}`);
    const rows = await rowsRes.json();

    const mapped = (rows.results || []).map((page) => ({
      id: page.id,
      values: Object.fromEntries(
        columns.map((column) => [column, formatNotionProperty(page.properties?.[column])]),
      ),
      cost: costField ? parseNotionNumber(page.properties?.[costField]) : null,
      followers: followerField ? parseNotionNumber(page.properties?.[followerField]) : null,
    }));

    // Both filters apply together: cost at or below maxCost AND followers at or above minFollowers.
    const filtered = mapped.filter((row) => {
      if (data.maxCost !== undefined && (row.cost === null || row.cost > data.maxCost)) return false;
      if (data.minFollowers !== undefined && (row.followers === null || row.followers < data.minFollowers))
        return false;
      return true;
    });

    return {
      connected: true,
      columns,
      costField,
      followerField,
      rows: filtered.slice(0, 20).map(({ cost, followers, ...row }) => row),
    };
  });