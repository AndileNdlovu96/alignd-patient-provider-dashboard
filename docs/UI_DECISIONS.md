# UI Design & Interaction Rationale

## Brand Alignment

The dashboard mirrors Alignd's public brand patterns:

-   Teal primary actions
-   Gold accent (back button emphasis)
-   Light card-based surfaces
-   Pill-style navigation

This reduces arbitrary styling decisions and maintains visual coherence.

------------------------------------------------------------------------

## Interaction Design

-   Back button positioned within header action region
-   Modal overlays content via backdrop (not inline rendering)
-   Loading spinner communicates async state clearly
-   Disabled states enforced visually and functionally
