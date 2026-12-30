# sandbox

Irma's experiments, at sandbox.irmahs.dev. The code is public; the site opens only for the admins of irmahs.dev, and nothing links to it.

To add one, see [`experiments/README.md`](experiments/README.md).

## Running it

Needs Node 22.18 or newer, and Docker for `npm run dev`.

```bash
npm install
npm run dev   # http://localhost:3000
```

## Rules

- No API keys, no personal data: the repo is public.
- An experiment that grows up moves to its own repo and subdomain.

## First deploy

1. Cloudflare: `A` and `AAAA` records for `sandbox` to the server, **Proxied**.
2. On the server, as admin: `sudo mkdir /srv/sandbox && sudo chown deploy:deploy /srv/sandbox`.
3. Merge the `sandbox.irmahs.dev` block in irmahs-labs/proxy. It reuses Alma Housila's admin list, so `APP_ACCESS` doesn't change.

The deploy secrets come from the organisation, as for every public repo. After that, every merge to `main` deploys.
