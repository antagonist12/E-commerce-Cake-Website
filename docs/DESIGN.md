# Design reference

Values inspected from the Figma file "AK - Developer Test". Colors and fonts are already
tokens in `src/app/globals.css`; this file is the reference for the rest.

## Fonts

| Font                       | Use                                                | Tailwind class        |
| -------------------------- | -------------------------------------------------- | --------------------- |
| Montserrat 400/500/600/700 | All text                                           | `font-sans` (default) |
| Rozha One 400              | Prices, cake size numbers, page titles (below)     | `font-display`        |
| EB Garamond 400 italic     | Small notes (prices note, "Only available in ...") | `font-note italic`    |

**Page titles in Rozha One (design decision by Laras, not in Figma):** the Home hero headline,
the three Home section titles (Our Signature Cakes, Union made is well made, Group Order) and the
Shop title. Sentence or title case (not uppercase), weight 400 (Rozha has one weight, so never
`font-bold`: the browser would fake it), letter-spacing 0.

| Where                   | Mobile | From 768px                                            | Line height |
| ----------------------- | ------ | ----------------------------------------------------- | ----------- |
| Hero headline           | 32px   | `clamp(32px, 4.4vw, 56px)`: 34px at 768, 56px desktop | 1.1         |
| Section titles, Shop h1 | 28px   | 36px from 1024px                                      | 1.15        |

The hero headline moved from the right (Figma) to the bottom left, 40px from the edge, because one
sentence per line needs about 1060px at 56px. On tablet and desktop each sentence stays on one
line; on mobile they wrap (3 lines at 375px). Product names, Cart title, forms and small labels stay
Montserrat bold uppercase. To go back: remove `font-display font-normal` from those title styles
(`HomeScreen.styles.ts`, `ShopScreen.styles.ts`) and put `font-bold uppercase` and the old sizes back.

## Colors

| Figma style                 | Hex       | Token                              | Used for                                                                                            |
| --------------------------- | --------- | ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| army-green                  | `#3F4B1F` | `primary`                          | Navbar bg, primary button bg, badge bg, selected size option border (2px)                           |
| raisin-black                | `#211D1F` | `foreground`                       | Main text (often 60 to 78% opacity)                                                                 |
| philippine-brown            | `#661419` | `price`                            | Prices, cake size numbers                                                                           |
| white                       | `#FFFFFF` | `primary-foreground`, `background` | Text on green, quantity panel                                                                       |
| #333333 at 60%              |           | `option-border`                    | Size option border, default (1px dashed, dash 4 4)                                                  |
| raisin-black                | `#211D1F` | `footer`                           | Footer background (confirmed in Figma)                                                              |
| white                       | `#FFFFFF` | `footer-foreground`                | Footer links                                                                                        |
| white at 60%                |           | `footer-muted`                     | Footer column headings, "WA." / "E." prefixes, copyright                                            |
| white at 20%                |           | `footer-border`                    | Line above the copyright                                                                            |
| raisin-black at 40%         |           | `divider`                          | Solid lines between product detail sections                                                         |
| army-green, dark            | `#2F3916` | `breadcrumb`                       | Breadcrumb bar under the navbar (product detail)                                                    |
| raisin-black at 15%         |           | `skeleton`                         | Loading placeholders (shadcn Skeleton default, not in Figma): grey enough to show on the cream page |
| white at 55%                |           | `skeleton-shine`                   | The light band that sweeps over a skeleton (shimmer, not in Figma)                                  |
| red (`oklch(0.55 0.22 27)`) |           | `cart-badge`                       | The count bubble on CART in the navbar (not in Figma), white number                                 |

**Page background:** Figma layer "BG" is a paper texture at 20% opacity over white. The page uses
one flat colour instead, `#FCFCFA` (the texture's measured average, within 3/255 of any pixel),
set on `body` through the `--page-background` token; in dark mode the token is the dark background.
Cards and panels stay white (`--background`, `--card`).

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

| Section                 | Size / position                                                         | Notes                                                                                                                                                                                                                        |
| ----------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navbar                  | 72px tall, padding 12px 40px, gap 24px                                  | Transparent over the hero on Home. Logo 136 x 48 (white SVG)                                                                                                                                                                 |
| Hero                    | 1440 x 780                                                              | Headline: Figma has Montserrat 700 30/40 uppercase at the right; now Rozha One, bottom left (see "Fonts"). A blurred black ellipse (blur 300) behind the navbar on desktop; the headline sits on the bottom gradient instead |
| Our Signature Cakes     | starts 80px below hero, padding 0 40px, gap 24px                        | Title 30/40 bold uppercase, "SHOP NOW" 14/20 bold green. 4 cards (Figma has 3; design decision), gap 24px, 16px to name/price                                                                                                |
| Product card            | name Montserrat 600 16/24 uppercase, price Rozha One 20                 | Badge top 16px, sticks out 8px on the right, 12/12 medium, padding 6px 8px. Badge text: PRE-ORDER (API `isPO`, not in Figma), BEST SELLER or SEASONAL                                                                        |
| Union made is well made | 1440 x 660 image                                                        | Text at left 40, 48px from bottom, width 628, gap 8px. Title 24/32 bold, body 14/20, both white                                                                                                                              |
| Group Order             | text block 438px wide at left 80, centered; image 668 x 534 at right 40 | Green wordmark 162 x 32, gap 16px, title 30/32 bold, body 14/20 at 70%, button 40px tall, padding 0 16px                                                                                                                     |
| Footer                  | padding 60px 40px, 4 equal columns, gap 24px                            | Heading 12/16 at 60%, links 14/20 bold, gap 8px. Copyright bar 48px, 12/16                                                                                                                                                   |
| Spacing                 | 80px between every section and before the footer                        |                                                                                                                                                                                                                              |

Hero readability (not in Figma): the dark gradient at the bottom is taller and stronger (60% of
the hero, 90% black at the edge, 60% at 40% of the way up), the headline has a soft text shadow
(0 2px 16px, 55% black), on mobile it sits 64px above the bottom edge (3 lines at most), and below 1024px a
50% black gradient at the top keeps the white logo, CART and menu icon readable over the light photo.

"Union made is well made" (not in Figma): a black gradient over the bottom two thirds of the photo
(60% at the edge, 30% in the middle) keeps the small white text above 4.5:1 even on the lightest part
of the photo.

Scroll lock (cart panel, lightbox, dialogs): `html` keeps the scrollbar space (`scrollbar-gutter:
stable`) and the margin Radix adds to the body is off, so nothing (navbar, page, back to top) moves
sideways when a panel opens on Windows with a classic scrollbar.

Values marked in the code with "Figma:" were read from the Figma properties panel. Font sizes
for the card, footer and Group Order text were measured from a 2x export, because the
view-only file does not show text styles for every layer.

### Home on mobile (Figma frame 360)

Mobile layout below Tailwind `lg` (1024px), desktop layout from `lg` up. Figma has no tablet frame.

Tablet (`md`, 768–1023px, not in Figma; design decision): Home "Our Signature Cakes" is a 2×2
grid (gap 24px, no sideways scroll, SHOP NOW button still below); Shop shows 3 cards per row
(gap 20px / 32px). Mobile keeps the sideways list (Home) and 1 column (Shop, below 640px; 2 columns from 640px); desktop keeps 4.

| Section         | Mobile values                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Navbar          | 64px tall, padding 14px 16px. Logo, a bag icon (cart), the sun/moon icon and a hamburger menu only (other links in the menu)  |
| Hero            | 360 x 640, same photo as desktop (object-cover, centered). Headline left 16, 64 above the bottom, Rozha One 32/35, full width |
| Signature Cakes | Title 22/28. Cards 288px wide, gap 8px, scroll sideways. Full-width SHOP NOW button, 40px tall                                |
| Union made      | 360 x 480, text 16px from the sides, title 20px                                                                               |
| Group Order     | Text on top, photo below (full width, 5:4), gap 32px                                                                          |
| Footer          | One column, padding 48px 16px                                                                                                 |
| Spacing         | 40px between sections                                                                                                         |

Navbar behavior (design decision, not in Figma): always on top of the screen. On Home it starts
transparent and turns army green once the page is scrolled more than 50px.

Product card edge (design decision, not in Figma, applies on Home and Shop): a soft shadow
(`shadow-card`) on a `card` colored box instead of a border, so the clickable area is visible.
Padding 12px (8px on Shop mobile, where the cards are smaller). On hover the shadow deepens and
the card rises 2px (200ms); keyboard focus shows a 2px `ring` outline. The card keeps a 1px
transparent border, so putting the old `card-border` line back is one class (`border-card-border`).
In dark mode the shadow gets a faint light hairline, as a shadow alone does not show. Square corners. The badge sits flush
in the image's top-right corner with no folded corner (in Figma it sticks out past the image,
which would cross the border).

Demo badges and notes (not from the API, for the demo, temporary): the API sends no
bestseller/seasonal and no "only in Surabaya" field yet, so `lib/mock/demo-labels.ts` gives them
to fixed product handles, and a product shows the same label on Home, Shop and its own page.
"Best Seller": flash-sale-product-2, donuts, birthday-cake. "Seasonal":
red-velvet-christmas-edition, red-velvet-pie, nutella-ferrero. "*Only available in Surabaya":
flash-sale-product-2, flash-sale-product-1 (Shop and Product detail only; Home shows no notes).
Never random; a label from the API wins; at most one badge per product. Remove once the API has
these fields.

Photos in `public/images/home/` are exported from Figma at 2x (for retina) and saved as JPG.

## Product detail (Figma "Product Detail": desktop 1440, mobile 360)

| Part          | Desktop                                                                   | Mobile                                             |
| ------------- | ------------------------------------------------------------------------- | -------------------------------------------------- |
| Breadcrumb    | 40px bar, `breadcrumb` color, 12/16 bold uppercase, padding 0 40px        | Same bar, padding 0 16px (not in Figma, see below) |
| Photo         | 708 x 708 on the left, 64px from the top (level with the badge or title)  | Full width, square, right under the breadcrumb     |
| Info column   | 628 wide, 64px gap from the photo, 40px from the right, 64px from the top | 16px from the sides, 24px below the photo          |
| Badge         | Army green, notch cut into the right end, 12/12 medium, padding 6px 8px   | Same                                               |
| Title / price | 24/32 bold uppercase / Rozha One 30                                       | 22/28 / Rozha One 24                               |
| Cake size     | 4 options in a row, 80px tall, gap 16px                                   | 2 x 2, gap 16px                                    |
| Notes         | Checkbox 24px; ticking it shows a text box (Figma "Edit Cart")            | Same                                               |
| Quantity bar  | Box with lines on top and sides, padding 24px, sticky at the bottom       | Full width, line on top, sticky                    |

Lines: solid `divider` above Cake size, after the greeting card; dashed `option-border` between
the size options and the two notes. A Figma note says the quantity bar is sticky at the bottom.

Quantity (product page and Edit Cart, `QuantityStepper`): − / number / +. The number can also be
typed (not in Figma): Rozha One 20 in a thin box (40px tall, 12px corners, a focus ring), digits
only (letters and symbols, also pasted, are dropped), number keypad on phones, at least 1 with
no upper limit (at most 9 digits; the field widens with the number). − is disabled at 1; + is
never disabled. Empty or 0 shows "Minimum quantity is 1" in
red 12 under the stepper and disables ADD TO CART / UPDATE; leaving the field puts 1 back.

Breadcrumb (design decision, not in Figma): shown on every screen size, not only desktop, and
sticky right under the navbar (64px from the top on mobile, 72px on desktop), below the navbar
and the mobile menu. A long product name is cut with "..." so the page never scrolls sideways.

Surabaya note on this page: under the title and price, EB Garamond italic 14 at 50% black (same
as on the product card).

Loading skeleton: the breadcrumb links stay; the product name is a light line on the green bar.
Grey `skeleton` shapes stand in for the photo (same square), badge, title and price, two
description lines, the Cake Size options (one 80px row on desktop, two rows on mobile), the two
note rows and the terms. The quantity bar is hidden while loading.

Products without sizes (one "Default Title" variant from the API): no Cake Size block and no
dashed line under it; the notes follow the solid line straight away.

Out of stock: a sold-out size is dashed and faded, keeps its size (80px) and shows a small "SOLD OUT" label on top of the box (bold 11px white on the dark text color, a little tilted; the size inside is faded to 50%), has the label "20 cm, sold out" and cannot be picked. When every size is sold out
the button reads OUT OF STOCK and is disabled (the usual disabled button look).

More than one photo (not in Figma): the photos sit side by side in a row you swipe (one at a
time, it snaps; a trackpad or the thumbnails work too); the lightbox opens on the photo in view.
A row of square thumbnails (64px, 80px on desktop) sits under the
big photo. The picked one is full opacity with a 2px army green outline; the others are at 60%
and come to full on hover. A click swaps the big photo (it fades in) and the lightbox then opens
on that photo; closing the lightbox on another photo makes that one the page photo. One photo
only: no row.

Image lightbox (not in Figma): the photo is a button ("View full image", cursor zoom-in, no
icon). It opens every product image full screen on a 90% black backdrop, with a fade and a
slight zoom-in. Desktop: a click toggles 2x and the zoomed photo pans with the mouse. Touch:
pinch-zoom (up to 4x), drag to pan, double-tap toggles 2x. ← → arrows and a "1 / N" counter
are always shown (disabled at the ends or with one image); the ← → keys work too. Close: X, Esc
or a click beside the photo; focus goes back to the photo.

Product not found (not in Figma): centered on the page, title in the Shop title style ("Product
not found"), one line of text at 70% black, then a primary BACK TO SHOP button (40px). Page
spacing follows Shop.

## Cart (Figma "Add to Cart" and "Edit Cart")

A panel over the page, opened from CART in the navbar. Desktop: 480px wide on the right, full
height. Mobile: comes up from the bottom and fills the screen. Same colour as the page (`--page-background`).

| Part         | Values                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header       | CART 24/32 bold uppercase, close icon 24px; price note EB Garamond italic 14 at 50%                                                                                                                                                                                                                                                                                                                                                    |
| Item         | Photo 96 x 96, gap 16; name 16 semibold uppercase; price Rozha One 18 in `price`                                                                                                                                                                                                                                                                                                                                                       |
| Item details | Size (16 at 70%), then `Wording: "..."` and `Card: "..."` (only when filled; 12 at 70%, two lines then "...", full text in the tooltip; also in the Order Summary); a small quantity stepper (− / number / +, answers at once, saved 0.5s after the last press, total and subtotal follow); a pencil icon (aria-label "Edit <name>", title "Edit") and a red trash icon (not in Figma; aria-label "Remove <name>"), each a 40px target |
| Between      | Dashed `option-border` line                                                                                                                                                                                                                                                                                                                                                                                                            |
| Subtotal bar | White, dark line on top; SUBTOTAL 14 at 70%; total Rozha One 24; full-width 48px button                                                                                                                                                                                                                                                                                                                                                |
| Edit view    | BACK (green), product name, cake wording + greeting card, quantity +/-, UPDATE at the bottom                                                                                                                                                                                                                                                                                                                                           |

Empty cart (not in Figma): centered in the panel. A line drawing of a two-tier cake with a candle (144px,
1.5px lines in `primary` green, light green in dark mode, square ends, no fill) on a soft green disc
(`primary` at 10%) in a 192px stage, with a dashed ring around it and seven small round bubbles in green and red like
crumbs (each swells and glows, then fades, 3 to 3.8s, on its own time). The cake floats up and down (7px, 4s), the flame flickers (1.4s) and eight small four-point sparkles
come and go around it: each fades and grows in, then fades out (2.4 to 3.6s), every one with its own delay,
so a few are always lit and the lit ones keep changing. All of it is still with reduced motion (the
sparkles do not show). Under the picture: "YOUR CART IS EMPTY" (16/24 semibold uppercase), one line at 70%
black ("Pick something sweet from our shop.") and a SHOP NOW primary button that closes the panel and goes
to the Shop. Then "Try our best sellers" (12px bold uppercase, 60% black) with up to three cakes (best
sellers first, from the products API, cached 30s): a white rounded row with a 56px rounded photo, the name
(cut with "...") and the price in the red display font, soft card shadow; a click closes the panel and opens the
cake. If the products cannot be loaded, nothing shows there. It all fades in (500 ms). The panel scrolls
if the screen is too short. The subtotal bar and CHOOSE DELIVERY TIME are hidden.

While a cart request runs: Add to Cart reads ADDING..., UPDATE reads SAVING..., and both, plus
the remove button, are disabled (the usual disabled look). A product without sizes shows no size in the
cart line (only "With cake wording" etc., or nothing).

Updating the cart after login, register or logout (not in Figma): while the cart is brought
back or linked, the panel body shows a small turning spinner (32px, 50% foreground) and
"Loading your cart..." (14, 70%) in the empty-cart spot, with no subtotal bar. Add to Cart is
disabled meanwhile. Toast (same look as "Item added to cart", no button): "We couldn't link your
cart to your account. It will be linked at checkout." The cart held at login always wins; it is
never merged with the saved cart.

"Item added to cart" toast (not in Figma): shadcn `sonner`, top center just under the navbar.
White box, rounded (16px), no border, a soft shadow (`shadow-card-hover`), Montserrat 14 medium; VIEW CART on the right in
the primary button look (army green, white bold uppercase 12, 32px tall). VIEW CART opens the
cart panel; every toast closes by itself after 3 seconds (the timer
waits while the pointer is over the toast or the tab is hidden).

Different from Figma (design decision): the desktop panel is 480px wide instead of 382px, and the
backdrop is plain black at 60% with no blur (shadcn's default is lighter and blurred). Only the
cart backdrop changes; the mobile menu keeps the default.

### Delivery (Figma "Choose Delivery Date")

Opened with CHOOSE DELIVERY TIME in the cart. Same panel; BACK goes back to the cart.

Added (not in Figma, a design decision): a visible title "DELIVERY DETAILS" (same look as "CART")
and, above the fields, an ORDER SUMMARY in a dashed box: each line with its quantity, name, size
and extras and its price, then the subtotal; once a date and time are picked it adds "Delivery on
<date>, <time>". The delivery fee is not shown (the API sends none). The time and phone fields fade
in and rise a little when they appear. The date rules are unchanged: only past days are blocked.

Delivery time and calendar (restyled): Delivery time is a dropdown. The closed field is a full
width bordered box (48px) with a green clock icon; the list is green bordered with a soft shadow
and the same rows as the dropdown look above. The calendar popover has a thin army green border, Rozha One month
title, uppercase weekday letters, square day cells (green border on hover, today has a green
border, the picked day is filled green) and square bordered prev/next buttons.

| Part   | Values                                                                                        |
| ------ | --------------------------------------------------------------------------------------------- |
| Fields | Label 14 semibold uppercase at 70%; value 18; no box, only a `divider` line under the value   |
| Date   | "Pick a date" + calendar icon; opens a calendar below the field ("December 25th, 2025")       |
| Time   | Dropdown with a chevron; picked slot dark red (`price`) with a white tick on the left         |
| Phone  | "Input phone number"; hint 12 under it about U+Rewards points, then the number rule hint      |
| Button | PROCEED TO CHECKOUT, full width 48px; right under the fields on desktop, at the bottom mobile |

Fields show one by one, as in the desktop frames: time after a date is picked, phone after a
time is picked, the address with the phone. PROCEED TO CHECKOUT stays disabled until all four are
filled and the phone number is valid. Logged out, it closes the panel and goes to Login (the next Figma frame); after
logging in the panel opens again on Delivery and the order is placed by itself. Logged in, it
places the order right away.

While the order is placed (not in Figma): the button reads PROCESSING ORDER... and is disabled;
BACK, the three fields, the cart's close X, the edit and remove buttons are disabled too (the usual disabled
look), and the panel can't be closed by Esc or a click on the backdrop. Everything comes back
when the API answers.

Checkout messages (not in Figma): an API message about the date, time or phone shows in red under
that field (same look as the phone error) and goes away when the field is changed. Any other
error (server error, too many requests, no network) opens the API error popup with CLOSE
only, over the panel; the delivery details stay, so PROCEED TO CHECKOUT can be pressed again.
Success: the panel closes and the same toast as "Item added to
cart" shows the API's message ("Checkout has successfully!"), without a button. When the login is
no longer accepted, the same toast says "Your session has expired. Please log in again." and Login opens.

Not in Figma: past days can't be picked (today is the earliest). Phone number: digits only
(letters, "+", spaces and other symbols can't be typed or pasted in), 9 to 13 digits (typing
stops at 13), shown with a dash after every 4 digits as you type ("0812-3456-7890"); number
keypad on phones. A second hint under the U+Rewards one, same style: "Numbers only, at least 9
digits (e.g. 0812-3456-7890)". Phone error ("Enter your phone number", "Enter at least 9
digits") in red under the hints, shown after leaving the field, same look as the note error. The
dashes are display only: Backspace on a dash removes the digit before it. A saved date that
has passed (e.g. picked yesterday) counts as not picked.
Delivery address (not in Figma, Adit's idea): a textarea under the phone field, label "Delivery
address", 3 rows, placeholder "Street, number, district, city", up to 200 characters with a
counter. Required: spaces alone do not count; the error "Enter your delivery address" shows after
leaving the field, same look as the phone error. It is kept like the phone across the login
redirect. The checkout API has no address field, so it is checked in the form but not sent.

## Login and Register (Figma "Login/Register" and "Register")

Not in Figma: a guest sent here by PROCEED TO CHECKOUT (the URL has `?redirect=`) sees a toast and a
small note above the boxes: "Log in to complete your order. Your cart is saved." A direct visit to
Login shows no note. Register keeps `?redirect=`.

Footer: the year in the copyright line is the current year (read inside `use cache`, renewed daily).

Mobile quantity bar: tighter (about 76px tall): small QUANTITY label over the stepper, vertical
padding 10px; on desktop it is as in Figma.

Own pages (`/login`, `/register`), not views in the cart panel: in Figma they are full frames
with the footer. Login comes after PROCEED TO CHECKOUT; REGISTER on Login goes to Register.

| Part     | Values                                                                                                                                       |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Header   | Only the logo, centred, green (the white logo file as a mask over `primary`); no navbar links                                                |
| Column   | Desktop 632px in the middle, 20px between boxes; mobile full width, 16px on the sides                                                        |
| Box      | White (`card`), padding 32 desktop / 16 mobile; title 20/28 bold uppercase; line under it 12 at 70%                                          |
| Field    | Label 10 semibold uppercase at 70%; text 14; no box, `divider` line under it; eye button on passwords                                        |
| Button   | Full width, 40px, `primary`, 12 bold uppercase; at 50% while the form is not valid                                                           |
| Register | Password rules list under the password; first and last name side by side (stacked on mobile); promotions tick box; terms line under REGISTER |

Password checklist on Register (design decision, not in Figma): "Password must contain:" with one
line per rule and a 14px icon instead of a bullet. Nothing typed yet: grey dots (as in Figma).
Once something is typed, each rule is checked on every key press: met → army green check and
green text (`primary`), not met → red cross and red text (`destructive`). E.g. "cake" → three
red crosses (and a green "Letters and numbers only"), "Cake1234" → four green checks, "Cake1234!"
→ red "Letters and numbers only". The long "Password must have..." message is not
shown (the checklist says it); "Enter a password" still shows for an empty field, and REGISTER
stays disabled until every rule is met. Screen readers hear "met" / "not met" after each rule.

Checks in the browser (rules in `src/lib/auth/validation.utils.ts`): every field is required,
email must look like an email, and a new password needs 8 characters, upper and lower case and
a number (from the Figma list; the API docs give no rules) plus "Letters and numbers only" (no
symbols or spaces; not in Figma, product decision). First and last name: letters only (accented
letters too) with spaces between words; numbers or symbols → "First name can only contain
letters" / "Last name can only contain letters" (not in Figma). Login only checks that a password
is typed, so older passwords with symbols still work. Errors show in red under the field once it has been left, same look as the note error.

Different from Figma: the Login password label says "Password" (Figma reuses "Create password").
Register has a line "Already have an account? Log in" under the form, back to Login (chosen for UX; not in Figma). FORGOT PASSWORD, Terms of Service and Privacy
Policy are placeholder links (no pages in Figma). The promotions tick box is not sent anywhere
(the API has no field for it).

Sending (not in Figma): LOGIN reads LOGGING IN... and REGISTER reads CREATING ACCOUNT... while
the request runs, both disabled. API errors: under the field they belong to, in the same red as
the browser checks ("E-mail already taken" under Email), or one red 12px line for the rest:
on Login under the password, on the left of FORGOT PASSWORD (same row, the link stays on the
right; a long message wraps); on Register just above REGISTER, the same spot next to the button
("Invalid E-mail or Password", or the API's own message). They go away as soon as the field is
edited. Errors the visitor can't fix (server error, too many requests, no network) open the API
error popup with CLOSE only instead; what was typed stays.

Navbar icons (Not in Figma): CART and ACCOUNT are icons (lucide, 20px) in round 40px click
targets with a light hover circle; each has an `aria-label` and a `title` ("Cart, 3 items", "Account")
and the usual focus ring. The cart is a bag; its red count bubble (see "CART count" below) hangs off the top right
of the icon. The sun/moon switch and the hamburger button are 40px targets too. SHOP, GROUP ORDER and FAQ stay text.

Account when logged out: a person icon (outline) linking to Login (also in the mobile menu, as the text
ACCOUNT). While the saved login is checked on page load, an invisible 40px circle keeps the space,
so the bar never jumps.

Account when logged in (Not in Figma): an army green circle (32px, white 2px ring so it shows on the
green bar) with white bold initials: first letter of the first name + first letter of the last name,
capital ("AF"); one letter when there is no last name (the display name is used if both are empty).
Clicking it opens a rounded menu under it (same look as the other dropdowns, `variant="flat"`, aligned
right, 8px below): the full name on top (plain text, not a link, cut with "…" after 224px, full name in
`title`), a thin line, "Edit profile" (a link to `/profile`, a "Coming soon" page with a BACK button) and
"Logout". Keyboard: Tab to the circle, Enter/Space opens, arrows move, Esc closes and focus goes back to the
circle. Mobile: see "Mobile menu" below.

Mobile menu (Not in Figma, `MobileMenu`, Adit chose this look over a cream one): the hamburger opens a side
panel from the right, 88% of the screen wide (max 384px), rounded on the left (24px). Green gradient (165deg,
`primary` to `primary` mixed with 45% black), the white logo and a close button at the top, a very faint big logo
(6%, tilted 6 degrees, 92% of the panel width) at the bottom left, all of it inside the panel (also on a tablet). One row per link, each a glass card (white 10%, thin white 10% ring, blur; 8px between rows, the same as inside the account card) with an
icon in a lighter circle (Shop = store, Group Order = people, FAQ = question mark, Account = person; bold uppercase 16px, no
arrows; lighter on hover). When logged in, a card (white 5%) replaces ACCOUNT: an initials circle with a white ring, the full
name, the e-mail, and the rows EDIT PROFILE (pencil) and LOGOUT (exit icon). At the bottom the WhatsApp number and the
e-mail from the footer, with small icons.

Login toast (Not in Figma): after a real login the toast "You are logged in." shows (after Register:
"Your account is ready. You are logged in."), same look as the logout toast. It stays on screen through
the move to Home (above the opening screen when that shows). Not shown when a saved login is found on page load.

Logout toast (Not in Figma): after LOGOUT (desktop menu or mobile menu) the toast "You have been
logged out." shows, same look as "Item added to cart" but with no button. The visitor stays on
the same page; the cart is kept.

## API error popup (not in Figma)

Shown when an API request fails: a page section (Home "Our Signature Cakes", Shop grid, Product
detail), a cart request (add, edit, remove, loading the saved cart), or an error the visitor
can't fix on Login, Register or checkout. The text comes from `lib/api/errors.ts` (texts in `lib/messages.ts`). shadcn
AlertDialog, variant `flat`: square white box, no visible title (a screen-reader-only title
"Error"), one line of text, then CLOSE (Button `text`) and TRY AGAIN (Button `primary`, `cta`).

- 429: "Too many requests. Please try again in a moment."
- Any other error: "Something went wrong. Please try again."
- TRY AGAIN reloads the data and keeps the popup open (button reads "Trying again...") until the
  new result arrives. CLOSE closes it and the section stays empty.
- Cart, Login, Register and checkout errors show CLOSE only (no TRY AGAIN); the visitor presses
  the button again when ready.

While the products load, the section shows its title and four `ProductCardSkeleton`s: one grey
block (`skeleton` color, with a light shimmer) exactly the size of a product card, border included, so the
page does not move when the real cards replace them.

## Light / dark mode (not in Figma)

A sun / moon icon button (20px icon in a 40px target) in the navbar: after the account icon on
desktop, between the cart and the menu button on mobile. Sun = light mode is on, moon = dark mode is
on; a click switches. Light by default; the system setting is ignored; the choice is remembered.

Dark mode only swaps the color tokens (`.dark` in `globals.css`):

| Token                                                                                           | Light                       | Dark                                  |
| ----------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------- |
| `background`                                                                                    | white (the page: `#FCFCFA`) | `#141112`                             |
| `foreground` and `*-foreground`                                                                 | raisin black `#211D1F`      | cream `#F3EFE8`                       |
| `card`, `popover`                                                                               | white                       | raisin black `#211D1F`                |
| `muted-foreground`                                                                              | raisin black 70%            | cream 70%                             |
| `border`, `input`, `card-border`                                                                | light grey                  | white 15%                             |
| `divider`, `option-border`                                                                      | raisin / charcoal mix       | white 30% / 40%                       |
| `skeleton`                                                                                      | raisin black 15%            | white 12%                             |
| `skeleton-shine`                                                                                | white 55%                   | white 10%                             |
| `price`                                                                                         | `#661419`                   | `#E2A3A7` (lighter, readable on dark) |
| `primary` (navbar, buttons, badges)                                                             | army green `#3F4B1F`        | unchanged                             |
| green text / lines (`text-primary`, `border-primary`, selected size, focus ring, logo on Login) | army green                  | lighter army green `#A3B46B`          |

The footer stays raisin black (a bit lighter than the dark page). Photos, the hero and the
banners do not change. Popups, menus, the calendar, the cart panel and the toast follow the
tokens.

## Accessibility and small states (not in Figma, Phase 7)

- **Text contrast (WCAG AA):** the 50% / 60% grey texts (price notes, product notes, note hints,
  counters) are now 70% black (6.1:1 on `#FCFCFA`; 50% was 3.2:1). Placeholders
  ("Enter email", "Pick a date", "Pick a time") are 65% (5.1:1). Icons stay at 50%.
- **Focus ring:** keyboard focus shows a 2px ring in army green (lighter green in dark mode),
  white on the navbar, mobile menu and footer.
- **Skip to content:** first Tab on every page; a small page-colored box top left with bold
  uppercase 12px text.
- **Empty product lists:** Home ("Our Signature Cakes") and Shop show "No cakes available right
  now. Please check back soon." (14, 70%) where the cards would be.
- **404 page:** "Page not found" (same style as the Shop title), one line of text and BACK TO
  HOME (primary button), between the navbar and footer; "Product not found" uses the same page.
- **Coming soon pages:** `/group-order`, `/faq` (title "Coming soon"), `/forgot-password`,
  `/terms`, `/privacy` (their own title) use the 404 page's look with the text "We're still baking
  this page. Check back soon." and a BACK button that returns to the last page that is not a Coming
  soon page (kept in `sessionStorage` by `LastPageTracker`, so Group Order then FAQ then BACK still
  lands on the real page before them; Forgot Password goes back to Login); with no such page, to
  Home. They say nothing else about the page. The nav,
  footer, Home "Discover more", Login "Forgot Password" and the Register Terms and Privacy links
  go to them (the register links open in a new tab). The footer's Instagram and WhatsApp links
  still go to `#` until the real addresses are known.
- **Tab icon:** a white serif "U" on a rounded army green square (`app/icon.svg`).

## Animations (not in Figma)

Subtle and fast; all of them are off when the visitor prefers reduced motion (`motion-safe:`).

- **Product cards:** the photo zooms to 105% over 500 ms on hover and keyboard focus (the frame
  stays); cards fade in after the skeleton, 40 ms apart (at most 200 ms in all).
- **Buttons:** color changes ease over 200 ms; primary buttons shrink to 98% while pressed.
- **Cake size options:** the dashed border stays and a 2px solid army green ring fades in over it
  (200 ms) when picked, so the box never moves by 1px. Hover and color still ease over 200 ms.
- **Price:** after another cake size is picked, the new price rises 8px into place and fades in
  (300 ms). Not on page load.
- **Skeletons:** a light band sweeps across every grey placeholder every 1.6 s (same timing, so
  they move together). With reduced motion they stay plain grey.
- **Theme switch:** the new sun/moon icon fades in with a quarter turn.
- **Cart lines:** fade in when shown; a line fades to 40% while it is being removed.
- **Add to Cart:** after a successful add the button shows a check and "Added" for 1.6 s (the
  check zooms in; the button keeps its width). A copy of the photo then flies up to CART in the
  navbar along a slight arc (0.75 s, `lib/utils/flyToCart.ts`; to remove it, delete that file
  and its call, `data-fly-source` and `data-cart-target`). Not when the photo is off screen.
- **CART count:** a red round bubble (`cart-badge` token, white number) with the total quantity
  sits at the top right of the cart icon (no layout change); "99+" above 99. It pops (scale 1.35, 300 ms)
  when the number changes after the cart has loaded. The button's label reads "Cart, N items".
- **Cart panel:** lines slide in while fading (from the right in the side panel, from below in
  the bottom sheet), 40 ms apart. The subtotal counts to its new value over 400 ms, only when it
  changes (`useCountUp`, `tabular-nums`).
- **Home hero and "Union made" photos:** the photo zooms slowly between 100% and 110%, 10 s each way at a steady
  speed, and keeps going back and forth while the page is open. The hero headline's two sentences
  fade in and rise, 400 ms apart.
- **Scroll reveal (Home):** the Signature Cakes header, the cards, the "Union made" text and both
  Group Order blocks fade in and rise 28px as they enter the screen. On tablet and desktop the
  four cards start 8% apart; on mobile the whole card row reveals as one (it scrolls sideways).
  Done in CSS (`animation-timeline: view()`, classes `reveal`, `reveal-md`, `reveal-sm` in
  `globals.css`). Browsers without it get `RevealFallback` (IntersectionObserver): only what is
  below the fold is hidden, then shown on scroll. Without JS or with reduced motion nothing is ever
  hidden.
- **Parallax:** the "Union made is well made" photo is 20% taller than its section and drifts
  ±6% while the section passes, on top of the slow zoom (CSS only; browsers without scroll-driven
  animations show it without the drift).
  The section uses `overflow-clip`: `overflow-hidden` would make it a scroll container and stop
  the scroll-driven animations inside.
- **Opening screen (SplashScreen, not in Figma, Adit's idea):** a black full screen with the
  Union Bakery logo (faint at 20%); a white copy fills it from left to right (1.2s, to 85%) while
  the page loads. When fonts and images are loaded (at least 1.2s, at most 3s) the last 15% fills
  (0.3s), then the screen fades out (0.5s) and Home shows. Only on the Home page, only the first
  time in a browser session (`sessionStorage` key `union-splash-seen`; a script in the HTML marks
  `<html data-splash="seen">` before the first paint so a seen splash never flashes). The page does
  not scroll while it shows. The hero headline waits (paused) until the screen starts to fade, so
  its fade-in is seen (`html[data-splash=active]`). A client-side move to Home (the visit began on
  another page) shows no splash, with one exception: it shows once more when the visitor leaves
  Login or Register for Home without logging in (the logo). Logging in or registering successfully shows none. The Navbar sets a flag (`sessionStorage` key `union-splash-replay`) while
  Login or Register is open and clears it on any other page except Home; the splash uses it and then
  removes it (so the logo on Shop does not trigger it). With reduced motion: no fill, it just fades when ready. Without
  JavaScript it is hidden.
- **Hero scroll hint (Home, 768px and up, not in Figma):** one column at the bottom right of the
  hero: a 1px, 80px white line, small uppercase "Scroll for more" written downwards (so it stays clear of
  the headline), and a second line. A light stretch (96px, `transform` only) runs down the first line
  in 1.44s, then the same stretch at the same speed down the second line (1.6s later), in a loop (3.2s),
  so the light seems to pass from one line to the next. Reduced motion: the lines are still. Hidden from screen readers; it fades out over the first 160px of
  scrolling (CSS scroll timeline) and leaves with the hero.
- **SHOP NOW arrow:** the SHOP NOW buttons (Home section links and the empty cart) have a small
  arrow after the text that slides 4px right on hover or keyboard focus (`ArrowSlide`); no slide
  with reduced motion.
- **Back to top:** a 48px round army green button at the bottom right (16px from the edge, 24px
  from 1024px), shown after scrolling 600px (fades in and rises 12px). Click scrolls to the top
  smoothly (at once with reduced motion). Under the cart panel and dialogs. On the product page it
  sits 96px (128px desktop) above the bottom, but only while the sticky Add to Cart bar
  (`data-sticky-bar`) is stuck to the bottom of the screen; past the bar it drops to the normal place.
- **Rounded shapes (Adit's call, 9 Dec; a change from the square Figma look):** one soft radius
  scale. Product cards, the Group Order photo, login/register cards, the quantity bar, the delivery summary and the
  product photo are 18px; photos inside the card, thumbnails, cart item photos, buttons (primary
  and the date field), inputs, the notes textarea and cake size boxes are 14px; badges ("Best
  Seller", "Seasonal") are pills, placed inside the photo's corner; checkboxes are 6px. Inputs
  (Login, Register, Delivery phone) and the Delivery date field are now rounded bordered boxes
  instead of an underline; the border turns green on hover and focus. The lightbox photo and the
  hero stay square.
- **Dropdown look (Shop sort, Delivery time, account menu):** one soft style. The closed field is
  a rounded box (the sort one is a pill) with a green chevron; when open its border turns green,
  it gets a soft shadow and the chevron turns upside down. The list is a rounded card (16px) with
  6px padding and a soft shadow; rows are 44px, rounded (12px), with no divider lines. Hover or
  keyboard focus: light green. The picked row: bold green text on a slightly stronger light green,
  with a green tick. The Delivery date calendar popover and its day cells use the same rounded
  shapes (day cells 12px, prev/next buttons round).
- **Shop search (not in Figma):** a pill search field (44px tall, same look as the sort menu, search icon
  at the start, a clear X once something is typed, Escape clears) on the same row, last after the
  sort menu and the price range (up to 320px wide; on a narrow tablet it drops to a second row); under them on a phone. It filters the loaded cakes by name as you type (every
  word must be in the name, any case) with no request. No match: "No cakes match your filters." with CLEAR FILTERS (it resets the search and both prices).
- **Shop price range (not in Figma, Adit's idea):** two number boxes "Min price" – "Max price" (pill, 44px
  tall, 128px wide each) between the sort menu and the search. Digits only (also when pasted), up to 9. The
  number is the one the cards show (thousands: 640 = IDR 640,000). Both ends are included; an empty box
  does not limit that side. Done in the browser on the loaded list, with no request, together with the
  search and the sort. The loading skeleton has a grey block of the same size, in the same order.
- **Shop sort menu:** the dropdown above, 40px tall, with an icon per option: Price: High to low
  (the default), Price: Low to high, Name: A to Z, Name: Z to A. Done in the browser on the loaded
  list (equal prices go A to Z); the cards fade in again after a change. The loading skeleton
  shows a grey block of the same size.
- **Cursor:** every enabled button shows the pointer (hand), set once in `globals.css`.
- **Image lightbox:** opening grows the photo out of the page thumbnail into place (and the
  buttons fade in); closing shrinks it back (only for the first photo, which is the thumbnail).
  The photo is only scaled evenly and cropped to the thumbnail's shape, never stretched
  (`lightboxMorph.ts`; to remove it, restore `ProductImageLightbox.tsx` and its styles and delete
  that file).
- **Page change:** only the page content fades in and rises 8px (180 ms), also when going back
  to a page already visited; the navbar and footer stay still. Not on the first page of a visit.

## Changes to shadcn components (`src/components/ui/`)

Design variants added to the shadcn files. Each change is marked in its file with a
"Union Bakery change (not from shadcn)" comment. Nothing else in these files was changed, apart
from `overlayClassName` on `SheetContent` (cart backdrop) and `DialogContent` (image lightbox).

| File                | Added                                                                                                                      | Used for                                                                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `button.tsx`        | variant `primary`                                                                                                          | Army green, square, bold uppercase: Add to Cart, Shop Now, Discover More, cart and auth buttons                                                                                      |
|                     | variant `text`                                                                                                             | Bold uppercase text, no box: CART, BACK, Shop now (desktop). Icon-only, no box: close, menu, and in the cart line the pencil (edit) and the red trash (remove)                       |
|                     | variant `quantity`                                                                                                         | Round green outline +/- (product page, Edit Cart), faded at 1 (−)                                                                                                                    |
|                     | variant `field`                                                                                                            | Delivery date: looks like an underlined field, grey while empty (`data-empty`)                                                                                                       |
|                     | sizes `cta-sm` `cta` `cta-lg`                                                                                              | 40px / 12px text, 40px / 14px, 48px / 14px                                                                                                                                           |
|                     | sizes `inline` `inline-sm`                                                                                                 | No height or padding, 12px / 14px text (for `text`)                                                                                                                                  |
|                     | sizes `icon-round` `field`                                                                                                 | 32px circle (for `quantity`); 48px tall, no side padding (for `field`)                                                                                                               |
| `skeleton.tsx`      | default color `bg-skeleton` (was `bg-muted`), shimmer band                                                                 | Darker grey placeholders that show on the cream page, with a light band sweeping across                                                                                              |
| `alert-dialog.tsx`  | variant `flat` on `AlertDialogContent` and `AlertDialogFooter`                                                             | Square white popup, centered text, buttons side by side with no grey strip: API error popup (`ApiErrorDialog`)                                                                       |
| `input.tsx`         | variant `underline`, `underline-lg`                                                                                        | No box, line under the text; 40px/14px (Login, Register), 48px/18px (Delivery phone)                                                                                                 |
| `label.tsx`         | variant `field`, `field-sm`                                                                                                | Semibold uppercase grey label, 14px (Delivery) or 10px (Login, Register)                                                                                                             |
| `checkbox.tsx`      | variant `square`, size `lg`                                                                                                | Square dark box filled when ticked; 24px with thicker border (notes), 16px (Register)                                                                                                |
| `textarea.tsx`      | variant `note`                                                                                                             | Note box: dark border, room for the counter, red border over the limit                                                                                                               |
| `select.tsx`        | trigger `box` / `field-box` (+ `underline-lg` unused), content `flat` / `menu`, item `box` / `menu` (+ `highlight` unused) | Shop sort (`box`, `flat`, `box`); Delivery time (`field-box`, `menu`, `menu`)                                                                                                        |
| `dropdown-menu.tsx` | variant `flat` on `DropdownMenuContent` and `DropdownMenuItem`                                                             | Navbar account menu: square white box, thin army green border, no shadow; LOGOUT as a tall row (48px) with an icon, light green with a green bar on hover, soft shadow               |
| `popover.tsx`       | content `flat`                                                                                                             | Delivery calendar box: square, thin border, no shadow                                                                                                                                |
| `sonner.tsx`        | theme from `next-themes`, design colors, position, 3 s duration                                                            | Toast: white, rounded 16px, no border, soft shadow, army green action button; top center under the navbar ("Item added to cart")                                                     |
| `dialog.tsx`        | installed; `overlayClassName` on `DialogContent`                                                                           | Product image lightbox (full screen, dark backdrop)                                                                                                                                  |
| `toggle.tsx`        | variant `size-option`, size `option`                                                                                       | Cake size options (via `ToggleGroup` in `toggle-group.tsx`, installed unchanged): 80px, 1px dashed; picked: a 2px solid army green ring (`::after`) fades in over it; sold out faded |

`Button` adds shadcn's focus ring and a 1px press nudge to every button, and `primary` also
shrinks slightly while pressed; that is the only change in how they look or behave.

Not switched to a ui component, on purpose:

- **Product card**, **breadcrumb**, **navbar and footer text links**, **FORGOT PASSWORD** and the
  **Terms / Privacy links**: plain text links, not buttons; shadcn has no match.

Cake size options use `ToggleGroup` `type="single"` (Radix: arrow keys move between sizes,
sold-out sizes are skipped). Clicking the size that is already picked keeps it picked.

## Dark mode: primary buttons

In dark mode `--primary` is a brighter army green (`--army-green-bright`, #5C6B2F): about 3.2:1 against the
page and white text on it is about 5.8:1 (AA). It covers the primary buttons, the navbar bar, badges and
the avatar. Light mode is unchanged. Green text and lines on dark still use `--army-green-light`.
