# PAWIN Card Style

This guide documents the dark slate-gradient card treatment currently used across PAWIN. It is intended for future UI work so new cards can match the existing site rather than introducing a separate visual language.

## Design goals

- Blend into the site's dark slate (`slate-900`) background while remaining distinct from it.
- Use a subtle top border and vertical gradient instead of a heavy all-around border.
- Keep shadows quiet by default and increase them on hover.
- Use a small upward hover movement to make interactive cards feel responsive.
- Keep content readable with slate-white headings and slate-gray body text.
- Preserve responsive padding and accessible focus styling for interactive elements.

## Core card treatment

Use this base class list for ordinary content cards:

```tsx
const cardClassName =
  "rounded-lg border-t border-slate-700 " +
  "bg-gradient-to-b from-slate-800/70 to-slate-800/20 " +
  "p-5 shadow-sm " +
  "transition-all duration-300 " +
  "hover:-translate-y-1 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md " +
  "sm:p-7";
```

Or inline:

```tsx
<article className="rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md sm:p-7">
  <h3 className="text-lg font-semibold text-slate-100">Card title</h3>
  <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
    Card description goes here.
  </p>
</article>
```

### Class meanings

| Class | Purpose |
|---|---|
| `rounded-lg` | Consistent, softly rounded card corners. |
| `border-t border-slate-700` | Subtle top edge that gives the card definition without a strong full border. |
| `bg-gradient-to-b from-slate-800/70 to-slate-800/20` | Low-contrast vertical gradient that layers over the `slate-900` page background. |
| `p-5 sm:p-7` | Comfortable mobile padding with more room on larger screens. |
| `shadow-sm` | Quiet resting shadow. |
| `transition-all duration-300` | Smooth background, transform, and shadow changes. |
| `hover:-translate-y-1` | Small lift on pointer hover. |
| `hover:from-slate-800 hover:to-slate-800/40` | Slightly brighter gradient on hover. |
| `hover:shadow-md` | Modestly stronger shadow on hover. |

Use `hover:-translate-y-2` for larger feature cards, as used in the audience and About cards. Prefer `-translate-y-1` for compact cards and cards inside a dense row.

## Content patterns

### Text card

```tsx
<article className="rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md sm:p-7">
  <h3 className="mb-2 text-base font-semibold leading-tight text-slate-100 md:text-lg">
    For Innovators
  </h3>
  <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
    Bring your vision to life with funding, mentorship, and community.
  </p>
</article>
```

### Card with an icon

```tsx
<article className="flex h-full flex-col rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md md:p-7">
  <div className="mb-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-700/70 text-[#ffae1f]">
    {icon}
  </div>
  <h3 className="mb-2 text-base font-semibold leading-tight text-slate-100 md:text-lg">
    Our Mission
  </h3>
  <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
    Supporting text belongs here.
  </p>
</article>
```

The icon treatment is a 56px circular slate surface with the site's amber accent (`#ffae1f`). Keep the icon decorative when the heading already conveys its meaning; otherwise provide an accessible label.

### Clickable card or social button

Keep the visual treatment and add keyboard-visible focus. Links that open external sites should retain `target="_blank"` with `rel="noopener noreferrer"`.

```tsx
<a
  href="https://example.com"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Visit our social profile"
  className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-gradient-to-b from-slate-700/70 to-slate-800/40 text-slate-300 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#ffae1f]/50 hover:from-slate-700 hover:to-slate-700/70 hover:text-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffae1f]"
>
  <SocialIcon className="h-5 w-5" />
</a>
```

Small round controls (such as social links) use a slightly brighter slate gradient than content cards, a one-pixel border, and a focus ring. They should not inherit the full card padding or card dimensions.

### Metric card

For stats, keep the same card surface but center the content and emphasize the value with the PAWIN amber-to-coral gradient:

```tsx
<div className="flex min-h-[140px] w-full flex-col items-center justify-center rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md md:min-h-[160px] md:p-7">
  <div className="mb-1 bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] bg-clip-text text-3xl font-bold tracking-tighter text-transparent md:mb-2 md:text-5xl">
    {value}
  </div>
  <span className="text-center text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 md:text-sm md:tracking-[0.2em]">
    {label}
  </span>
</div>
```

### Event card states

Community meetup cards use the same gradient foundation, with state-specific borders:

```tsx
const eventCardClass = passed
  ? "border-slate-700 from-slate-800/70 to-slate-800/20 opacity-60 blur-[1.5px] grayscale " +
    "transition-[filter,opacity,transform,box-shadow] hover:from-slate-800 hover:to-slate-800/40 " +
    "hover:opacity-90 hover:blur-0 hover:grayscale-0"
  : "border-amber-500/60 from-slate-800/80 to-slate-800/30 " +
    "hover:border-amber-400 hover:from-slate-800 hover:to-slate-800/50";

<article
  className={`relative rounded-lg border-t bg-gradient-to-b p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6 ${eventCardClass}`}
>
  {/* Date, title, description, optional image, and map link */}
</article>
```

Do not communicate past/upcoming status only through color; keep the date and content visible and preserve the event's location link. Past-event blur should be modest and clear on hover so the information remains available.

## Where this style is used

- Audience cards: `src/components/Nexus.tsx`
- Mission, Vision, and Values cards: `src/components/About.tsx`
- Current Trajectory statistic cards: `src/components/Stats.tsx`
- Contact Information, Follow Our Journey, and message form surfaces: `src/components/Contact.tsx`
- Review cards: `src/components/ui/testimonial-card.tsx`
- Community event cards: `src/components/ui/community-event-timeline.tsx`
- Footer social controls: `src/components/Footer.tsx`

Some surfaces intentionally vary the base treatment: stats center content and set minimum heights; testimonials have fixed responsive widths; social controls are circular; upcoming event cards use an amber top border. Keep these differences when applying the style to a new component.

## Clear implementation prompt

Copy and adapt this prompt when asking an engineer or coding assistant to style another PAWIN surface:

> Apply PAWIN's existing dark slate-gradient card style to **[name the component or exact UI section]**. First inspect the target component and its surrounding styles. Preserve its existing content, data flow, links, event/form behavior, accessibility, and responsive layout; only adjust the presentation needed to match the established card design.
>
> Use a `slate-900` page background and cards with `rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20`, `p-5 sm:p-7`, and a subtle `shadow-sm`. Add `transition-all duration-300` and a restrained hover treatment: `hover:-translate-y-1 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md`. Use slate-white headings (`text-slate-100`) and readable slate-gray body copy (`text-slate-300`). Use the PAWIN amber accent `#ffae1f` for icons, selected states, and focus rings.
>
> Adapt the layout for the content rather than forcing every card to be identical: center statistic values, keep event links and date states intact, use responsive card widths, and retain the established circular icon/social-button variants where relevant. Include `focus-visible` styles for interactive elements, do not remove keyboard access, and respect reduced-motion preferences. Avoid changing unrelated behavior or adding dependencies.
>
> After editing, inspect the diff, run the smallest relevant diagnostics/build available, and report which files changed and whether validation passed.

## Consistency checklist

- [ ] The surrounding surface uses the site's dark slate background.
- [ ] The card has the subtle vertical slate gradient and top border.
- [ ] Default shadow is quiet; hover shadow and lift are restrained.
- [ ] Text contrast remains readable, including muted labels.
- [ ] Small screens retain usable padding, width, and text wrapping.
- [ ] Interactive cards and buttons show keyboard focus.
- [ ] Existing behaviors, data, destinations, and accessibility labels remain unchanged.
- [ ] Any state-specific appearance (past event, selected, disabled) remains distinguishable.
