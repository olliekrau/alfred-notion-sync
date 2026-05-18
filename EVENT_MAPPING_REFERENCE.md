# Event Mapping Reference

**Quick lookup:** What happens when Alfred fires each event type

---

## Alfred Events → Notion Fields

When Meet Alfred sends an event, the webhook maps it to Notion fields like this:

```
Alfred Event → Stage (select) | Last action (select) | Replied? (checkbox) | Last activity (date)
```

| Alfred Event | Stage | Last action | Replied? | Last activity |
|---|---|---|---|---|
| `connection_sent` | Request sent | Connection request sent | ❌ false | Today |
| `connection_accepted` | Connected | Connection accepted | ❌ false | Today |
| `message_sent` | Messaged | Message sent | ❌ false | Today |
| `reply_received` | Replied | Reply received | ✅ true | Today |

---

## Pipeline Flow

```
Targeted (manual)
    ↓
Request sent (Alfred: connection_sent)
    ↓
Connected (Alfred: connection_accepted)
    ↓
Messaged (Alfred: message_sent)
    ↓
Replied (Alfred: reply_received)
    ↓
Warm (Oliver: manual flag)
    ↓
Proposal sent (Oliver: manual)
    ↓
Closed (Oliver: manual)
```

**Automated zones (Alfred):** Request sent → Connected → Messaged → Replied  
**Manual zones (Oliver):** Warm → Proposal sent → Closed

---

## What Each Event Means

### `connection_sent`
- **When:** Alfred sends a connection request
- **Result in Notion:** New or existing lead moves to `Request sent` stage
- **Waiting for:** Connection acceptance

### `connection_accepted`
- **When:** Someone accepts the connection request
- **Result in Notion:** Lead moves to `Connected` stage
- **Waiting for:** Message reply (Alfred will auto-message on day 1 after accept)

### `message_sent`
- **When:** Alfred sends a message (part of the 3-touch sequence: day 1, day 4, day 9)
- **Result in Notion:** Lead moves to `Messaged` stage
- **Waiting for:** Reply

### `reply_received`
- **When:** Someone replies to Alfred's message
- **Result in Notion:** Lead moves to `Replied` stage, Replied? checkbox ticks true
- **Next step:** Oliver reads the reply and decides if it's warm or spam

---

## Deduplication Logic

**Key:** LinkedIn URL

When Alfred sends an event:
1. Webhook extracts the LinkedIn URL
2. Searches Notion for an existing page where LinkedIn URL matches
3. **If found:** Update the existing page (don't create duplicate)
4. **If not found:** Create new page

**Example:**
- Day 1: Alfred sends connection to `jane-smith@linkedin.com/in/janesmith`
  - Notion: New page created for Jane Smith
- Day 4: Alfred messages the same Jane
  - Notion: **Same page updates**, Stage → Messaged, Last action → Message sent
- Day 6: Jane replies
  - Notion: **Same page updates**, Stage → Replied, Replied? → true
  
→ **Result:** One Jane Smith record, not three

---

## Notion Field Definitions

### Automated Fields (Set by Webhook)
- **Stage** — Where the lead is in the Alfred sequence
- **Last action** — What Alfred just did
- **Last activity** — Date of the most recent event (always "today" when webhook fires)
- **Replied?** — Checkbox ticked only if `reply_received` event
- **Alfred campaign** — Campaign name (pulled from Alfred payload)
- **Date connected** — Set to today when the lead is first created

### Semi-Automated Fields
- **Name** — Set when created, can be updated manually
- **LinkedIn URL** — Set when created, deduplication key (don't change this)
- **Company** — Set when created, can be updated manually
- **Job title** — Set when created, can be updated manually

### Manual Fields (Oliver Only)
- **Deal closed?** — Checkbox ticked when deal closes
- **Notes** — Oliver's notes on the lead (warm signals, call notes, etc.)

---

## Testing Events

To manually test the webhook without using Meet Alfred, send a POST request:

```bash
curl -X POST https://your-project.vercel.app/api/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "event": "connection_sent",
    "lead_name": "Test Person",
    "linkedin_url": "https://linkedin.com/in/testperson",
    "company": "Test Company",
    "title": "Test Title",
    "campaign": "Test Campaign",
    "timestamp": "2026-05-17T10:30:00Z"
  }'
```

**Expected response:** `{"ok": true}`

---

## Common Errors

| Error | Cause | Fix |
|---|---|---|
| `{"error": "Missing linkedin_url"}` | Alfred didn't send LinkedIn URL | Check Alfred webhook payload shape |
| `{"ok": true, "skipped": "unknown event"}` | Event type not in EVENT_MAP | Check event name spelling (case-sensitive) |
| `{"error": "Invalid JSON"}` | JSON body is malformed | Validate JSON syntax in Alfred payload |
| `500 Internal Server Error` | Notion API error | Check NOTION_TOKEN and NOTION_DATABASE_ID in .env |

Check Vercel logs for full error details:
```bash
vercel logs alfred-notion-sync
```

---

## Webhook Response Behavior

The webhook **always** returns `200 OK` to Alfred, even if Notion fails. This prevents Alfred from retrying (which would cause duplicates).

- **200 OK (success):** Event synced to Notion
- **200 OK (skipped):** Unknown event type (won't be synced, but Alfred won't retry)
- **200 OK (after error):** Notion API failed, but Alfred thinks it succeeded (so no retries)

→ **Important:** Check Vercel logs if you suspect a failure. 200 OK doesn't mean success; it means Alfred stopped retrying.

---

**Last updated:** May 2026  
**Version:** 1.0
