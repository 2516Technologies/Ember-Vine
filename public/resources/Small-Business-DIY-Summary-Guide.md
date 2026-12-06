# Small Business Data Infrastructure DIY: Summary Guide

Mark Henning, 2516 Technologies · Session of December 3, 2026

## The big idea

Use a vibe coding tool to build the first version of your site, but keep your data in a real database you control. Built-in, default setups are fine for a prototype and become hard to scale, report on or move.

- **One source of truth.** Products, customers and orders live in linked tables, like spreadsheets that talk to each other. The website only presents them.
- **Plan in chat first.** Get the build prompt about 90% right in Claude before pasting it into the builder. Repeated small fixes burn tokens (the units AI tools meter) and can break things.
- **Build, then edit outside the builder.** Use it for the scaffolding, move the code to GitHub, and make later changes with Claude Code.

## The tools and costs

You can start for little, but a live store should budget for paid plans. Prices were checked December 4, 2026 and can change.

| Tool | Job | Cost |
| --- | --- | --- |
| Claude | Planning, database code, edits | About $20/month, as quoted in the session |
| Bolt (or Lovable, Base44) | First version of the site | [Free tier; Pro $25/month](https://bolt.new/pricing) |
| GitHub | Stores code and its history | Free to start |
| Cloudflare Pages or similar | Hosts the website | [Free tier](https://pages.cloudflare.com/) |
| Supabase | Database, logins, files, server functions | [Free tier; paid from $25/month](https://supabase.com/pricing) |
| Resend | Sends email from your domain | [Free up to 100/day and 3,000/month](https://resend.com/docs/knowledge-base/resend-sending-limits) |
| Stripe | Payments | [From 2.9% + 30¢ per card charge](https://stripe.com/connect/pricing) |
| Domain registrar | Your web address | About $14/year, as quoted in the session |

- Free Supabase projects [pause after a week of low activity](https://supabase.com/docs/guides/platform/free-project-pausing).
- GitHub Pages [is not allowed for running an online store](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Keep code on GitHub and host the store elsewhere.

## Build steps

Set up the foundation before building the storefront. Times in brackets point to the recording.

1. **Create accounts and a private GitHub repository** (a folder for your code). [0:03]
2. **Create a Supabase project** and run the SQL scripts Claude writes, in order. SQL is the language used to build and query databases. [0:04–0:15]
3. **Set logins and row-level security**, so each customer sees only their own records. [0:10, 0:16]
4. **Set up server functions and secrets** in Supabase for actions such as order emails. [0:19]
5. **Set up Resend** and verify your domain by adding its DNS (Domain Name System) records at your registrar. [0:22, 0:30]
6. **Upload images and video** to Supabase Storage. [0:34]
7. **Write the build prompt in Claude**, connect Supabase in the builder, then run it. [0:42–0:46]
8. **Move the code to GitHub, publish and connect your domain.** [0:51]
9. **Test sign-up, checkout and emails.** [0:52–0:57]
10. **Add payments with Stripe**, in test mode first. [0:55]
11. **Make later edits with Claude Code**, one focused change at a time. [1:05–1:12]
12. **Add connectors and reporting** (QuickBooks, marketplaces) by bringing the data into Supabase. [0:36, 0:56]

## Security essentials

Secret keys stay on the server, and every table with private data needs row-level security.

- Supabase's publishable key can sit in website code only when [row-level security and access rules are in place](https://supabase.com/docs/guides/database/secure-data).
- Supabase secret keys, Resend keys and Stripe secret keys never go in website code, GitHub or a chat. Store them as server-side secrets.
- Replace any key that has been exposed or shown on screen.
- Test with two customer accounts to confirm neither can see the other's data.
- Let Stripe handle card details. Check prices on the server, not in the browser.
- Turn on two-factor sign-in for every account.

## Q&A highlights

| Question | Short answer |
| --- | --- |
| Can I use Codex or another AI? [1:00] | Yes. The approach is the same. Watch token use. |
| Which vibe coding app? [1:03] | Personal preference. The approach carries across them. |
| Why not Shopify? [1:12] | A custom build gives more control and portability. Shopify takes less upkeep. |
| Do I need Bolt? [1:15] | No. Other design and build tools can do the first version. |
| Who keeps the site updated? [1:17] | Providers maintain their services. An AI agent can be built to check your site, with review. |
| How do I cut token costs? [1:18] | Keep requests narrow. Use open-source models for experiments and simpler tasks. |

## Questions from the chat

**Can you briefly explain what GitHub is for those who are non-technical?**

GitHub is an online filing cabinet for your website's files that remembers every version. If a change breaks something, you can go back to an earlier copy. Several people, or AI tools, can work from the same files. Hosting services can publish your site directly from it.

**Can I transfer complete ownership of the application, database and source code to a client without platform dependency?**

You can hand over control. The cleanest way is to create GitHub, Supabase, hosting, domain, email and payment accounts in the client's name from the start. At handoff, remove your access and keys, and confirm nothing relies on the builder tool's database or hosting. The client will still depend on those service providers, though code and data can be moved with some work. Put ownership of the code and designs in a written contract, and check each tool's terms.

## Next steps

Attach the **Small Business Setup Agent** file to a Claude chat and type "Start my setup." Questions go to mark@2516technologies.com.
