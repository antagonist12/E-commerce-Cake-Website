import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * The mobile menu panel (not in Figma): green gradient, a faint logo in the corner, rows as
 * light glass cards with an icon circle. See DESIGN.md "Mobile menu".
 */
export const styles = defineStyles({
  trigger:
    "size-10 rounded-full transition-colors hover:bg-primary-foreground/10 hover:opacity-100",
  triggerIcon: "size-6",
  title: "sr-only",
  list: "flex flex-col gap-2",
  rowIcon: "flex size-10 shrink-0 items-center justify-center rounded-full [&_svg]:size-5",
  avatar:
    "flex size-12 shrink-0 items-center justify-center rounded-full text-base font-bold uppercase",
  accountName: "truncate text-base font-bold",
  accountEmail: "truncate text-xs",
  contactIcon: "size-4 shrink-0",
  panel:
    "w-[88%] gap-0 overflow-hidden rounded-l-3xl border-none bg-[linear-gradient(165deg,var(--primary),color-mix(in_oklch,var(--primary),black_45%))] p-0 text-primary-foreground [--ring:var(--primary-foreground)] sm:max-w-sm",
  header: "flex items-center justify-between px-5 pt-5 pb-4",
  logo: "block aspect-[136/48] h-9 bg-primary-foreground mask-[url(/images/logo-union-bakery-white.svg)] mask-contain mask-left mask-no-repeat",
  close:
    "flex size-10 items-center justify-center rounded-full text-primary-foreground transition-colors hover:bg-primary-foreground/10 [&_svg]:size-6",
  body: "relative flex flex-1 flex-col gap-4 px-4 pt-3 pb-4",
  row: "flex items-center gap-4 rounded-2xl bg-primary-foreground/10 px-3 py-2.5 text-base font-bold uppercase ring-1 ring-primary-foreground/10 backdrop-blur-sm transition-colors hover:bg-primary-foreground/20",
  rowIconColors: "bg-primary-foreground/15 text-primary-foreground",
  card: "flex flex-col gap-2 rounded-3xl bg-primary-foreground/5 p-3 ring-1 ring-primary-foreground/10",
  cardHead: "flex items-center gap-3 px-1 pt-1 pb-1",
  avatarColors: "border-2 border-primary-foreground bg-transparent text-primary-foreground",
  accountNameColors: "text-primary-foreground",
  accountEmailColors: "text-primary-foreground/70",
  footer: "relative mt-auto flex flex-col gap-3 px-5 py-5 text-primary-foreground/80",
  contact: "flex items-center gap-2 text-xs font-medium transition-opacity hover:opacity-80",
  // A big faint logo at the bottom left, all of it inside the panel (also on a tablet).
  watermark:
    "pointer-events-none absolute bottom-3 left-2 aspect-[136/48] w-[92%] -rotate-6 bg-primary-foreground mask-[url(/images/logo-union-bakery-white.svg)] mask-contain mask-no-repeat opacity-[0.06]",
})
