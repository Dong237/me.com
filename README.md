# Youxiang Dong Personal Site

Static personal and business website for Youxiang Dong: LLM post-training,
reasoning systems, reinforcement learning, evaluation, writing, products, and
collaboration.

## Local Development

```bash
npm run dev
```

Open `http://127.0.0.1:4173`.

## Checks

```bash
npm run check
npm run build
```

The production output is written to `dist/`.

## Deployment

This repo is dependency-free. It can be deployed as a static site to GitHub
Pages, Cloudflare Pages, Vercel, Netlify, or any static host.

The current production metadata assumes GitHub Pages at
`https://dong237.github.io/me.com/`. Build locally or in Actions and publish
`dist/`, or serve the repository root directly if you do not need the build
copy.

## Launch Notes

- Public URL metadata currently assumes `https://dong237.github.io/me.com/`.
  Update `index.html`, `robots.txt`, and `sitemap.xml` if you deploy to a custom
  domain.
- The public resume is `resume.html`. The original local PDF is private source
  material and ignored by git.
- The phone number from the resume is intentionally not published. Email,
  GitHub, and LinkedIn are used as public contact channels.
