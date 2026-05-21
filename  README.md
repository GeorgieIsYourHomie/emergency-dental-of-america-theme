# 🦷 Emergency Dental of America - Frontend Engine

A lightweight, high-performance child theme extension that creates a fast, app-like experience using native WordPress capabilities. It completely avoids heavy transition libraries or bloated page refreshes.

## 🚀 Core Architecture

Instead of reloading the entire webpage when a user changes options, the theme uses native **Asynchronous JavaScript** to fetch data in the background and update the page instantly.

1. **Initial Server Load:** Custom WordPress shortcodes (`/snippets/custom-shortcodes.php`) serve initial content right from the database on the very first page load.
2. **Initial Server Load:** Custom WordPress API modifier (`/snippets/clinic-location-api-modifier.php`) serve optimized, structured dynamic clinic data right from the database on the every user request.
3. **Clinic Data Switcher (`/assets/js/clinic-location-display-manager.js`):** Listens to the location dropdown picker, triggers a smooth CSS opacity transition, requests field data asynchronously via the native WordPress REST API (`/wp-json/wp/v2/clinics`), updates the content, and pushes the new clinic folder structure to the browser address bar.
4. **Persona Marketing Router (`/assets/js/persona-router.js`):** Listens to ad campaign tracking selectors, alters marketing headlines and hero image assets matching Google Ads intents on the fly, and updates URL parameters (`?persona=`) without breaking the active location route paths.

## 🛠️ Key DOM Integration Points

To keep things working seamlessly when updating layouts or styles, look for these specific selectors:

- **Interactive Inputs (Targeted by ID):**
  - `#eda_location_dropdown` - The master location dropdown list selector.
  - `#eda-persona-picker` - The ad campaign audience segment selector.
  - `#contact-section` - The visual card component shell that fades out and handles data transitions.
- **Data Presentation Targets (Targeted by Class):**
  - `.eda-main-headline` / `.eda-main-subheadline` - Content headers updated by the marketing persona script.
  - `.eda-persona-image img` - The main header image block managed by the persona engine.
  - `.eda-dynamic-title-target` / `.eda-phone-number-target` / `.eda-address-box-target` / `.eda-hours-list` - Data containers wiped and rewritten on demand by the location switcher.