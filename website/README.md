This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Authentication and Django

Authentication is handled by Clerk. Configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
and `CLERK_SECRET_KEY` in the website environment. Set `NEXT_PUBLIC_APP_URL` to
the deployed website URL for Stripe donation return links; it defaults to
`http://localhost:3000`.

For the production deployment at `educatorhackathon.vercel.app`, configure the
Clerk production instance's Frontend API proxy URL as
`https://educatorhackathon.vercel.app/__clerk/` in Clerk Dashboard → Domains.
The Next.js proxy route is enabled for that host. The production build uses this
proxy URL automatically; `NEXT_PUBLIC_CLERK_PROXY_URL` can override it when
needed. In Vercel, set production-scope Clerk keys from the production instance
(`pk_live_...` and `sk_live_...`), then redeploy. Do not add DNS records for
`vercel.app`.

Clerk's shared `accounts.dev` email infrastructure can deliver email-code
sign-in, signup verification, and password-reset codes. Enable the corresponding
email-code options in the Clerk instance's authentication settings. Custom
email templates, email-link authentication, and app or organization invitations
require a custom domain and its associated email configuration.

After signup, the website syncs the Clerk user to Django through a server action.
Set `NEXT_PUBLIC_API_URL` to the Django server's base URL (for example,
`http://127.0.0.1:8000`). Configure the same `JWT_SECRET` (at least 32 bytes)
in both the website and Django environments. The website signs a short-lived
HS256 JWT containing the Clerk user ID and email; Django verifies it with PyJWT.

### Clerk webhooks

Configure Clerk to send webhooks to
`https://<your-website-host>/api/webhooks/clerk` and subscribe to `user.created`,
`user.updated`, and `user.deleted`. Set `CLERK_WEBHOOK_SIGNING_SECRET` in the
website environment to the signing secret Clerk provides. Set the same random
`DJANGO_WEBHOOK_FORWARD_SECRET` (at least 32 characters) in both the website and
Django environments. Next.js verifies Clerk's signature, then forwards the
verified event to Django, which applies the database update.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
