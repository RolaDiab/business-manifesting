# Business Manifesting brand colors (single source)

Read this before building or editing ANY email, page, form, image or GoHighLevel template.
Source of truth is the live site, businessmanifesting.com (repo RolaDiab/business-manifesting, styles.css).
Read from the RENDERED site (computed styles), not the top of styles.css: the file stacks overrides, and its early layers still showed the old blue until Dec 14.
Last read from the live site: 2026-12-14 ~10:35 UTC. If the site changes, update this file first, then everything else.

## Email buttons and email gold (Dec 29, 2026). This overrides any flat-gold line below.

Every button in every email is the gold shine, never flat:

    background-color:#F2C75C;background-image:linear-gradient(100deg,#D8962A 0%,#F2C75C 30%,#FFF1C2 50%,#F2C75C 70%,#D8962A 100%);color:#0F2544;border-radius:999px

The flat background-color is only the fallback for old Windows Outlook. A button with no background-image gradient (and no shine image) is a fail.
No muted gold in emails: #9A7B35, #957C41, #B8892A, #A0885C are not used anywhere: website, emails or documents. Use #12335C on light backgrounds and #F2C75C on blue.
Checking colour codes is not enough: render the email and compare its buttons with the website.

## Current colors

Dark blue, page/email background ........ #12335C
Deepest blue, hero / header band ......... #0D2748
Mid blue, gradient top / accents ......... #16406C
Card on blue (white 7% over #12335C) ..... #234167
Gold, accents / labels / flat button ..... #F2C75C
Gold button gradient (left to right) ..... #D8962A, #F2C75C, #FFF1C2, #F2C75C, #D8962A
   In email: use the image button (businessmanifesting.com/email/brand/btn-full-results.png style) with flat #F2C75C pill fallback; Outlook strips CSS gradients.
Bright gold highlight (bold words) ....... #FFC21A
Text on gold buttons ...................... #0F2544
Text on blue ............................. #FFFFFF (secondary: #BDC6D1, = white 72%)
Gold text on white ........................ NONE. Use #12335C.
Light surfaces: ink #1D1D1F, muted #6E6E73, soft bg #F5F5F7, line #D2D2D7
Links on white pages ...................... #0F2544
Fonts: headings Archivo (800/900), body Inter.

Email header image: businessmanifesting.com/email/brand/header-band.png (bg #12335C since Dec 14).

## Old colors: replace on sight

#21457A  old site blue (was the page blue; now only a dead layer)   -> #12335C (background) or #0F2544 (text on light/gold)
#25497F  old card blue                                                -> #234167
#1F4C80, #285B94, #2A5590, #2C5590, #223F69  older blue drafts      -> #12335C / #16406C
#192F53, #152442                                                      -> #12335C (bg) / #0F2544 (text)
#0F2544 AS A BACKGROUND (headers, bands, page bg)                     -> #12335C
   (#0F2544 is CORRECT as text on gold buttons and dark text on white; do not flag it there)
#E8C468, #EBC96D  old flat golds                                      -> #F2C75C
#B8892A  old dark gold                                                -> #D8962A (gradient end only) or #12335C (text)
#957C41  old eyebrow gold                                             -> #12335C
#C62828 / red, warning colors: never in her reports (her rule).

## Grep pattern for checkers
21457A|25497F|1F4C80|285B94|2A5590|2C5590|223F69|192F53|152442|E8C468|EBC96D|B8892A|957C41
plus: background(-color)?:\s*#0F2544 and bgcolor="#0F2544"
