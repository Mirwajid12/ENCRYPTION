"use strict";

/**
 * Gallery image loading with error handling.
 * Surfaces load failures to the user instead of silently swallowing them.
 */
function loadGalleryImages() {
  const galleryGrid = document.getElementById("galleryGrid");
  if (!galleryGrid) {
    console.error("Gallery grid element not found in DOM");
    return;
  }

  const galleryImages = [
    {
      src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3aTxkXVngWheyHCCgCQIZv-HEW4toje4NTA&s",
      alt: "Dal Lake View",
    },
    {
      src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeqiNnAYlIfx5_GFWF9CCdzCDtdPupzoK-8w&s",
      alt: "Gulmarg Scenery",
    },
    {
      src: "https://www.ekashmirtourism.com/wp-content/uploads/2023/11/aru-valley-adventure.jpg",
      alt: "Pahalgam Valley",
    },
  ];

  galleryGrid.innerHTML = "";
  var loadErrors = [];

  galleryImages.forEach(function (imageData, index) {
    var item = document.createElement("div");
    item.className = "gallery-item";

    var img = document.createElement("img");
    img.alt = imageData.alt;
    img.loading = "lazy";

    img.addEventListener("load", function () {
      item.classList.add("gallery-item--loaded");
    });

    img.addEventListener("error", function () {
      loadErrors.push(imageData.alt);
      item.classList.add("gallery-item--error");
      item.innerHTML =
        '<div class="gallery-error">' +
        "<p>Failed to load image</p>" +
        "<p>" + imageData.alt + "</p>" +
        "</div>";
      console.error("Failed to load gallery image: " + imageData.alt + " (" + imageData.src + ")");
    });

    img.src = imageData.src;
    item.appendChild(img);
    galleryGrid.appendChild(item);
  });
}

/**
 * Form validation with explicit error messages.
 * Returns an object { valid: boolean, errors: string[] }.
 */
function validateBookingForm(form) {
  var errors = [];

  var name = form.querySelector('[name="name"]');
  if (name && !name.value.trim()) {
    errors.push("Name is required");
  }

  var email = form.querySelector('[name="email"]');
  if (email) {
    if (!email.value.trim()) {
      errors.push("Email is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      errors.push("Please enter a valid email address");
    }
  }

  var packageSelect = form.querySelector('[name="package"]');
  if (packageSelect && !packageSelect.value) {
    errors.push("Please select a travel package");
  }

  var dateInput = form.querySelector('[name="date"]') || form.querySelector('[type="date"]');
  if (dateInput) {
    if (!dateInput.value) {
      errors.push("Please select a travel date");
    } else {
      var selectedDate = new Date(dateInput.value);
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        errors.push("Travel date must be in the future");
      }
    }
  }

  return { valid: errors.length === 0, errors: errors };
}

/**
 * Display validation errors in the form's error container.
 */
function displayFormErrors(form, errors) {
  var errorContainer = form.querySelector(".form-errors");
  if (!errorContainer) {
    errorContainer = document.createElement("div");
    errorContainer.className = "form-errors";
    errorContainer.setAttribute("role", "alert");
    errorContainer.setAttribute("aria-live", "polite");
    form.insertBefore(errorContainer, form.firstChild);
  }

  if (errors.length === 0) {
    errorContainer.innerHTML = "";
    errorContainer.style.display = "none";
    return;
  }

  errorContainer.style.display = "block";
  errorContainer.innerHTML =
    "<ul>" +
    errors.map(function (err) { return "<li>" + err + "</li>"; }).join("") +
    "</ul>";
}

/**
 * Display a success message after form submission.
 */
function displayFormSuccess(form, message) {
  var successContainer = form.querySelector(".form-success");
  if (!successContainer) {
    successContainer = document.createElement("div");
    successContainer.className = "form-success";
    successContainer.setAttribute("role", "status");
    form.insertBefore(successContainer, form.firstChild);
  }

  successContainer.style.display = "block";
  successContainer.textContent = message;

  setTimeout(function () {
    successContainer.style.display = "none";
  }, 5000);
}

/**
 * Handle booking form submission with proper error propagation.
 */
function handleBookingSubmit(event) {
  event.preventDefault();
  var form = event.target;

  // Clear previous messages
  displayFormErrors(form, []);

  var validation = validateBookingForm(form);
  if (!validation.valid) {
    displayFormErrors(form, validation.errors);
    return;
  }

  var submitBtn = form.querySelector('[type="submit"]');
  var originalText = submitBtn ? submitBtn.textContent : "";

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
  }

  // Simulate async submission - in production this would be a fetch() call
  // with proper error handling for network failures
  try {
    var formData = new FormData(form);
    var data = {};
    formData.forEach(function (value, key) {
      data[key] = value;
    });

    // Simulated API call - replace with actual endpoint
    simulateBookingSubmission(data)
      .then(function () {
        displayFormSuccess(form, "Booking submitted successfully! We will contact you shortly.");
        form.reset();
      })
      .catch(function (error) {
        displayFormErrors(form, ["Booking submission failed: " + error.message + ". Please try again."]);
        console.error("Booking submission error:", error);
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      });
  } catch (error) {
    displayFormErrors(form, ["An unexpected error occurred. Please try again later."]);
    console.error("Unexpected form handling error:", error);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }
}

/**
 * Simulated API call that returns a Promise.
 * Replace with actual fetch() to a real endpoint.
 */
function simulateBookingSubmission(data) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      if (!data.name && !data.email) {
        reject(new Error("Missing required booking information"));
        return;
      }
      resolve({ success: true, bookingId: "BK-" + Date.now() });
    }, 1000);
  });
}

/**
 * Google Maps initialization with error handling.
 * The global initMap callback is required by the Google Maps API script loader.
 */
function initMap() {
  var mapElement = document.getElementById("map");
  if (!mapElement) {
    console.error("Map container element not found");
    return;
  }

  if (typeof google === "undefined" || typeof google.maps === "undefined") {
    mapElement.innerHTML =
      '<div class="map-error">' +
      "<p>Map could not be loaded. Please check your internet connection.</p>" +
      "</div>";
    console.error("Google Maps API failed to load");
    return;
  }

  try {
    var kashmirCoords = { lat: 34.0837, lng: 74.7973 };
    var map = new google.maps.Map(mapElement, {
      zoom: 10,
      center: kashmirCoords,
    });

    new google.maps.Marker({
      position: kashmirCoords,
      map: map,
      title: "Kashmir",
    });
  } catch (error) {
    mapElement.innerHTML =
      '<div class="map-error">' +
      "<p>Failed to initialize map: " + error.message + "</p>" +
      "</div>";
    console.error("Map initialization error:", error);
  }
}

/**
 * Handle Google Maps script load failure.
 * Called when the Maps API script itself fails to load (network error, invalid key, etc).
 */
function handleMapLoadError() {
  var mapElement = document.getElementById("map");
  if (mapElement) {
    mapElement.innerHTML =
      '<div class="map-error">' +
      "<p>Unable to load Google Maps. The API key may be missing or invalid.</p>" +
      "</div>";
  }
  console.error("Google Maps script failed to load - check API key configuration");
}

/**
 * Initialize all page functionality with top-level error boundary.
 */
function initApp() {
  try {
    loadGalleryImages();
  } catch (error) {
    console.error("Gallery initialization failed:", error);
  }

  // Attach form handlers - handle both booking forms
  var bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", handleBookingSubmit);
  }

  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", handleBookingSubmit);
  }

  // Global unhandled promise rejection handler
  window.addEventListener("unhandledrejection", function (event) {
    console.error("Unhandled promise rejection:", event.reason);
    event.preventDefault();
  });

  // Global error handler for uncaught exceptions
  window.addEventListener("error", function (event) {
    console.error("Uncaught error:", event.message, "at", event.filename + ":" + event.lineno);
  });
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
