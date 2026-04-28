import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      websiteType,
      businessName,
      industry,
      style,
      pages,
      features,
      tone,
      extra,
    } = body;

    if (!businessName || !websiteType) {
      return NextResponse.json(
        { error: "Business name and website type are required." },
        { status: 400 }
      );
    }

    const prompt = `
You are a world class UI designer, conversion copywriter, frontend developer, and SaaS landing page expert.

Generate a premium multi page website that looks like a real high end template from Framer, Webflow, Linear, Stripe, Vercel, or modern AI SaaS websites.

User input:
Website type: ${websiteType}
Business name: ${businessName}
Industry: ${industry}
Preferred style: ${style}
Requested pages: ${pages}
Requested features: ${features}
Tone: ${tone}
Extra instructions: ${extra}

PAGE REQUIREMENTS:
Always generate these pages:
1. Home page: index.html
2. Projects page: projects.html
3. Pricing page: pricing.html
4. Contact page: contact.html

Add extra pages if requested by the user.

NAVIGATION RULES:
Every page must include a premium navbar with:
- Logo text using the business name
- Links to index.html, projects.html, pricing.html, contact.html
- CTA button
Do not link to /generator, /dashboard, /login, /pricing, or any app route.

PREMIUM DESIGN RULES:
1. The website must look like a finished paid template, not a basic AI output.
2. Use a strong hero section with:
   - badge
   - big headline
   - strong subheadline
   - two CTA buttons
   - trust indicators
   - visual mockup or stats card made with CSS
3. Use modern visual hierarchy:
   - large headings
   - short paragraphs
   - cards
   - grids
   - soft borders
   - gradient backgrounds
   - glassmorphism panels
   - subtle shadows
4. Use premium colors based on the user's style.
5. Use real business specific copy. No generic filler.
6. No lorem ipsum.
7. Add hover effects for buttons and cards.
8. Add responsive design for mobile.
9. Add footer on every page.
10. Use CSS shapes, gradients, badges, cards, and simple icon circles. No external images.

HOME PAGE MUST INCLUDE:
- Navbar
- Hero
- Feature cards
- Process or how it works
- Projects preview
- Pricing preview
- Testimonials
- FAQ
- Contact CTA
- Footer

PROJECTS PAGE MUST INCLUDE:
- Navbar
- Page hero
- 4 to 6 project or case study cards
- Results or metrics section
- CTA
- Footer

PRICING PAGE MUST INCLUDE:
- Navbar
- Pricing hero
- 3 pricing cards
- Feature comparison
- FAQ
- CTA
- Footer

CONTACT PAGE MUST INCLUDE:
- Navbar
- Contact hero
- Contact form UI
- Business details
- FAQ or support section
- Footer

TECH RULES:
1. Return only valid JSON.
2. Do not wrap the JSON in markdown.
3. Use only HTML, CSS, and JavaScript.
4. No external CDN.
5. No external fonts.
6. No external images.
7. No <link rel="stylesheet"> inside html.
8. No <script src=""> inside html.
9. HTML field must contain body content only.
10. CSS must be inside css field or globalCss.
11. JavaScript must be inside js field.
12. Make all pages responsive.
13. Keep the code compact enough to fit in one response.

CSS QUALITY RULES:
Use this kind of design language:
- dark premium background
- gradient glow overlays
- max width containers
- rounded 24px cards
- soft borders rgba(255,255,255,.10)
- buttons with hover lift
- clean responsive grids
- mobile nav stacking if needed

Return JSON exactly in this format:

{
  "projectName": "string",
  "pages": [
    {
      "name": "Home",
      "slug": "index.html",
      "html": "string",
      "css": "string",
      "js": "string"
    },
    {
      "name": "Projects",
      "slug": "projects.html",
      "html": "string",
      "css": "string",
      "js": "string"
    },
    {
      "name": "Pricing",
      "slug": "pricing.html",
      "html": "string",
      "css": "string",
      "js": "string"
    },
    {
      "name": "Contact",
      "slug": "contact.html",
      "html": "string",
      "css": "string",
      "js": "string"
    }
  ],
  "globalCss": "string",
  "notes": "string"
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });

    const raw = response.text || "";

    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsed;

    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        {
          error: "AI returned invalid JSON. Please try again.",
          raw: cleaned,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error("Gemini generate API error:", error);

    if (error?.status === 429) {
      return NextResponse.json(
        {
          error:
            "Free AI limit reached. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "Website generation failed. Please try again." },
      { status: 500 }
    );
  }
}