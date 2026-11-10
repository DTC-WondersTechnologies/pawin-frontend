# PAWIN Testimonials — Content Sheet

Ready-to-use testimonial content for the **"Voices of Our Community"** section.

The website reads these from the `site_content` table using numbered keys:

| Field on screen | Database key | Notes |
|-----------------|--------------|-------|
| Name | `review_{n}_name` | Reviewer's full name |
| Position | `review_{n}_role` | Job title / company / location |
| Message | `review_{n}_quote` | The testimonial text |
| Avatar | `review_{n}_avatar` | Image URL (optional — falls back to a placeholder) |

Replace `{n}` with the review number (`1`, `2`, `3`, …).

> Quotes are stored **without** surrounding quotation marks. The site adds its own styling.

---

## Testimonial 1

- **Name:** Diana Ramadhan
- **Position:** Head of Pawin Stationery
- **Message:** I feel very greatful to be part of PAWIN innnovation future. We are a looking to make the stationery service more improved and efficient

---

## Testimonial 2

- **Name:** Angel Audax
- **Position:** E-Commerce Operations Lead, Pawin PLC
- **Message:** PAWIN gave me the room to grow from e-commerce specialist into leading operations. I have helped build the systems behind our online sales, and every smooth order shows the difference that structure makes.

---

## Testimonial 3

- **Name:** Prosper Prosper
- **Position:** Media Director
- **Message:** PAWIN gave me the space to turn my passion for storytelling into real media work. From capturing community moments to shaping how the brand looks and sounds, I have grown into a role I am genuinely proud of.

---

## Testimonial 4

- **Name:** David Ochieng
- **Position:** E-Commerce Operations Lead, Pawin PLC
- **Message:** PAWIN helped us move our retail business online properly — storefront, payments, and fulfilment. Our orders grew steadily because the systems finally worked the way customers expected.

---

## Testimonial 5

- **Name:** Esther Nkosi
- **Position:** Programme Manager, Dodoma Development Trust
- **Message:** The collaborative environment at PAWIN is something special. Their team helped us structure a partnership and report our impact credibly, which strengthened every funder conversation we had.

---

## Testimonial 6

- **Name:** George Bahati George
- **Position:** Business Strategy, Consultancy and Innovation
- **Message:** PAWIN PLC represents more than a business enterprise; it is a platform for transforming ideas into sustainable opportunities. Through strategic thinking, consultancy, and innovation, I envision PAWIN empowering people, inspiring entrepreneurship, and creating lasting impact through the power of unity.

---

## Copy-Paste Key Reference

```
review_1_name    = Diana Ramadhan
review_1_role    = Head of Pawin Stationery
review_1_quote   = I feel very greatful to be part of PAWIN innnovation future. We are a looking to make the stationery service more improved and efficient

review_2_name    = Angel Audax
review_2_role    = E-Commerce Operations Lead, Pawin PLC
review_2_quote   = PAWIN gave me the room to grow from e-commerce specialist into leading operations. I have helped build the systems behind our online sales, and every smooth order shows the difference that structure makes.

review_3_name    = Prosper Prosper
review_3_role    = Media Specialist
review_3_quote   = PAWIN gave me the space to turn my passion for storytelling into real media work. From capturing community moments to shaping how the brand looks and sounds, I have grown into a role I am genuinely proud of.

review_4_name    = David Ochieng
review_4_role    = E-Commerce Operations Lead, Pawin PLC
review_4_quote   = PAWIN helped us move our retail business online properly — storefront, payments, and fulfilment. Our orders grew steadily because the systems finally worked the way customers expected.

review_5_name    = Esther Nkosi
review_5_role    = Programme Manager, Dodoma Development Trust
review_5_quote   = The collaborative environment at PAWIN is something special. Their team helped us structure a partnership and report our impact credibly, which strengthened every funder conversation we had.
```

---

## How to Add Them

### Option A — Admin Dashboard (recommended)

1. Go to **Admin Dashboard → Community Reviews**.
2. Click **Add Review** to create each slot.
3. Fill in **Full Name**, **Role**, and **Review quote**.
4. Optionally upload an **Avatar**.
5. Click **Remove** on any unwanted review (one confirmation per review).

### Option B — Database

```sql
INSERT INTO site_content (id, content_value) VALUES
  ('review_1_name',  'Diana Ramadhan'),
  ('review_1_role',  'Head of Pawin Stationery'),
  ('review_1_quote', 'I feel very greatful to be part of PAWIN innnovation future. We are a looking to make the stationery service more improved and efficient'),
  ('review_2_name',  'Angel Audax'),
  ('review_2_role',  'E-Commerce Operations Lead, Pawin PLC'),
  ('review_2_quote', 'PAWIN gave me the room to grow from e-commerce specialist into leading operations. I have helped build the systems behind our online sales, and every smooth order shows the difference that structure makes.'),
  ('review_3_name',  'Prosper Prosper'),
  ('review_3_role',  'Media Specialist'),
  ('review_3_quote', 'PAWIN gave me the space to turn my passion for storytelling into real media work. From capturing community moments to shaping how the brand looks and sounds, I have grown into a role I am genuinely proud of.'),
  ('review_4_name',  'David Ochieng'),
  ('review_4_role',  'E-Commerce Operations Lead, Pawin PLC'),
  ('review_4_quote', 'PAWIN helped us move our retail business online properly — storefront, payments, and fulfilment. Our orders grew steadily because the systems finally worked the way customers expected.'),
  ('review_5_name',  'Esther Nkosi'),
  ('review_5_role',  'Programme Manager, Dodoma Development Trust'),
  ('review_5_quote', 'The collaborative environment at PAWIN is something special. Their team helped us structure a partnership and report our impact credibly, which strengthened every funder conversation we had.')
ON DUPLICATE KEY UPDATE content_value = VALUES(content_value);
```

> MySQL note: a single quote inside the text is escaped by doubling it (`''`) — for example `PAWIN''s` if the quote contains an apostrophe.

---

## Optional Avatars

If you want photos, any square image URL works:

```
review_1_avatar = https://i.pravatar.cc/150?img=1
review_2_avatar = https://i.pravatar.cc/150?img=12
review_3_avatar = https://i.pravatar.cc/150?img=5
review_4_avatar = https://i.pravatar.cc/150?img=68
review_5_avatar = https://i.pravatar.cc/150?img=45
```

If no avatar is set, the site falls back to `https://picsum.photos/seed/review{n}/400/400`.

---

## Format Rules

- **Name** — real name or "First Name + Initial"; keep it short.
- **Position** — `Role, Company` or `Role, City`; one line, no full stop.
- **Message** — 1–3 sentences, first person, specific about the outcome; avoid quoting marks and emojis in the stored value.
- Keep each message under ~220 characters for the best card layout.

*Last updated: November 2026*
