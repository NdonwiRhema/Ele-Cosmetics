# Ele Cosmetics — Brand Identity & Design System

Ele Cosmetics is a high-end luxury beauty brand that bridges the gap between organic skincare science and cutting-edge digital curation. This design system specifies the visual aesthetics, layouts, and interaction patterns for the Ele Cosmetics e-commerce web application.

---

## 1. Brand Positioning & Tone
- **Organic Luxury:** Clean, botanical, high-performance skincare.
- **Warm Humanism:** Moving away from sterile, automated AI aesthetics towards soft textures, mineral tones, and editorial layout structures.
- **Tech-Forward Precision:** Immersive selfie-scanning and personalized shade matching driven by the Gemini Multimodal AI pipeline.

---

## 2. Color Palette (HSL & Hex)
The palette combines earthy, calming neutrals with premium metallic and skin-tone accents:

| Token Name | Hex Code | HSL Value | Description |
| :--- | :--- | :--- | :--- |
| **Warm Alabaster** | `#FBF9F6` | `hsl(36, 20%, 97%)` | Primary background, soft on the eyes. |
| **Rich Charcoal** | `#1A1C1E` | `hsl(210, 11%, 11%)` | Primary typography and structural lines. |
| **Brushed Gold** | `#D4AF37` | `hsl(47, 65%, 52%)` | Accent color for call-to-actions, borders, and metals. |
| **Rose Blush** | `#D4A5A5` | `hsl(0, 34%, 74%)` | Cosmetic accent, warm skin-undertone shade. |
| **Glass Silk** | `rgba(251, 249, 246, 0.7)` | — | Translucent card backdrops with 12px blur. |

---

## 3. Typography
We pair an elegant editorial serif with a clean, high-performance sans-serif font:

- **Headings (Editorial Serif):** *Playfair Display*
  - Used for hero statements, product titles, and editorial quotes.
  - Weight: 600 (Semi-bold) or 700 (Bold).
- **Body & Controls (Modern Sans-serif):** *Outfit* or *Inter*
  - Used for navigation links, product descriptions, pricing, buttons, and system text.
  - Weights: 400 (Regular), 500 (Medium), 600 (Semi-bold).

---

## 4. Key Interactive Elements & Micro-Animations
The digital storefront feels premium through subtle, tactile physics:

### A. GSAP Scroll Animations
- **Product Floating:** Skincare bottles and cosmetics drift slightly on scroll, giving a weightless, luxury feel.
- **Text Reveal:** Large editorial headings fade and slide up sequentially as they enter the viewport.

### B. Framer Motion Swiper Deck ("Match Your Look")
- Tinder-style swipable product cards.
- **Drag Right:** Instantly adds the item to the Shopping Cart with a flying particle effect.
- **Drag Left:** Skips the item, sliding the card off-screen.
- **Tactile Feedback:** Cards rotate slightly relative to the drag angle and direction.

### C. AI Selfie Capture Lab (`react-webcam`)
- **Selfie Viewfinder:** Housed in a soft, arched gold frame.
- **Scanner Effect:** When capturing, a horizontal glowing gold laser scan line glides up and down across the webcam feed.
- **Recommendations Reveal:** The Gemini AI output reveals recommended products through a fade-in cascading stagger animation.

---

## 5. Responsive Grid & Layouts
- **Mobile Viewport (390px - 430px):**
  - Sticky bottom tab navigation for quick access to Catalog, Match Deck, Selfie Lab, and Cart.
  - Carousel scroll for products instead of rigid grid blocks.
- **Desktop Viewport (1024px+):**
  - Glassmorphic top-bar navigation.
  - Split-screen hero layouts (high-resolution product setting on one side, clean typographic copy on the other).
