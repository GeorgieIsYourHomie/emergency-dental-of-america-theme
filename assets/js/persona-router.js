// ------------------------------------------------------------------------
//  * DYNAMIC PERSONA MARKETING PAGE ROUTER (with Kadence Image Swapping)
// ------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  const personaPicker = document.getElementById("eda-persona-picker");
  const mainHeadline = document.querySelector(".eda-main-headline");
  const mainSubheadline = document.querySelector(".eda-main-subheadline");
  const personaImage = document.querySelector(".eda-persona-image img");

  if (personaPicker && mainHeadline && mainSubheadline) {
    personaPicker.addEventListener("change", function () {
      const selectedPersona = this.value;

      // Defaults
      let targetHeadline = "";
      let targetSubheadline = "";

      // Update these URLs to match the exact paths of the images uploaded to the WordPress Media Library
      let targetImgSrc = "";

      // STEP 1. Match the user selection to tailored marketing copy and imagery
      switch (selectedPersona) {
        case "severe_pain":
          targetHeadline = "In Severe Dental Pain? See a Dentist in Minutes.";
          targetSubheadline =
            "If you're in severe pain, you need relief now. Our emergency dentists are ready to treat you immediately, no appointment needed.";
          targetImgSrc =
            "http://emergencydental.local/wp-content/uploads/2026/05/pexels-photo-4971505-4971505-scaled.jpg";
          break;
        case "insurance_check":
          targetHeadline = "Emergency Care That Accepts Your Insurance.";
          targetSubheadline =
            "Don't let insurance worries stop you from getting urgent dental care. We accept most major insurance plans and offer affordable self-pay options.";
          targetImgSrc =
            "http://emergencydental.local/wp-content/uploads/2026/05/man-smiling-and-holding-protective-eyewear-during-a-dental-treatment-in-a-clinic.-5622233-scaled.jpg";
          break;
        case "broken_tooth":
          targetHeadline =
            "Broken or Chipped Tooth? Immediate Walk-Ins Welcome.";
          targetSubheadline =
            "Don't let a broken tooth cause you pain. Our emergency dentists are here to help you get back to normal quickly.";
          targetImgSrc =
            "http://emergencydental.local/wp-content/uploads/2026/05/portrait-of-a-young-woman-feeling-toothache-showing-discomfort-outdoors-with-a-pained-facial-expression.-3808804-scaled.jpg";
          break;
        case "late_night":
          targetHeadline = "Open Late & Weekends For Urgent Dental Care.";
          targetSubheadline =
            "Get emergency dental care when you need it most. We're open late and on weekends for your convenience.";
          targetImgSrc =
            "http://emergencydental.local/wp-content/uploads/2026/05/patient-undergoing-a-dental-procedure-with-focus-on-examination-tools-and-healthcare-setting.-6528869-scaled.jpg";
          break;
        default:
          break;
      }

      // STEP 2. Smooth visual disappearance: Add the fade-out class to text AND image elements
      mainHeadline.classList.add("eda-fade-out");
      mainSubheadline.classList.add("eda-fade-out");
      if (personaImage) {
        personaImage.classList.add("eda-fade-out");
      }

      // STEP 3. Animation timing manager
      mainHeadline.addEventListener(
        "transitionend",
        function handleHeadlineFade(e) {
          if (e.propertyName !== "opacity") return;
          mainHeadline.removeEventListener("transitionend", handleHeadlineFade);

          // STEP 4. Update page typography content
          mainHeadline.textContent = targetHeadline;
          mainSubheadline.textContent = targetSubheadline;

          // STEP 4b. Update Kadence Image Block sources
          if (personaImage) {
            personaImage.setAttribute("src", targetImgSrc);
            // We strip or overwrite srcset so the browser is forced to load our precise image size
            personaImage.setAttribute("srcset", targetImgSrc);
          }

          // STEP 5. Update website link URL Tracker
          const currentPath = window.location.pathname;
          const targetURL = selectedPersona
            ? `${currentPath}?persona=${selectedPersona}`
            : currentPath;

          window.history.pushState({ path: targetURL }, "", targetURL);

          // STEP 6: Smooth reappearance: Bring text and imagery back into view simultaneously
          mainHeadline.classList.remove("eda-fade-out");
          mainSubheadline.classList.remove("eda-fade-out");
          if (personaImage) {
            personaImage.classList.remove("eda-fade-out");
          }
        },
      );
    });
  }
});
