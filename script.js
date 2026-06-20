// ============================================================
// script.js — Visit Kashmir Again
// ============================================================

// ---------- Gallery Module ----------

const galleryImages = [
    {
        src: 'https://images.unsplash.com/photo-1566837497312-7be4a47b156f?w=400',
        alt: 'Kashmir Valley'
    },
    {
        src: 'https://images.unsplash.com/photo-1597074866923-dc0589150458?w=400',
        alt: 'Dal Lake Shikara'
    },
    {
        src: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=400',
        alt: 'Snow Mountains'
    },
    {
        src: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400',
        alt: 'Mughal Gardens'
    },
    {
        src: 'https://images.unsplash.com/photo-1623684225014-22e0f6a7ddc0?w=400',
        alt: 'Gulmarg Gondola'
    },
    {
        src: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=400',
        alt: 'Pahalgam River'
    }
];

/**
 * Create a gallery item DOM element from an image object.
 * @param {{ src: string, alt: string }} image
 * @returns {HTMLDivElement}
 */
function createGalleryItem(image) {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    const img = document.createElement('img');
    img.src = image.src;
    img.alt = image.alt;
    img.loading = 'lazy';
    div.appendChild(img);
    return div;
}

/**
 * Populate the gallery grid with images.
 */
function loadGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;
    galleryImages.forEach(function (image) {
        grid.appendChild(createGalleryItem(image));
    });
}

// ---------- Form Validation Module ----------

/**
 * Validate an email address format.
 * @param {string} email
 * @returns {boolean}
 */
function validateEmail(email) {
    if (typeof email !== 'string') return false;
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.trim());
}

/**
 * Validate a phone number (digits, optional leading +, 7-15 digits).
 * @param {string} phone
 * @returns {boolean}
 */
function validatePhone(phone) {
    if (typeof phone !== 'string') return false;
    var re = /^\+?\d{7,15}$/;
    return re.test(phone.trim());
}

/**
 * Validate that a date string is not in the past.
 * @param {string} dateStr  — an ISO date string (YYYY-MM-DD)
 * @returns {boolean}
 */
function validateFutureDate(dateStr) {
    if (!dateStr) return false;
    var selected = new Date(dateStr);
    if (isNaN(selected.getTime())) return false;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
}

/**
 * Validate booking form data.
 * @param {{ name: string, email: string, package: string, date: string }} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateBookingForm(data) {
    var errors = [];
    if (!data.name || data.name.trim().length === 0) {
        errors.push('Name is required');
    }
    if (!validateEmail(data.email)) {
        errors.push('Valid email is required');
    }
    if (!data.package) {
        errors.push('Please select a package');
    }
    if (!validateFutureDate(data.date)) {
        errors.push('Please select a valid future date');
    }
    return { valid: errors.length === 0, errors: errors };
}

// ---------- Booking Form Handler ----------

/**
 * Collect form data from the booking form.
 * @param {HTMLFormElement} form
 * @returns {{ name: string, email: string, package: string, date: string, requirements: string }}
 */
function collectFormData(form) {
    return {
        name: (form.elements.name && form.elements.name.value) || '',
        email: (form.elements.email && form.elements.email.value) || '',
        package: (form.elements.package && form.elements.package.value) || '',
        date: (form.elements.date && form.elements.date.value) || '',
        requirements: (form.elements.requirements && form.elements.requirements.value) || ''
    };
}

/**
 * Handle booking form submission.
 * @param {Event} event
 */
function handleBookingSubmit(event) {
    event.preventDefault();
    var form = event.target;
    var data = collectFormData(form);
    var result = validateBookingForm(data);

    if (!result.valid) {
        alert('Please fix the following errors:\n' + result.errors.join('\n'));
        return;
    }

    alert('Booking submitted successfully!\nPackage: ' + data.package + '\nDate: ' + data.date);
    form.reset();
}

/**
 * Attach the booking form handler.
 */
function initBookingForm() {
    var form = document.getElementById('bookingForm');
    if (form) {
        form.addEventListener('submit', handleBookingSubmit);
    }
}

// ---------- Smooth Scroll Module ----------

/**
 * Set up smooth scrolling for all anchor links that start with #.
 */
function initSmoothScroll() {
    var links = document.querySelectorAll('a[href^="#"]');
    links.forEach(function (link) {
        link.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (!href || href === '#') return;
            var target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// ---------- Navigation Scroll Effect ----------

/**
 * Toggle a CSS class on the header when the page is scrolled.
 */
function initNavScrollEffect() {
    var header = document.querySelector('header');
    if (!header) return;
    window.addEventListener('scroll', function () {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// ---------- Map Stub ----------

/**
 * Initialize a placeholder map (Google Maps callback).
 */
function initMap() {
    var mapDiv = document.getElementById('map');
    if (!mapDiv) return;
    if (typeof google !== 'undefined' && google.maps) {
        var kashmir = { lat: 34.0837, lng: 74.7973 };
        var map = new google.maps.Map(mapDiv, {
            zoom: 10,
            center: kashmir
        });
        new google.maps.Marker({ position: kashmir, map: map });
    } else {
        mapDiv.innerHTML = '<p style="padding:2rem;text-align:center;">Map could not be loaded.</p>';
    }
}

// ---------- Utility ----------

/**
 * Capitalize the first letter of a string.
 * @param {string} str
 * @returns {string}
 */
function capitalize(str) {
    if (typeof str !== 'string' || str.length === 0) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a date string (YYYY-MM-DD) to a human-readable format (Month Day, Year).
 * @param {string} dateStr
 * @returns {string}
 */
function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    var months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
}

/**
 * Truncate a string to a maximum length, adding an ellipsis if needed.
 * @param {string} str
 * @param {number} max
 * @returns {string}
 */
function truncate(str, max) {
    if (typeof str !== 'string') return '';
    if (str.length <= max) return str;
    return str.slice(0, max) + '…';
}

// ---------- Bootstrap ----------

/**
 * Initialize all modules on DOMContentLoaded.
 */
function initApp() {
    loadGallery();
    initBookingForm();
    initSmoothScroll();
    initNavScrollEffect();
}

document.addEventListener('DOMContentLoaded', initApp);

// ---------- Exports for testing ----------
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        galleryImages: galleryImages,
        createGalleryItem: createGalleryItem,
        loadGallery: loadGallery,
        validateEmail: validateEmail,
        validatePhone: validatePhone,
        validateFutureDate: validateFutureDate,
        validateBookingForm: validateBookingForm,
        collectFormData: collectFormData,
        handleBookingSubmit: handleBookingSubmit,
        initBookingForm: initBookingForm,
        initSmoothScroll: initSmoothScroll,
        initNavScrollEffect: initNavScrollEffect,
        initMap: initMap,
        capitalize: capitalize,
        formatDate: formatDate,
        truncate: truncate,
        initApp: initApp
    };
}
