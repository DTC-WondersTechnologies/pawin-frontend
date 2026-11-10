# PAWIN PLC — Services Documentation

> Detailed reference for the services PAWIN PLC offers, how they are represented on the website, and where the content lives in the codebase.

**Domain:** https://pawinplc.com
**Last Updated:** November 2026

---

## 1. Overview

PAWIN PLC is a pan-African company that operates across **consultancy** and **e-commerce / digital transformation**, with supporting programmes in training, industry development, and investment facilitation.

The website currently presents services in two places:

| Location | Component | Purpose |
|----------|-----------|---------|
| Navbar dropdown ("Services") | `src/components/blocks/Navbar1Demo.tsx` | Quick navigation to each service page |
| Homepage cards | `src/components/FeaturedInnovations.tsx` | Visual overview of all service offerings |
| Service detail page | `src/components/ProjectDetail.tsx` | Full description and key areas per service |

Routes follow the pattern `/projects/<slug>` (e.g. `/projects/ecommerce-digital-transformation`).

---

## 2. Core Service Areas

PAWIN's two primary, active business lines are:

1. **Consultancy** — research consultancy and business consultancy
2. **E-Commerce & Digital Transformation** — the company's operational e-commerce side

The remaining areas (training, agriculture/mining/construction, partnerships/investment) are complementary service lines that support the core offer.

---

### 2.1 Research Consultancy

**Slug:** `research-consultancy`
**Category:** Research
**Icon:** Microscope (red `#fe4f51`)
**Navbar description:** "Turning evidence into actionable insight."
**Status:** Core service (dedicated dropdown entry and detail page)

**What it covers:**
- Market and industry research across African markets
- Feasibility studies and opportunity assessments
- Data collection, surveys, and evidence-based analysis
- Competitor and policy analysis
- Research reports and strategic recommendations

**Typical clients:** Businesses entering new markets, development organisations, investors, government-linked programmes.

**Detail page sections:** Overview + long-form description, Key Areas, What We Offer (6 offerings), Our Approach (5 steps), What You Receive (deliverables), Outcomes, Sectors We Cover, and a contact CTA.---

### 2.2 Business Consultancy

**Slug:** `business-strategy-consultancy`
**Category:** Strategy
**Icon:** Zap (amber `#ffae1f`)
**Navbar description:** "Delivering excellence with international standards."
**Image:** `https://images.unsplash.com/photo-1560250097-0b93528c311a?...`

**Full description (site copy):**
> We deliver excellence with international standards, helping organizations navigate complex market dynamics. Our strategic advisory services focus on long-term sustainability, operational optimization, and competitive positioning within the pan-African landscape.

**Key areas:**
- Strategic Market Analysis
- Operational Excellence Audits
- Business Model Innovation
- Change Management & Scaling

**Extended scope:**
- Business planning and growth strategy
- Organisational structuring and process optimisation
- Go-to-market strategy
- Performance improvement and turnaround support
- Regulatory and compliance advisory

---

### 2.3 E-Commerce & Digital Transformation

**Slug:** `ecommerce-digital-transformation`
**Category:** Digital
**Icon:** Globe (red `#fe4f51`)
**Navbar description:** "Connecting Africa to the global economy."
**Image:** `https://images.unsplash.com/photo-1573164713988-8665fc963095?...`

**Full description (site copy):**
> Connecting Africa to the global economy through robust digital infrastructure. We specialize in transforming traditional business models into digital-first powerhouses, leveraging e-commerce, cloud computing, and data-driven insights.

**Key areas:**
- Full-stack E-commerce Deployment
- Digital Payment Integration
- Supply Chain Digitization
- Omnichannel Strategy

**Extended scope (the company's active e-commerce side):**
- Online store setup and management
- Payment gateway and mobile-money integration
- Product catalogue and inventory digitisation
- Digital marketing and conversion optimisation
- Cloud hosting, analytics, and automation
- Digital transformation roadmaps for traditional businesses

---

## 3. Supporting Service Areas

### 3.1 Training, Mentorship & Capacity Building

**Slug:** `training-mentorship-capacity-building`
**Category:** Education
**Icon:** Book (amber)
**Navbar description:** "Unlocking hidden potential through guidance."

**Full description (site copy):**
> Unlocking hidden potential through structured guidance and professional development. Our programs are designed to equip the next generation of African leaders and entrepreneurs with the technical and soft skills required for global success.

**Key areas:**
- Executive Leadership Coaching
- Entrepreneurship Bootcamps
- Technical Skill Workshops
- Corporate Training Programs

---

### 3.2 Agriculture, Mining & Construction

**Slug:** `agriculture-mining-construction`
**Category:** Development
**Icon:** Trees (red)
**Navbar description:** "Driving Africa's sustainable development."

**Full description (site copy):**
> Driving Africa's sustainable development by modernizing core industries. We integrate technology and sustainable practices into agriculture, extraction, and infrastructure to create value that lasts for generations.

**Key areas:**
- Agri-Tech Implementation
- Sustainable Mining Solutions
- Smart Construction Tech
- Resource Efficiency Management

---

### 3.3 Partnerships, Grants & Investment

**Slug:** `partnerships-grants-investment`
**Category:** Growth
**Icon:** Heart (amber)
**Navbar description:** "Building bridges for growth and impact."

**Full description (site copy):**
> Building bridges for growth and impact by connecting high-potential projects with strategic capital. We facilitate international partnerships, manage grant acquisitions, and prepare organizations for multi-stage investment rounds.

**Key areas:**
- Investment Readiness Prep
- Grant Writing & Management
- Strategic Global Partnerships
- Impact Investment Sourcing

---

## 4. Summary Table

| # | Service | Slug | Category | Role |
|---|---------|------|----------|------|
| 1 | Research Consultancy | `research-consultancy` | Research | Core |
| 2 | Business Strategy & Consultancy | `business-strategy-consultancy` | Strategy | Core |
| 3 | E-Commerce & Digital Transformation | `ecommerce-digital-transformation` | Digital | Core / active operations |
| 4 | Training, Mentorship & Capacity Building | `training-mentorship-capacity-building` | Education | Supporting |
| 5 | Agriculture, Mining & Construction | `agriculture-mining-construction` | Development | Supporting |
| 6 | Partnerships, Grants & Investment | `partnerships-grants-investment` | Growth | Supporting |

---

## 5. Where the Content Lives

| File | What it controls |
|------|------------------|
| `src/components/blocks/Navbar1Demo.tsx` | Services dropdown: titles, descriptions, icons, routes |
| `src/components/FeaturedInnovations.tsx` | Homepage service cards: image, category, title, description, slug |
| `src/components/ProjectDetail.tsx` | Detail page: title, category, full description, image, key areas |

> **Detail page content:** every service now uses the extended template in `ProjectDetail.tsx` — Overview with long-form paragraphs, Key Areas, What We Offer (6 items), Our Approach (5 steps), What You Receive (deliverables), Outcomes, Sectors We Cover, and a contact CTA. Optional fields are declared on each `projectData` entry and sections render only when present.

### Service images

Homepage card images are overridable from the backend via `site_content` keys:

```
innovation_1_image
innovation_2_image
...
innovation_6_image
```

If no override exists, the hard-coded Unsplash images in `FeaturedInnovations.tsx` are used.

### Adding a new service

1. Add an entry to the `menu[].items` array in `Navbar1Demo.tsx` (title, description, icon, url).
2. Add a card to `baseInnovations` in `FeaturedInnovations.tsx` (image, category, title, description, slug).
3. Add a matching key to `projectData` in `ProjectDetail.tsx` with `title`, `category`, `description`, `image`, and `features`.
4. Optionally upload a new image and store it as `innovation_N_image` in `site_content`.

### Removing or renaming a service

Remove entries from all three files above; otherwise, navbar links will point to a "Project Not Found" page.

---

## 6. Branding Reference

| Item | Value |
|------|-------|
| Primary accent (amber) | `#ffae1f` |
| Secondary accent (red) | `#fe4f51` |
| Dark background | `slate-900` |
| Logo | Cloudinary `pawin_assets/pawin_logo_png.png` |

Icons alternate between amber and red to create visual rhythm in the dropdown.

---

## 7. Notes & Recommendations

- **Research consultancy** is currently merged into Business Strategy & Consultancy. If the company wants it visible as a distinct service, add a dedicated `research-consultancy` entry across the three components listed in section 5.
- **E-commerce is the active operational line** — it deserves prominent placement (homepage hero, navbar, and detail page) and case studies as they become available.
- Keep service descriptions short in the navbar (one line) and detailed on the `ProjectDetail` page.
- Update this document whenever services are added, renamed, or removed from the site.

---

*Source of truth for site copy: `src/components/ProjectDetail.tsx` and `src/components/FeaturedInnovations.tsx` as of November 2026.*
