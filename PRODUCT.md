# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- Primary: the diner, seated at the table, who scans the QR with their phone, often under dim restaurant light or full sun on a terrace. Job: decide what to order and know whether they can eat it.
- Secondary: the venue owner, who only prepares a spreadsheet (CSV) and runs one command (or has it done for them).
- Venues: bars and taverns, mid-range restaurants, cafés and brunch spots, and chef-led restaurants. All four are target audiences.

## Product Purpose
Turn a venue's spreadsheet into its menu with the 14 mandatory EU allergens (Regulation 1169/2011): a phone menu with a "what can't you eat?" filter, a printable allergen matrix for inspections, and a QR code. Success: a diner with an allergy finds what they can eat in seconds, and the venue passes inspection with the printed table.

## Positioning
Strict by design: it refuses to build if any dish lacks allergen information or names something that is not one of the 14. Static files, no server, works offline, open source.

## Operating Context
QR on the table; phone in one hand; sometimes poor connection. Printed A4 table kept for health inspections. Owners edit in Excel or Google Sheets (Spanish Excel exports `;` separated CSV).

## Capabilities and Constraints
- Static HTML output; no external fonts or network required.
- Per-venue accent colour (hex) is configurable; text on it picks black or white by contrast.
- Light and dark mode; respects reduced motion.
- Open decision: per-venue visual styles (the four venue types must not all look like the same template).

## Brand Commitments
None yet. Name: carta-alergenos.

## Evidence on Hand
Example menu at `ejemplo/carta.csv` (synthetic). No real venue content, photographs or logos.

## Product Principles
- Allergen information is never hidden for the sake of looks.
- Reading the menu comes first; nothing delays or obstructs it.
- Each venue should look like itself, not like a generated template.
- It must never feel like a delivery app (no cart, no product cards grid, no photo-led listings).

## Accessibility & Inclusion
Readable in dim light and full sun; 44px touch targets; works at 320px; keyboard and screen-reader usable filter.
