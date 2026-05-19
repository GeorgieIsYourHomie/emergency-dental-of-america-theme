// ------------------------------------------------------------------------
// * CLINIC DATA SWITCHER (Location Picker Dropdown)
// ------------------------------------------------------------------------
// Core architecture: Smoothly fades out old text, grabs the new information
// from the database in the background, updates the page text, and changes
// the website address bar automatically.

document.addEventListener("DOMContentLoaded", () => {
  // Grab the primary dropdown interaction selector
  const locationPicker = document.getElementById("eda-location-picker");

  // Lister: clinic location dropdown selector element
  if (locationPicker) {
    locationPicker.addEventListener("change", function () {
      const clinicSlug = this.value;

      // Select the empty placeholder option, stop here
      if (!clinicSlug) return;

      // Fetch the response container dynamically on change
      const responseContainer = document.getElementById("response-container");

      if (!responseContainer) {
        console.error(
          "Critical Error: element '#response-container' not found on the page.",
        );
        return;
      }

      // Step 1. Smooth visual appearance: Add a CSS class to the clinic card box.
      // This triggers a smooth CSS fade-and-slide up animation so the old text elegantly disappears.
      responseContainer.classList.add("eda-is-hidden");

      // Step 2. Animation timing manager: Wait for the fade-out animation to completely finish before doing anything.
      // This ensures the text doesn't awkwardly jump or flash while still visible.
      responseContainer.addEventListener(
        "transitionend",
        async function handleFadeOut(e) {
          // Only trigger once the opacity change completes, ignoring other layout shifts
          if (e.propertyName !== "opacity") return;

          // Clean up our animation listener so it doesn't duplicate or waste browser memory
          responseContainer.removeEventListener("transitionend", handleFadeOut);

          // Wrapped in try...catch to cleanly manage errors with async/await
          try {
            // Step 3. Fetch new content: Request from WordPress REST API for the exact phone number,
            // address, and operational hours for the clinic slug the user clicked.
            const response = await fetch(
              `/wp-json/wp/v2/clinics?slug=${clinicSlug}`,
            );

            if (!response.ok) {
              throw new Error(
                `Could not reach server database. Status: ${response.status}`,
              );
            }

            // Success: retrieved the JSON data pack from the API response
            const postsArray = await response.json();

            if (postsArray.length === 0) {
              throw new Error(`No database data found for: ${clinicSlug}`);
            }

            // Success: Clinic data
            const data = postsArray[0];
            console.log("Fetched clinic data:", data);

            // Step 4. Update page content: Swap out the old text inside our elements
            // with the fresh information we just pulled from the database fields.

            // Location title
            document.querySelector(".eda-dynamic-title").textContent =
              `Need Urgent Care? Contact Your Emergency Dentist in ${data.title.rendered}`;

            // Phone Text & Clickable Phone Link
            document.querySelector(".eda-phone-number-target").textContent =
              data.acf.phone_number;

            document
              .querySelector(".eda-phone-link-target")
              .setAttribute("href", `tel:${data.acf.phone_number}`);

            // Address with line breaks
            document.querySelector(".eda-address-box").innerHTML =
              data.acf.street_address.replace(/\n/g, "<br>");

            // Operational hours mapping
            const weeklySchedule = {
              Monday: data.acf.monday_hours,
              Tuesday: data.acf.tuesday_hours,
              Wednesday: data.acf.wednesday_hours,
              Thursday: data.acf.thursday_hours,
              Friday: data.acf.friday_hours,
              Saturday: data.acf.saturday_hours,
              Sunday: data.acf.sunday_hours,
            };

            // Loop through the schedule to construct the HTML block safely
            let hoursHTML =
              '<ul style="list-style:none; padding:0; margin:0; line-height:1.8;">';

            for (const [day, hours] of Object.entries(weeklySchedule)) {
              // Use 'Closed' as a safety fallback if a field is empty or blank
              const displayHours = hours ? hours : "Closed";
              hoursHTML += `<li><strong>${day}</strong> ${displayHours}</li>`;
            }

            hoursHTML += "</ul>";

            // Inject the clean list straight into the page container layout
            document.querySelector(".eda-hours-list").innerHTML = hoursHTML;

            // Step 5. Update website link (URL Tracker): Rewrite the link in the browser address bar
            // (e.g., /clinics/buffalo/) and avoids erasing any active Google Ads campaign parameters
            // (e.g. ?persona=insurance).
            const currentParams = new URLSearchParams(window.location.search);
            const activePersona = currentParams.get("persona");
            const targetQueryParam = activePersona
              ? `?persona=${activePersona}`
              : "";

            const publicURL = `/clinics/${clinicSlug}/${targetQueryParam}`;
            window.history.pushState({ path: publicURL }, "", publicURL);
          } catch (err) {
            // Error handling: network/database issues or no matching clinic found
            console.error(
              "Clinic location switcher encountered a loading error:",
              err,
            );
          } finally {
            // Step 6: smooth reappearance: Runs no matter what (success or failure) to remove
            // the hidden class, triggering the CSS to slide and fade the card back into view
            // showing all the new content instantly.
            responseContainer.classList.remove("eda-is-hidden");
          }
        },
      );
    });
  } else {
    console.error(
      "Critical Error: Dropdown selector '#eda-location-picker' not found on load.",
    );
  }
});
