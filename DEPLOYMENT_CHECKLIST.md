# Deployment Checklist

**Project:** Alfred → Notion CRM for Nyrah's LinkedIn outreach  
**Owner:** Oliver  
**Status:** [ ] Not started | [ ] In progress | [x] Ready to deploy

---

## Phase 1: Notion Setup (15 min)

**Create the CRM database:**
- [ ] Open Notion workspace
- [ ] Create a new database called **"Nyrah Pipeline"**
- [ ] Add these properties with exact names and types:
  - [ ] Name (Title)
  - [ ] LinkedIn URL (URL) — *this is the deduplication key*
  - [ ] Stage (Select)
  - [ ] Last action (Select)
  - [ ] Date connected (Date)
  - [ ] Last activity (Date)
  - [ ] Company (Rich text)
  - [ ] Job title (Rich text)
  - [ ] Alfred campaign (Rich text)
  - [ ] Replied? (Checkbox)
  - [ ] Deal closed? (Checkbox)
  - [ ] Notes (Rich text)

**Pre-populate select options:**
- [ ] Stage options: `Targeted`, `Request sent`, `Connected`, `Messaged`, `Replied`, `Warm`, `Proposal sent`, `Closed`
- [ ] Last action options: `Connection request sent`, `Connection accepted`, `Message sent`, `Reply received`

**Get your credentials:**
- [ ] Go to notion.com → Settings & members → Integrations
- [ ] Create a new integration called "Alfred Sync"
- [ ] Copy the `secret_xxxxx...` token to a safe place
- [ ] Open your "Nyrah Pipeline" database in the browser
- [ ] Copy the 32-character database ID from the URL (before the `?`)

---

## Phase 2: Code Setup (5 min)

**Check you have these files:**
- [ ] `api/webhook.js` — webhook handler (already created)
- [ ] `package.json` — dependencies (already created)
- [ ] `vercel.json` — routing (already created)
- [ ] `.env.example` — template (already created)
- [ ] `.gitignore` — security (already created)
- [ ] `README.md` — docs (already created)

**Set up environment:**
- [ ] Copy `.env.example` to `.env`
- [ ] Add NOTION_TOKEN: `secret_xxxxx...` (from Notion step above)
- [ ] Add NOTION_DATABASE_ID: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` (from Notion step above)
- [ ] Add WEBHOOK_SECRET: any string (e.g., `my_secure_webhook_key_2026`)
- [ ] Save `.env` (do NOT commit this file)

---

## Phase 3: Deploy to Vercel (10 min)

**Install and deploy:**
- [ ] Open terminal in the project directory
- [ ] Run `npm install` (installs @notionhq/client)
- [ ] Install Vercel CLI: `npm install -g vercel`
- [ ] Run `vercel deploy --prod`
- [ ] Follow prompts (create project if needed)
- [ ] Copy the production URL (e.g., `https://alfred-notion-sync.vercel.app`)

**Verify deployment:**
- [ ] Open the URL in browser — you should see a blank page or 404 (that's correct)
- [ ] Test the webhook endpoint: `https://your-project.vercel.app/api/webhook`
  - Should return `405 Method not allowed` (because we're testing GET, not POST)

---

## Phase 4: Connect Meet Alfred (5 min)

**Wire up the webhook:**
- [ ] Log into Meet Alfred
- [ ] Go to Settings → Integrations → Webhooks
- [ ] Click "Add Webhook"
- [ ] Set URL to: `https://your-project.vercel.app/api/webhook` (from Phase 3)
- [ ] Set Event types: `connection_sent`, `connection_accepted`, `message_sent`, `reply_received`
- [ ] (Optional) Set Secret to the same value as your WEBHOOK_SECRET in `.env`
- [ ] Save

---

## Phase 5: Test (5 min)

**Trigger a manual Alfred action:**
- [ ] In Meet Alfred, manually send a connection request to any contact
- [ ] Wait 5 seconds
- [ ] Open your "Nyrah Pipeline" database in Notion
- [ ] Check:
  - [ ] A new record appears with the person's name
  - [ ] LinkedIn URL is populated
  - [ ] Stage is `Request sent`
  - [ ] Last action is `Connection request sent`
  - [ ] Date connected is today
  - [ ] Company and Job title are populated

**Test an update:**
- [ ] Manually send a message in Alfred to the same contact
- [ ] Wait 5 seconds
- [ ] Refresh Notion
- [ ] Check:
  - [ ] The existing record updated (no duplicate)
  - [ ] Stage changed to `Messaged`
  - [ ] Last action changed to `Message sent`
  - [ ] Last activity date is today

**Test deduplication:**
- [ ] Trigger another action on that same person (or simulate a reply)
- [ ] Verify the existing record updates, not duplicates

---

## Phase 6: Validation (2 min)

**Check the webhook is working end-to-end:**
- [ ] Notion database has records
- [ ] Stage and Last action match the Alfred events
- [ ] No duplicates
- [ ] Replied? checkbox is false for all sent events
- [ ] All required fields are populated

**Check for errors:**
- [ ] Run `vercel logs alfred-notion-sync` and confirm no errors
- [ ] If there are errors, check:
  - [ ] NOTION_TOKEN is valid (Settings → Integrations → check the secret)
  - [ ] NOTION_DATABASE_ID is correct (32 characters, no special chars)
  - [ ] Integration has access to database (Notion database → ••• → Connections → add integration)

---

## Phase 7: Handoff to Oliver (2 min)

**Tell Oliver:**
- [ ] The webhook is live and listening for Alfred events
- [ ] New leads will appear in Notion automatically
- [ ] He doesn't need to log TOFU actions (Request sent, Connected, Messaged, Replied)
- [ ] He only touches Notion manually for Warm, Proposal sent, and Closed
- [ ] He can run reports by filtering Notion by date to see weekly metrics

**Give Oliver:**
- [ ] The Notion database link
- [ ] The Vercel project URL (for monitoring logs if needed)
- [ ] Instructions: if a lead doesn't sync, check Vercel logs first

---

## Success Criteria

✅ **You're done when:**
- [ ] A new lead from Alfred appears in Notion within 5 seconds
- [ ] The same lead updates (not duplicates) when Alfred sends another action
- [ ] Stage and Last action fields match the Alfred event
- [ ] Replied? checkbox ticks itself when there's a reply
- [ ] Vercel logs show no errors
- [ ] Oliver can open Notion and see his pipeline without logging anything manually

---

**Deployed on:** [DATE]  
**Deployed by:** [YOUR NAME]  
**Time to deploy:** _____ minutes  
**Any blockers?** ___________
