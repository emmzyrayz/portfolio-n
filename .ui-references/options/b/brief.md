# B · Compact developer profile

[Dark desktop `327:1805`](https://www.figma.com/design/gb4eGfZ9nq5nIOmWkiN36Y/Personal-Portfolio-Website-Template-%7C-Mobile---Desktop--Community-?node-id=327-1805) · [Desktop hero `327:1807`](https://www.figma.com/design/gb4eGfZ9nq5nIOmWkiN36Y/Personal-Portfolio-Website-Template-%7C-Mobile---Desktop--Community-?node-id=327-1807) · [Work `327:2026`](https://www.figma.com/design/gb4eGfZ9nq5nIOmWkiN36Y/Personal-Portfolio-Website-Template-%7C-Mobile---Desktop--Community-?node-id=327-2026) · [Mobile `327:2147`](https://www.figma.com/design/gb4eGfZ9nq5nIOmWkiN36Y/Personal-Portfolio-Website-Template-%7C-Mobile---Desktop--Community-?node-id=327-2147) · [Mobile hero `327:2149`](https://www.figma.com/design/gb4eGfZ9nq5nIOmWkiN36Y/Personal-Portfolio-Website-Template-%7C-Mobile---Desktop--Community-?node-id=327-2149)

The Pages canvas contains light and dark pairs plus mobile menu variants. In the 1440 × 6498 dark frame, a compact header sits over a 552px hero with text, location, availability, social links and an offset portrait. Work alternates the image side in split cards. The 375 × 9382 frame stacks the portrait above the copy. Its 880px hero uses 16px side padding.

## Adaptation

Use the dark palette and a single theme. Place the owner-supplied formal headshot in an offset slate frame. Keep the original image for implementation. A short introduction leaves room for availability and a direct work link. Put work next, with each split layout centered in a full-height section. On mobile, center a smaller portrait above the introduction and place each project image above its description. Keep the DOM order consistent.

**Tradeoff** The familiar layout makes roles and links easy to scan. The contained media offers less space for immersive scenes.

## Proposed tokens

Page `#030712`, band `#111827`, panel `#1F2937`, text `#F9FAFB`, secondary `#D1D5DB`, status `#34D399`. Inter or a system sans, 60/36px headings and 16px body. Use 80/16px gutters, 12px panels and 8px buttons. Pair the status dot with text.

## UniArchive storyboard

1. The first split panel enters in normal flow with the role, project summary and live link visible.
2. A search result highlights, a PDF replaces the search view with a 250ms dissolve, and an offline indicator appears in the mockup. Keep the frame steady.
3. Hold the reader still, then fade its background light as the next panel appears.

Keep project copy and links immediately visible. Use natural scrolling and a persistent Pause motion control. Stop offscreen or in hidden tabs. Default to the static poster for reduced motion, data saver, unavailable media or disabled JavaScript. Use only synthetic course data and label the demo. Review the prototype before animating the other three projects.

## Provenance

The file links to [Sagar Shah’s implementation](https://github.com/shahsagarm/sagarshah.dev). Its code license does not establish rights to the Figma assets.

The original Community and individual asset permissions remain unverified. No template artwork, photos, fonts or code were imported. Confirm licenses and attribution for any eventual assets and fonts. The [generated preview](preview.png) is a composition study with synthetic product imagery. It is not a production asset or a verified likeness.
