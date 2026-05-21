// -------------------------------------------------------------------------
// * CLINIC LOCATION DISPLAY MANAGER
// -------------------------------------------------------------------------
// Orchestrates the asynchronous UI updates when a user selects a clinic.
// Utilizes an opacity transition to mask DOM text swapping and DOM manipulation.

document.addEventListener("DOMContentLoaded", () => {
  const locationPicker = document.getElementById("eda-location-picker");
  if (!locationPicker) return; // Silent exit if picker is absent from the current view

  locationPicker.addEventListener("change", function () {
    const clinicSlug = this.value;
    if (!clinicSlug) return; // Prevent execution on empty placeholder option

    const responseContainer = document.getElementById("contact-section");
    if (!responseContainer) {
      console.error(
        "Layout Engine Error: '#contact-section' is missing from the DOM tree.",
      );
      return;
    }

    // Step 1: Initiate visual fade-out via CSS transition rules
    responseContainer.classList.add("eda-is-hidden");

    // Step 2: Intercept the end of the fade animation to execute the data swap securely out of view
    responseContainer.addEventListener(
      "transitionend",
      async function handleFadeOut(e) {
        if (e.propertyName !== "opacity") return; // Ensure handler only fires for the opacity property
        responseContainer.removeEventListener("transitionend", handleFadeOut); // End listener to prevent multiple triggers

        try {
          // Step 3: Fetch requested clinic data from custom WordPress REST API fields
          const response = await fetch(
            `/wp-json/wp/v2/clinics?slug=${clinicSlug}`,
          );
          if (!response.ok)
            throw new Error(
              `API unreachable. Network status: ${response.status}`,
            );

          const postsArray = await response.json();
          if (postsArray.length === 0)
            throw new Error(
              `Zero records returned for city slug: ${clinicSlug}`,
            );

          const clinicData = postsArray[0];
          console.log("Success✨, clinic payload retrieved:", clinicData);

          // Step 4: Delegate data mapping to isolated sub-rendering updates
          updateTextAndLinks(clinicData);
          updateSocialLinks(clinicData.acf);
          updateWeeklyHours(clinicData.acf.weekly_hours);
          updateGoogleMap(clinicData.acf.street_address);
          updateBrowserURL(clinicSlug);
        } catch (error) {
          console.error(
            "Application Runtime Crash during layout rendering:",
            error,
          );
        } finally {
          // Step 5: Restore layout container visibility smoothly post-render
          responseContainer.classList.remove("eda-is-hidden");
        }
      },
    );
  });
});

//  -------------------------------------------------------------------------
//  REACTIVE RENDERING FUNCTION MODULES: Each function is designed to handle a specific subset of the UI update process based on clinic data, ensuring separation of concerns and easier maintenance.
//  -------------------------------------------------------------------------

// Text and Links: Updates static text elements and contact links based on the clinic's ACF data
function updateTextAndLinks(clinicData) {
  const titleElement = document.querySelector(".eda-dynamic-title-target");
  if (titleElement) {
    titleElement.textContent = `Contact Your Emergency Dentist in ${clinicData.title.rendered}`;
  }

  const phoneText = document.querySelector(".eda-phone-number-target");
  if (phoneText) {
    phoneText.textContent = clinicData.acf.phone_number;
  }

  const phoneLink = document.querySelector(".eda-phone-link-target");
  if (phoneLink) {
    phoneLink.setAttribute("href", `tel:${clinicData.acf.phone_number}`);
  }

  const addressBox = document.querySelector(".eda-address-box-target");
  if (addressBox) {
    addressBox.innerHTML = clinicData.acf.street_address; // Expects raw HTML strings containing line breaks (<br />)
  }
}

// Social Media Links: Updates the href attributes of social media icons based on ACF fields
function updateSocialLinks(acf) {
  const fbLink = document.querySelector(
    ".wp-social-link-facebook .wp-block-social-link-anchor",
  );
  const igLink = document.querySelector(
    ".wp-social-link-instagram .wp-block-social-link-anchor",
  );

  if (fbLink && acf.facebook_url) {
    fbLink.setAttribute("href", acf.facebook_url);
  } else if (!fbLink) {
    console.error(
      "Layout Warning: Native WP Facebook block anchor missing from active template view.",
    );
  }

  if (igLink && acf.instagram_url) {
    igLink.setAttribute("href", acf.instagram_url);
  } else if (!igLink) {
    console.error(
      "Layout Warning: Native WP Instagram block anchor missing from active template view.",
    );
  }
}

// Weekly Hours: Dynamically generates and injects a formatted list of weekly hours into the DOM
function updateWeeklyHours(weeklyHours) {
  // 1. Look for our generated list first; fallback to the primary block container on initial page load
  const hoursTarget = document.querySelector(".eda-hours-list") || document.querySelector(".eda-hours-list-target");

  if (!hoursTarget) {
    console.error("Layout Warning: Dedicated scheduling target container node missing from active DOM tree.");
    return;
  }
  if (!weeklyHours) return;

  // 2. Construct a flat, clean semantic HTML template structure
  let hoursHTML = '<ul class="eda-hours-list" style="list-style:none; padding:0; margin:0; line-height:1.8;">';
  for (const [day, hoursText] of Object.entries(weeklyHours)) {
    const displayHours = hoursText ? hoursText.trim() : "Closed"; 
    hoursHTML += `<li><strong>${day}:</strong> ${displayHours}</li>`;
  }
  hoursHTML += "</ul>";

  // 3. Conditional Replacement Engine Execution Strategy
  if (hoursTarget.classList.contains("eda-hours-list")) {
    // SUCCESSIVE RUNS: Replace the entire element node tree cleanly using standard outerHTML replacement
    hoursTarget.outerHTML = hoursHTML;
  } else {
    // INITIAL LOAD RUN: Clear the placeholder shortcode string and inject our structured data cleanly inside
    hoursTarget.innerHTML = hoursHTML;
  }
}

// Google Map: Updates the embedded Google Map iframe source URL based on the clinic's street address, ensuring proper URL encoding and sanitization of the address string
function updateGoogleMap(streetAddress) {
  const mapContainer = document.querySelector(".eda-map-container");
  if (!mapContainer || !streetAddress) return;

  const mapIframe = mapContainer.querySelector("iframe");
  if (mapIframe) {
    // Strip trailing layout tags (<br />, \r\n) and compress layout whitespaces into a valid URL parameter string
    const cleanAddress = streetAddress
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const encodedAddress = encodeURIComponent(cleanAddress);

    mapIframe.setAttribute(
      "src",
      `https://maps.google.com/maps?q=${encodedAddress}&t=m&z=14&output=embed&iwloc=near`,
    );
  }
}

// Browser URL: Updates the browser URL to reflect the currently selected clinic, while preserving any existing inbound marketing parameters (e.g., ?persona=)
function updateBrowserURL(clinicSlug) {
  const urlParams = new URLSearchParams(window.location.search);
  const activePersona = urlParams.get("persona"); // Preserve inbound marketing parameters safely
  const querySuffix = activePersona ? `?persona=${activePersona}` : "";

  const targetURL = `/clinics/${clinicSlug}/${querySuffix}`;
  window.history.pushState({ path: targetURL }, "", targetURL);
}
