# Design reference

Values inspected from the Figma file "AK - Developer Test". Colors and fonts are already
tokens in `src/app/globals.css`; this file is the reference for the rest.

## Fonts

| Font                       | Use                       | Tailwind class        |
| -------------------------- | ------------------------- | --------------------- |
| Montserrat 400/500/600/700 | All text                  | `font-sans` (default) |
| Rozha One 400              | Prices, cake size numbers | `font-display`        |

## Colors

| Figma style      | Hex       | Token                              | Used for                                                                  |
| ---------------- | --------- | ---------------------------------- | ------------------------------------------------------------------------- |
| army-green       | `#3F4B1F` | `primary`                          | Navbar bg, primary button bg, badge bg, selected size option border (2px) |
| raisin-black     | `#211D1F` | `foreground`                       | Main text (often 60 to 78% opacity)                                       |
| philippine-brown | `#661419` | `price`                            | Prices, cake size numbers                                                 |
| white            | `#FFFFFF` | `primary-foreground`, `background` | Text on green, quantity panel                                             |
| #333333 at 60%   |           | `option-border`                    | Size option border, default (1px dashed, dash 4 4)                        |

Not inspected yet (check in phase 1): footer background (looks dark, maybe raisin-black) and
the cream paper texture on the page background (Figma layer "BG").

## Typography (size / line height in px)

| Style                                              | Font           | Size / LH | Notes                                     |
| -------------------------------------------------- | -------------- | --------- | ----------------------------------------- |
| Product title                                      | Montserrat 700 | 24 / 32   | Uppercase                                 |
| Price                                              | Rozha One      | 30 / 32   |                                           |
| Section label (CAKE SIZE, ADD CAKE WORDING, TERMS) | Montserrat 600 | 16 / 24   | Uppercase                                 |
| Body / description                                 | Montserrat 400 | 14 / 20   | 70% opacity                               |
| Body medium (cm, T&C), Figma "body/14pt book"      | Montserrat 500 | 14 / 20   |                                           |
| Hint (Optional • max. 50 characters)               | Montserrat 400 | 14 / 20   | 60% opacity                               |
| Button                                             | Montserrat 700 | 14 / 20   | Uppercase, padding 14px 24px, height 48px |
| Nav link                                           | Montserrat 700 | 12 / 16   | Uppercase, white                          |
| Badge                                              | Montserrat 500 | 12 / 12   | White, padding 6px 8px                    |
| Size number                                        | Rozha One      | 32 / 24   |                                           |

## Layout

- Desktop frame 1440px, content width 1200px.
- Navbar: height 72px, padding 12px 40px, gap 24px.
- Size option card: height 80px, padding 16px 24px.
