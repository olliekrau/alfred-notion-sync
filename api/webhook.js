import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const DATABASE_ID = process.env.NOTION_DATABASE_ID;

const EVENT_MAP = {
  connection_sent:     { stage: "Request sent",  lastAction: "Connection request sent", replied: false },
  connection_accepted: { stage: "Connected",      lastAction: "Connection accepted",     replied: false },
  message_sent:        { stage: "Messaged",       lastAction: "Message sent",            replied: false },
  reply_received:      { stage: "Replied",        lastAction: "Reply received",          replied: true  },
};

async function findLeadByLinkedIn(url) {
  const res = await notion.databases.query({
    database_id: DATABASE_ID,
    filter: { property: "LinkedIn URL", url: { equals: url } },
  });
  return res.results[0] || null;
}

function buildProperties(data, mapping, isNew) {
  const today = new Date().toISOString().split("T")[0];
  const props = {
    "Stage":         { select: { name: mapping.stage } },
    "Last action":   { select: { name: mapping.lastAction } },
    "Last activity": { date: { start: today } },
    "Replied?":      { checkbox: mapping.replied },
    "Alfred campaign": { rich_text: [{ text: { content: data.campaign || "" } }] },
  };

  if (isNew) {
    props["Name"]          = { title: [{ text: { content: data.lead_name || "Unknown" } }] };
    props["LinkedIn URL"]  = { url: data.linkedin_url || null };
    props["Company"]       = { rich_text: [{ text: { content: data.company || "" } }] };
    props["Job title"]     = { rich_text: [{ text: { content: data.title || "" } }] };
    props["Date connected"] = { date: { start: today } };
    props["Replied?"]      = { checkbox: false };
    props["Deal closed?"]  = { checkbox: false };
  }

  return props;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON" });
    }
  }

  const { event, linkedin_url } = body;
  const mapping = EVENT_MAP[event];

  if (!mapping) {
    return res.status(200).json({ ok: true, skipped: "unknown event" });
  }

  if (!linkedin_url) {
    return res.status(400).json({ error: "Missing linkedin_url" });
  }

  try {
    const existing = await findLeadByLinkedIn(linkedin_url);

    if (existing) {
      await notion.pages.update({
        page_id: existing.id,
        properties: buildProperties(body, mapping, false),
      });
    } else {
      await notion.pages.create({
        parent: { database_id: DATABASE_ID },
        properties: buildProperties(body, mapping, true),
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
