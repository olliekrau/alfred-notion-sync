# Alfred → Notion CRM Sync Webhook

**For:** Oliver working with Nyrah (550K TikTok, 55.9K Instagram, health content creator)  
**Goal:** Automate LinkedIn outreach pipeline so Oliver can close brand deals instead of logging leads manually  
**Time budget:** 6 hours/week (so this system must run as autonomously as possible)

A serverless webhook that syncs Meet Alfred events into a Notion database for pipeline management. Every Alfred event (connection sent, accepted, message sent, reply received) automatically creates or updates a lead record in Notion — so the pipeline stays live without manual logging.

## The Outreach System

**Meet Alfred handles TOFU (top-of-funnel):**
- Day 1: Connection request with personalised note to brand managers, partnerships directors, and influencer marketing leads
- Day 1 after accept: Value message introducing Nyrah's credibility (550K TikTok, 9.7% engagement, partnerships with Medicube and WaterWipes)
- Day 4: Social proof message referencing existing brand partnerships
- Day 9: Soft CTA — "open to a quick call or collaboration?"

**Oliver handles warm conversations onward:**
- Replies get manually flagged as "Warm"
- Proposals get logged as "Proposal sent"
- Closed deals get marked "Closed"
- Everything before "Replied" is 100% automated

**Target ICP:**
- Job titles: Brand Manager, Influencer Marketing Lead, Partnerships Director, Head of Marketing
- Industries: health, wellness, beauty, skincare, pharma, supplements
- Company size: 50–500 employees
- Geography: UK-first, open to EU and global

**Weekly metrics Oliver tracks:**
- Connections sent
- Connection rate (target: ~30%)
- Reply rate (target: ~8%)
- Close rate (target: ~3%)

## What This Webhook Does

- **Listens** to Meet Alfred outbound webhook POST requests
- **Deduplicates** by LinkedIn URL (finds existing leads before creating new ones)
- **Updates** Stage, Last action, Last activity date, and Replied? checkbox automatically based on the event
- **Returns 200 OK** immediately so Alfred doesn't retry
- **Syncs to** Notion database as a lightweight CRM pipeline

## Pipeline Stages (What They Mean)

| Stage | Meaning | Automated? | Oliver's Action |
|---|---|---|---|
| `Targeted` | Lead identified in research | No (manual) | Import into CRM |
| `Request sent` | Alfred sent connection request | ✅ Yes | Watch for accept |
| `Connected` | Connection accepted | ✅ Yes | Watch for message reply |
| `Messaged` | Alfred sent the sequence | ✅ Yes | Watch for reply |
| `Replied` | Someone replied to Alfred | ✅ Yes | Read and assess fit |
| `Warm` | Real interest detected | No (manual) | Schedule call or send proposal |
| `Proposal sent` | Oliver sent a collaboration offer | No (manual) | Negotiate and close |
| `Closed` | Deal closed | No (manual) | Celebrate and deliver |

Everything from `Request sent` through `Replied` is automated. Oliver's job starts at `Warm`.

## Prerequisites

You'll need:
1. A **Notion workspace** (free or paid)
2. A **Vercel account** (free tier works)
3. A **Meet Alfred account** with webhook access configured
4. **Node.js 18+** installed locally (to deploy)
5. **Nyrah's LinkedIn profile** (Alfred will reference it in outreach messages)

## Setup Steps

### Step 1: Create the Notion Database

1. Open your Notion workspace
2. Create a new database called **"Nyrah Pipeline"**
3. Add these properties with exact names and types:

| Property | Type |
|---|---|
| Name | Title |
| LinkedIn URL | URL |
| Stage | Select |
| Last action | Select |
| Date connected | Date |
| Last activity | Date |
| Company | Rich text |
| Job title | Rich text |
| Alfred campaign | Rich text |
| Replied? | Checkbox |
| Deal closed? | Checkbox |
| Notes | Rich text |

4. **Pre-populate the Stage select options** with these exact values:
   - `Targeted`
   - `Request sent`
   - `Connected`
   - `Messaged`
   - `Replied`
   - `Warm`
   - `Proposal sent`
   - `Closed`

5. **Pre-populate the Last action select options** with:
   - `Connection request sent`
   - `Connection accepted`
   - `Message sent`
   - `Reply received`

### Step 2: Get Your Notion Credentials

1. Go to **notion.com → Settings & members → Integrations**
2. Click **Create new integration**
3. Name it "Alfred Sync"
4. Go to **Secrets** tab and copy the `secret_xxxx...` token
5. Open your new "Nyrah Pipeline" database in Notion
6. Copy the 32-character ID from the browser URL (before the `?`)
   - Example URL: `https://www.notion.so/olliekrau/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx?v=xxx`
   - Copy: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Step 3: Set Up Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your credentials:
   ```
   NOTION_TOKEN=secret_abc123...
   NOTION_DATABASE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   WEBHOOK_SECRET=my_secure_webhook_key
   ```

### Step 4: Deploy to Vercel

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install Vercel CLI (if you don't have it):
   ```bash
   npm install -g vercel
   ```

3. Deploy:
   ```bash
   vercel deploy --prod
   ```

   Vercel will prompt you to create a project if you don't have one. Follow the prompts.

4. Copy the production URL (e.g., `https://alfred-notion-sync.vercel.app`)

### Step 5: Configure Meet Alfred Webhook

1. Log in to **Meet Alfred**
2. Go to **Settings → Integrations → Webhooks**
3. Click **Add Webhook**
4. Set URL to: `https://your-project.vercel.app/api/webhook`
5. Set **Event types** to: `connection_sent`, `connection_accepted`, `message_sent`, `reply_received`
6. (Optional) Set Secret to the same value as your `WEBHOOK_SECRET` in `.env`
7. Save

## How It Works

**Event Flow:**

```
Meet Alfred fires event
    ↓
POST to your webhook with JSON body
    ↓
Webhook parses event and lead data
    ↓
Search Notion database for matching LinkedIn URL
    ↓
IF found → update existing page (Stage, Last action, date, Replied?)
IF not found → create new page with all fields
    ↓
Return 200 OK to Alfred (no retries)
```

**Event → Notion Mapping:**

| Alfred Event | Stage | Last Action | Replied? |
|---|---|---|---|
| `connection_sent` | Request sent | Connection request sent | ❌ |
| `connection_accepted` | Connected | Connection accepted | ❌ |
| `message_sent` | Messaged | Message sent | ❌ |
| `reply_received` | Replied | Reply received | ✅ |

**Date Fields:**
- `Date connected` is set to today when a new lead is created
- `Last activity` is always set to today whenever ANY event occurs
- These help you see which leads are warm vs. stale

## Testing

1. Manually trigger an Alfred action (send a connection request)
2. Check your Notion database — the lead should appear within 5 seconds
3. Trigger another action on the same lead — the existing page should update (Stage changes, Last activity updates)
4. Look in Vercel logs if something doesn't sync:
   ```bash
   vercel logs alfred-notion-sync
   ```

## Troubleshooting

**Lead doesn't appear:**
- Check your Notion token is valid (Settings → Integrations → copied secret?)
- Check your database ID is correct (32-character string, not the full URL)
- Check Vercel logs: `vercel logs alfred-notion-sync`

**"Invalid JSON" error:**
- Verify Alfred is sending valid JSON in the webhook payload

**Notion API error:**
- Verify the database properties match exactly (names and types)
- Make sure the integration has access to the database (click ••• on database → Connections → Add connection)

**Existing leads aren't updating:**
- Verify the LinkedIn URL in Notion exactly matches what Alfred sends
- Check that the `Stage` and `Last action` select options exist in your Notion database

## File Structure

```
alfred-notion-sync/
├── api/
│   └── webhook.js          ← Main handler (serverless function)
├── .env                    ← Your secrets (not committed)
├── .env.example            ← Template for .env
├── .gitignore              ← Ignores .env and node_modules
├── package.json            ← Dependencies
├── vercel.json             ← Routing config
└── README.md               ← This file
```

## Webhook URL

Once deployed, your webhook is available at:

```
https://your-project.vercel.app/api/webhook
```

Paste this into Meet Alfred under **Settings → Integrations → Webhooks**.

## Future Enhancements

Potential additions (not in MVP):
- Webhook signature verification
- Rate limiting
- Batch upserts for high-volume scenarios
- Tags or labels from Alfred campaign names
- Automatic deal closing based on date ranges
- Slack notifications for warm replies

## Support

If the webhook fails:
1. Check Vercel logs: `vercel logs alfred-notion-sync`
2. Verify environment variables are set in Vercel Dashboard
3. Test the endpoint with `curl`:
   ```bash
   curl -X POST https://your-project.vercel.app/api/webhook \
     -H "Content-Type: application/json" \
     -d '{
       "event": "connection_sent",
       "lead_name": "Test Person",
       "linkedin_url": "https://linkedin.com/in/testperson",
       "company": "Test Co",
       "title": "Test Title",
       "campaign": "Test Campaign",
       "timestamp": "2026-05-17T10:30:00Z"
     }'
   ```

---

## Definition of Done

✅ **The system is working when:**

1. **New leads appear automatically** — Alfred sends a connection request, and a new Notion record is created within 5 seconds with all fields populated (Name, Company, Title, Campaign, LinkedIn URL)
2. **Existing leads update automatically** — Alfred sends a follow-up message to the same lead, and the existing Notion record updates (Stage changes, Last action updates, Last activity date changes to today)
3. **Deduplication works** — No duplicate records. If Alfred contacts Jane Smith at Company A twice, there's only one Notion page for Jane, and it's updated, not duplicated
4. **Replied? checkbox auto-checks** — When Alfred receives a reply, the Replied? checkbox is automatically set to true, and Stage changes to "Replied"
5. **No manual CRM entry needed for TOFU** — Oliver doesn't touch Notion for connection requests, accepts, or message sends. The pipeline updates itself
6. **Oliver can track metrics** — He opens Notion, filters by date, and can see: connections sent, connection rate, reply rate — all sourced from the automated fields
7. **Errors are logged, not silent** — If something breaks (invalid Notion token, API error), it shows in Vercel logs so you can debug quickly
8. **No loss of data** — Webhook always returns 200 OK to Alfred, even if Notion fails. Failed syncs are logged so you can retry manually if needed

---

**Deployed:** May 2026  
**Owner:** Oliver  
**Status:** Ready to sync
