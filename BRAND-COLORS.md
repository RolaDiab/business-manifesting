# Business Manifesting brand colors (single source)

Read this before building or editing ANY email, page, form, image or GoHighLevel template.
Source of truth is the live site, businessmanifesting.com (repo RolaDiab/business-manifesting, styles.css).
Read from the RENDERED site (computed styles), not the top of styles.css: the file stacks overrides, and its early layers still showed the old blue until Dec 14.
Last read from the live site: 2026-12-14 ~10:35 UTC. If the site changes, update this file first, then everything else.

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
Gold text on white (eyebrows) ............ #9A7B35
Light surfaces: ink #1D1D1F, muted #6E6E73, soft bg #F5F5F7, line #D2D2D7
Links on white pages ...................... #0F2544
Fonts: headings Archivo (800/900), body Inter.

Email header (Rola, Dec 16: "this is the header, everything should look like this"): band #21457A, the
transparent Business Manifesting wordmark centered (360x48 at 600 wide, 26px padding top and bottom),
rounded top corners from the 18px email card. Image: businessmanifesting.com/email/brand/header-band.png
(1200x200, band #21457A). GHL custom value {{custom_values.brand_header}} holds the same header in HTML.
Email buttons: gold #F2C75C pill, navy #0F2544 text, no underline. Never navy buttons.

## Old colors: replace on sight

#21457A  old site blue: still replace on the WEBSITE. Exception: it IS the email header band (see above).
#25497F  old card blue                                                -> #234167
#1F4C80, #285B94, #2A5590, #2C5590, #223F69  older blue drafts      -> #12335C / #16406C
#192F53, #152442                                                      -> #12335C (bg) / #0F2544 (text)
#0F2544 AS A BACKGROUND (headers, bands, page bg)                     -> #12335C
   (#0F2544 is CORRECT as text on gold buttons and dark text on white; do not flag it there)
#E8C468, #EBC96D  old flat golds                                      -> #F2C75C
#B8892A  old dark gold                                                -> #D8962A (gradient end) or #9A7B35 (gold text on white)
#957C41  old eyebrow gold                                             -> #9A7B35
#C62828 / red, warning colors: never in her reports (her rule).

## Grep pattern for checkers
21457A|25497F|1F4C80|285B94|2A5590|2C5590|223F69|192F53|152442|E8C468|EBC96D|B8892A|957C41
plus: background(-color)?:\s*#0F2544 and bgcolor="#0F2544"
