Your current Next.js and GSAP setup is technically excellent. The parallax effects, magnetic buttons, and horizontal scrolling make for a very premium feel. However, for the Malaysian timber and hardware market—especially targeting B2B contractors, factory managers, and practical DIYers—the copywriting and structure need to be less abstract and much more direct.

Terms like "The Living Wood" or "Bespoke" can sometimes feel a bit too poetic or disconnected for a contractor who just needs 500 reliable pallets or stable finger-joint wood delivered to a site in Johor. We need to use natural, professional Malaysian business English that emphasizes reliability, quality, and ready stock.

Here is a brainstormed restructure to optimize your landing page for high conversion in the local market.

### 1. The Sticky Header (Keep as is, minor addition)

* **Keep:** Locale Switcher (EN, MS, ZH) and Theme Toggle.
* **Update:** Ensure the navigation links are straightforward: *About Us, Products, Manufacturing Process, Contact*.
* **Addition:** Add a solid "Request Quotation" button directly in the header so it is always accessible.

### 2. The Hero Section (First Impression)

* **Current:** Parallax effect with `hero_timber.png` and Magnetic Button.
* **Improvement:** Make the headline strike immediately at their business needs.
* **Headline Idea:** Premium Timber & Industrial Pallets.
* **Sub-headline Idea:** Supplying high-grade finger-joint wood, custom pallets, and durable laminates for factories and construction projects across Malaysia.
* **Magnetic CTA Button:** Change to "Get Bulk Pricing" or "WhatsApp for Quote".

### 3. "Trusted Since 1994" (Replaces "The Living Wood")

* **Current:** Overlapping images with a 1994 watermark and slide-up reveals.
* **Improvement:** Shift the focus from an abstract concept to a track record of reliability. Malaysians buy from established, trusted suppliers.
* **Copy Idea:** "Solid Foundations, Built to Last." Follow this with a straightforward introduction about your commitment to quality materials and timely delivery from your Ulu Tiram facility.
* **Design Note:** Keep the GSAP slide-up reveal, but ensure the text describing your history renders starting strictly from the top of the container to keep the layout looking structurally sound.

### 4. Our Core Products (Replaces "Bespoke Products")

* **Current:** 3-column grid falling back to hardcoded data.
* **Improvement:** Rename to "Our Core Products". "Bespoke" sounds like a tailor shop; "Custom" or "Core" is better for hardware.
* **Visuals:** Use clean, high-resolution product photos. Ensure images of industrial pallets are plain and professional, without any distracting global pallet badges.
* **Technical Fix:** Update your data fetching! You need to swap out the old Aimeos endpoint (`http://localhost:8000/jsonapi/product`) and point this section to your new Lunar API to pull live inventory, just like your Shop page does.

### 5. The Production Process (Horizontal Conveyor Belt)

* **Current:** 7 phases scrolling horizontally.
* **Improvement:** 7 steps might lose a busy contractor's attention. Condense this into 4 or 5 punchy, high-impact steps to keep the scroll smooth and the message clear.
* *Step 1: Material Sourcing* (Strict moisture and density checks).
* *Step 2: Precision Milling* (Heavy-duty cutting and jointing).
* *Step 3: Quality Inspection* (Ensuring load capacity and straightness).
* *Step 4: Site Delivery* (Efficient logistics to your factory or site).



### 6. Quotation Form & FAQ (The Conversion)

* **Current:** Just an FAQ accordion.
* **Improvement:** Keep the FAQ (it is great for answering common questions about minimum order quantities (MOQ) or custom dimensions). However, you *must* add a clean Quotation Form right above or beside it. Give them a place to input their name, company, and project requirements before they reach the footer.

### 7. Footer & Floating WhatsApp

* **Keep:** The floating magnetic WhatsApp button is perfect. In Malaysia, WhatsApp is the primary business communication tool, and keeping it permanently visible is a guaranteed way to drive inquiries.
* **Keep:** SSM details (202003035274) and the Ulu Tiram, Johor address. Displaying SSM builds immediate corporate trust locally.

---

Regarding the migration to the new backend, would you like me to help draft the Next.js fetch function to connect this landing page's product grid directly to your new Lunar API?