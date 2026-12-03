# Design reference

Values inspected from the Figma file "AK - Developer Test". Colors and fonts are already
tokens in `src/app/globals.css`; this file is the reference for the rest.

## Fonts

| Font                       | Use                                                | Tailwind class        |
| -------------------------- | -------------------------------------------------- | --------------------- |
| Montserrat 400/500/600/700 | All text                                           | `font-sans` (default) |
| Rozha One 400              | Prices, cake size numbers                          | `font-display`        |
| EB Garamond 400 italic     | Small notes (prices note, "Only available in ...") | `font-note italic`    |

## Colors

| Figma style         | Hex       | Token                              | Used for                                                                  |
| ------------------- | --------- | ---------------------------------- | ------------------------------------------------------------------------- |
| army-green          | `#3F4B1F` | `primary`                          | Navbar bg, primary button bg, badge bg, selected size option border (2px) |
| raisin-black        | `#211D1F` | `foreground`                       | Main text (often 60 to 78% opacity)                                       |
| philippine-brown    | `#661419` | `price`                            | Prices, cake size numbers                                                 |
| white               | `#FFFFFF` | `primary-foreground`, `background` | Text on green, quantity panel                                             |
| #333333 at 60%      |           | `option-border`                    | Size option border, default (1px dashed, dash 4 4)                        |
| raisin-black        | `#211D1F` | `footer`                           | Footer background (confirmed in Figma)                                    |
| white               | `#FFFFFF` | `footer-foreground`                | Footer links                                                              |
| white at 60%        |           | `footer-muted`                     | Footer column headings, "WA." / "E." prefixes, copyright                  |
| white at 20%        |           | `footer-border`                    | Line above the copyright                                                  |
| raisin-black at 40% |           | `divider`                          | Solid lines between product detail sections                               |
| army-green, dark    | `#2F3916` | `breadcrumb`                       | Breadcrumb bar under the navbar (product detail)                          |

**Page background:** Figma layer "BG" is a paper texture image at 20% opacity over white.
The 20% is baked into `public/images/paper-texture.jpg` and set on `body` through the
`--page-texture` token.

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

- Desktop frame 1440px (`max-w-page`). Product detail content width 1200px.
- Navbar: height 72px, padding 12px 40px, gap 24px.
- Size option card: height 80px, padding 16px 24px.

## Home page (desktop, Figma frame "Home" 1440 x 3111)

| Section                 | Size / position                                                         | Notes                                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navbar                  | 72px tall, padding 12px 40px, gap 24px                                  | Transparent over the hero on Home. Logo 136 x 48 (white SVG)                                                                                       |
| Hero                    | 1440 x 780                                                              | Headline Montserrat 700 30/40 uppercase, white, at left 841 / top 556, width 413. Two blurred black ellipses (blur 300) behind navbar and headline |
| Our Signature Cakes     | starts 80px below hero, padding 0 40px, gap 24px                        | Title 30/40 bold uppercase, "SHOP NOW" 14/20 bold green. 3 cards, image 437 x 437, gap 24px, 16px to name/price                                    |
| Product card            | name Montserrat 600 16/24 uppercase, price Rozha One 20                 | Badge top 16px, sticks out 8px on the right, 12/12 medium, padding 6px 8px                                                                         |
| Union made is well made | 1440 x 660 image                                                        | Text at left 40, 48px from bottom, width 628, gap 8px. Title 24/32 bold, body 14/20, both white                                                    |
| Group Order             | text block 438px wide at left 80, centered; image 668 x 534 at right 40 | Green wordmark 162 x 32, gap 16px, title 30/32 bold, body 14/20 at 70%, button 40px tall, padding 0 16px                                           |
| Footer                  | padding 60px 40px, 4 equal columns, gap 24px                            | Heading 12/16 at 60%, links 14/20 bold, gap 8px. Copyright bar 48px, 12/16                                                                         |
| Spacing                 | 80px between every section and before the footer                        |                                                                                                                                                    |

Values marked in the code with "Figma:" were read from the Figma properties panel. Font sizes
for the card, footer and Group Order text were measured from a 2x export, because the
view-only file does not show text styles for every layer.

### Home on mobile (Figma frame 360, node 98:1018)

Mobile layout below Tailwind `lg` (1024px), desktop layout from `lg` up. Figma has no tablet frame.

| Section         | Mobile values                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------- |
| Navbar          | 64px tall, padding 14px 16px. Logo, CART and a hamburger menu only (other links in the menu)      |
| Hero            | 360 x 640, same photo as desktop (object-cover, centered). Headline left 16, 20/28 bold, 300 wide |
| Signature Cakes | Title 22/28. Cards 288px wide, gap 8px, scroll sideways. Full-width SHOP NOW button, 40px tall    |
| Union made      | 360 x 480, text 16px from the sides, title 20px                                                   |
| Group Order     | Text on top, photo below (full width, 5:4), gap 32px                                              |
| Footer          | One column, padding 48px 16px                                                                     |
| Spacing         | 40px between sections                                                                             |

Navbar behavior (not in Figma, agreed with Adit): always on top of the screen. On Home it starts
transparent and turns army green once the page is scrolled more than 50px.

Product card border (not in Figma, Adit's request, applies on Home and Shop): 1px `card-border`
outline (charcoal at 15%) so the clickable area is visible. Padding 12px inside the border
(8px on Shop mobile, where the cards are smaller). The border turns `primary` on hover (200ms
transition) and keyboard focus shows a 2px `ring` outline. Square corners. The badge sits flush
in the image's top-right corner with no folded corner (in Figma it sticks out past the image,
which would cross the border).

Photos in `public/images/home/` are exported from Figma at 2x (for retina) and saved as JPG.

## Product detail (Figma "Product Detail": desktop 1440 node 80:10524, mobile 360 node 121:2142)

| Part          | Desktop                                                                   | Mobile                                             |
| ------------- | ------------------------------------------------------------------------- | -------------------------------------------------- |
| Breadcrumb    | 40px bar, `breadcrumb` color, 12/16 bold uppercase, padding 0 40px        | Same bar, padding 0 16px (not in Figma, see below) |
| Photo         | 708 x 708 on the left                                                     | Full width, square                                 |
| Info column   | 628 wide, 64px gap from the photo, 40px from the right, 64px from the top | 16px from the sides, 24px below the photo          |
| Badge         | Army green, notch cut into the right end, 12/12 medium, padding 6px 8px   | Same                                               |
| Title / price | 24/32 bold uppercase / Rozha One 30                                       | 22/28 / Rozha One 24                               |
| Cake size     | 4 options in a row, 80px tall, gap 16px                                   | 2 x 2, gap 16px                                    |
| Notes         | Checkbox 24px; ticking it shows a text box (Figma "Edit Cart")            | Same                                               |
| Quantity bar  | Box with lines on top and sides, padding 24px, sticky at the bottom       | Full width, line on top, sticky                    |

Lines: solid `divider` above Cake size, after the greeting card; dashed `option-border` between
the size options and the two notes. A Figma note says the quantity bar is sticky at the bottom.

Breadcrumb (not in Figma, Adit's request): shown on every screen size, not only desktop, and
sticky right under the navbar (64px from the top on mobile, 72px on desktop), below the navbar
and the mobile menu. A long product name is cut with "..." so the page never scrolls sideways.

## Cart (Figma "Add to Cart" and "Edit Cart": desktop 83:15023 / 84:18710, mobile 123:3571 / 123:4365)

A panel over the page, opened from CART in the navbar. Desktop: 480px wide on the right, full
height. Mobile: comes up from the bottom and fills the screen. Paper texture background.

| Part         | Values                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------- |
| Header       | CART 24/32 bold uppercase, close icon 24px; price note EB Garamond italic 14 at 50%          |
| Item         | Photo 80 x 80, gap 16; name 14 semibold uppercase; price Rozha One in `price`                |
| Item details | Size plus extras ("20cm with cake wording"), 14 at 70%; "1x"; EDIT / REMOVE 12 medium        |
| Between      | Dashed `option-border` line                                                                  |
| Subtotal bar | White, dark line on top; SUBTOTAL 14 at 70%; total Rozha One 24; full-width 48px button      |
| Edit view    | BACK (green), product name, cake wording + greeting card, quantity +/-, UPDATE at the bottom |

Not in Figma: "Your cart is empty." when every item is removed.

Different from Figma (Adit's call): the desktop panel is 480px wide instead of 382px, and the
backdrop is plain black at 60% with no blur (shadcn's default is lighter and blurred). Only the
cart backdrop changes; the mobile menu keeps the default.

### Delivery (Figma "Choose Delivery Date": desktop 83:15853 / 86:30 / 86:214, mobile 234:4939)

Opened with CHOOSE DELIVERY TIME in the cart. Same panel; BACK goes back to the cart.

| Part   | Values                                                                                        |
| ------ | --------------------------------------------------------------------------------------------- |
| Fields | Label 14 semibold uppercase at 70%; value 18; no box, only a `divider` line under the value   |
| Date   | "Pick a date" + calendar icon; opens a calendar below the field ("December 25th, 2025")       |
| Time   | Dropdown with a chevron; picked slot dark red (`price`) with a white tick on the left         |
| Phone  | "Input phone number"; hint 12 under it about U+Rewards points                                 |
| Button | PROCEED TO CHECKOUT, full width 48px; right under the fields on desktop, at the bottom mobile |

Fields show one by one, as in the desktop frames: time after a date is picked, phone after a
time is picked. PROCEED TO CHECKOUT stays disabled until all three are filled and the phone
number is valid. It does nothing yet: the next Figma frame is Login/Register (Auth phase).

Not in Figma: past days can't be picked (today is the earliest); phone error ("Use numbers
only", "Enter 9 to 15 digits") in red under the hint, shown after leaving the field, same look
as the note error.
