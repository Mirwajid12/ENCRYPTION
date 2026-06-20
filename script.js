(function () {
  "use strict";

  function sanitize(str) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    return /^[0-9+\-\s]{7,15}$/.test(phone);
  }

  function validateName(name) {
    return /^[A-Za-z\s]{2,50}$/.test(name);
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var inputs = form.querySelectorAll("input, textarea, select");
    var valid = true;

    inputs.forEach(function (input) {
      var val = input.value.trim();
      if (input.required && !val) {
        valid = false;
        return;
      }
      if (input.type === "email" && val && !validateEmail(val)) {
        valid = false;
        return;
      }
      if (input.type === "tel" && val && !validatePhone(val)) {
        valid = false;
        return;
      }
      if (input.type === "text" && input.pattern) {
        var re = new RegExp("^" + input.pattern + "$");
        if (!re.test(val)) {
          valid = false;
          return;
        }
      }
      input.value = sanitize(val);
    });

    if (!valid) {
      alert("Please correct the highlighted fields.");
      return;
    }
    alert("Thank you! Your booking request has been received.");
    form.reset();
  }

  document.querySelectorAll("form").forEach(function (form) {
    form.addEventListener("submit", handleFormSubmit);
  });

  // Gallery images
  var galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid) {
    var images = [
      { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3aTxkXVngWheyHCCgCQIZv-HEW4toje4NTA&s", alt: "Dal Lake" },
      { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeqiNnAYlIfx5_GFWF9CCdzCDtdPupzoK-8w&s", alt: "Gulmarg" },
      { src: "https://www.ekashmirtourism.com/wp-content/uploads/2023/11/aru-valley-adventure.jpg", alt: "Pahalgam" }
    ];
    images.forEach(function (img) {
      var item = document.createElement("div");
      item.className = "gallery-item";
      var imgEl = document.createElement("img");
      imgEl.src = img.src;
      imgEl.alt = sanitize(img.alt);
      imgEl.loading = "lazy";
      imgEl.onerror = function () { this.style.display = "none"; };
      item.appendChild(imgEl);
      galleryGrid.appendChild(item);
    });
  }

  // Google Maps — only load if a valid API key is configured
  window.initMap = function () {
    var mapEl = document.getElementById("map");
    if (!mapEl || typeof google === "undefined") return;
    new google.maps.Map(mapEl, {
      center: { lat: 34.0837, lng: 74.7973 },
      zoom: 10
    });
  };

  function loadGoogleMaps(apiKey) {
    if (!apiKey || apiKey === "YOUR_API_KEY") return;
    var loader = document.getElementById("google-maps-loader");
    if (!loader) return;
    loader.src =
      "https://maps.googleapis.com/maps/api/js?key=" +
      encodeURIComponent(apiKey) +
      "&callback=initMap";
    loader.async = true;
    loader.defer = true;
  }

  // To use Google Maps, call loadGoogleMaps() with a valid key injected
  // by your build/deploy pipeline, e.g.:
  //   loadGoogleMaps(window.__MAPS_API_KEY__);
})();
