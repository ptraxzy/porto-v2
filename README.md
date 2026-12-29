# porto-v2

Portfolio site for Muhammad Putra, live at [xputra.dev](https://xputra.dev).

React 19, TypeScript, Vite, GSAP. One editorial page: hero cover, selected
work (private systems shown as case studies, public work linked to its
repository), stack, about, contact.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Structure

- `src/components/EditorialHero.tsx` cover with portrait and name
- `src/components/EditorialSections.tsx` work, stack, about, contact
- `src/index.css` the whole design system, one file on purpose
- `public/profile-hero.jpeg` portrait used on the cover
