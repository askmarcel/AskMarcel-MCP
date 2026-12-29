// Zendesk webhook -> AskMarcel REST v2 -> internal note on the ticket.
// Node 20+, no dependency. Run: node examples/zendesk-middleware.mjs
//
// Zendesk side: Admin Center > Apps and integrations > Webhooks. Create a POST
// webhook to this server, called by a trigger when the "error code" field is set, with this JSON body:
//   { "ticket_id": "{{ticket.id}}",
//     "brand": "{{ticket.ticket_field_<BRAND_FIELD_ID>}}",
//     "model": "{{ticket.ticket_field_<MODEL_FIELD_ID>}}",
//     "error_code": "{{ticket.ticket_field_<CODE_FIELD_ID>}}" }
//
// AskMarcel is not affiliated with Zendesk. Notes stay internal (public: false).
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const ASKMARCEL = "https://api.askmarcel.app/v2";
const env = process.env;

async function askmarcel(path, body, fetchImpl) {
  const res = await fetchImpl(`${ASKMARCEL}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.ASKMARCEL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`AskMarcel ${path} returned ${res.status}`);
  return res.json();
}

/** Turns a lookup response into an internal note and a routing tag. */
export function toNote(lookup) {
  if (lookup.status === "emergency") {
    return {
      tag: "askmarcel_emergency",
      body: ["Danger reported. Stop, do not give handling instructions, escalate now.", lookup.abstention?.message]
        .filter(Boolean)
        .join("\n\n"),
    };
  }
  // Anything but a sourced answer is an abstention: never guess for the agent.
  if (lookup.status !== "found" || !lookup.interpretation_allowed) {
    const reason = lookup.status === "found" ? "source not validated for this model" : lookup.status;
    return {
      tag: "askmarcel_tier2",
      body: `No usable manufacturer answer (${reason}). Ask for a photo of the rating plate or escalate to tier 2.`,
    };
  }
  const steps = lookup.steps
    .map((s) => `${s.order}. ${s.text}${s.safety ? ` [Safety: ${s.safety}]` : ""}`)
    .join("\n");
  const page = lookup.source.page_start ? `, p. ${lookup.source.page_start}` : "";
  return {
    tag: "askmarcel_sourced",
    body: `${lookup.diagnostic}\n\n${steps}\n\nSource: ${lookup.source.doc_title}${page}`,
  };
}

export async function handleTicket(ticket, fetchImpl = fetch) {
  const { brand, model, error_code } = ticket;
  // Free call: exact SKU or alias only, never a product range.
  // Without brand and model, the lookup answers "equipment_required".
  const sku =
    brand && model ? await askmarcel("/equipment/resolve", { brand, model }, fetchImpl) : {};
  const lookup = await askmarcel(
    "/lookups",
    sku.model_id
      ? { model_id: sku.model_id, error_code }
      : { brand: brand || undefined, model: model || undefined, error_code },
    fetchImpl,
  );
  const note = toNote(lookup);

  const id = encodeURIComponent(ticket.ticket_id);
  const auth = Buffer.from(`${env.ZENDESK_EMAIL}/token:${env.ZENDESK_API_TOKEN}`).toString("base64");
  const zendesk = (path, body) =>
    fetchImpl(`https://${env.ZENDESK_SUBDOMAIN}.zendesk.com/api/v2/tickets/${id}${path}`, {
      method: "PUT",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((res) => {
      if (!res.ok) throw new Error(`Zendesk returned ${res.status}`);
    });
  await zendesk(".json", { ticket: { comment: { body: note.body, public: false } } });
  // Separate endpoint: adds the tag without replacing the existing ones.
  await zendesk("/tags.json", { tags: [note.tag] });
  return note;
}

/** Zendesk signs `timestamp + raw body` with the webhook secret (HMAC-SHA256, base64). */
export function isSigned(headers, rawBody, secret) {
  const sent = Buffer.from(headers["x-zendesk-webhook-signature"] ?? "", "base64");
  const expected = createHmac("sha256", secret)
    .update((headers["x-zendesk-webhook-signature-timestamp"] ?? "") + rawBody)
    .digest();
  return sent.length === expected.length && timingSafeEqual(sent, expected);
}

/** Rejects replayed requests: the signed timestamp must be less than 5 minutes old. */
export function isFresh(headers, now = Date.now()) {
  const sentAt = Date.parse(headers["x-zendesk-webhook-signature-timestamp"] ?? "");
  return Math.abs(now - sentAt) < 5 * 60 * 1000;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const name of [
    "ASKMARCEL_API_KEY",
    "ZENDESK_SUBDOMAIN",
    "ZENDESK_EMAIL",
    "ZENDESK_API_TOKEN",
    "ZENDESK_WEBHOOK_SECRET",
  ]) {
    if (!env[name]) throw new Error(`Missing environment variable: ${name}`);
  }
  createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req.setEncoding("utf8")) {
      raw += chunk;
      if (raw.length > 10_000) {
        res.writeHead(413).end();
        req.destroy();
        return;
      }
    }
    if (
      req.method !== "POST" ||
      !isSigned(req.headers, raw, env.ZENDESK_WEBHOOK_SECRET) ||
      !isFresh(req.headers)
    ) {
      res.writeHead(401).end();
      return;
    }
    try {
      const note = await handleTicket(JSON.parse(raw));
      res.writeHead(200).end(note.tag);
    } catch (error) {
      console.error(error.message);
      res.writeHead(502).end();
    }
  }).listen(Number(env.PORT ?? 8787));
}
