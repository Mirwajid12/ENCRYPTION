/* ===========================
   Shared data  —  single source of truth
   Previously duplicated across HTML sections (nav, footer,
   booking form, destination cards).
   =========================== */

var NAV_LINKS = [
    { href: '#home',         label: 'Home' },
    { href: '#destinations', label: 'Destinations' },
    { href: '#gallery',      label: 'Gallery' },
    { href: '#booking',      label: 'Book a Trip' },
    { href: '#contact',      label: 'Contact' }
];

var PACKAGES = [
    { value: 'dal-lake',         label: 'Dal Lake Tour' },
    { value: 'gulmarg-adventure', label: 'Gulmarg Adventure' },
    { value: 'pahalgam-explorer', label: 'Pahalgam Explorer' },
    { value: 'sonamarg-adventure', label: 'Sonamarg Adventure' },
    { value: 'complete-kashmir',  label: 'Complete Kashmir' }
];

var DESTINATIONS = [
    {
        img:  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3aTxkXVngWheyHCCgCQIZv-HEW4toje4NTA&s',
        alt:  'Dal Lake',
        name: 'Dal Lake',
        desc: 'Experience the serenity of Dal Lake with its famous houseboats and floating gardens.'
    },
    {
        img:  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeqiNnAYlIfx5_GFWF9CCdzCDtdPupzoK-8w&s',
        alt:  'Gulmarg',
        name: 'Gulmarg',
        desc: 'Visit Asia\'s finest ski resort and enjoy the panoramic views of snow-capped peaks.'
    },
    {
        img:  'https://www.ekashmirtourism.com/wp-content/uploads/2023/11/aru-valley-adventure.jpg',
        alt:  'Pahalgam',
        name: 'Pahalgam',
        desc: 'Explore the valley of shepherds and stunning mountain landscapes.'
    }
];

/* ===========================
   DOM helpers
   =========================== */

/** Build a list of <li><a> elements from NAV_LINKS and inject into a <ul>. */
function renderNavLinks(containerId, extraLinks) {
    var ul = document.getElementById(containerId);
    if (!ul) return;

    var links = NAV_LINKS.concat(extraLinks || []);
    ul.innerHTML = links.map(function (link) {
        return '<li><a href="' + link.href + '">' + link.label + '</a></li>';
    }).join('');
}

/** Populate a <select> with <option> elements from PACKAGES. */
function renderPackageOptions(selectEl) {
    if (!selectEl) return;

    PACKAGES.forEach(function (pkg) {
        var opt = document.createElement('option');
        opt.value = pkg.value;
        opt.textContent = pkg.label;
        selectEl.appendChild(opt);
    });
}

/** Build destination cards from DESTINATIONS data. */
function renderDestinations(containerId) {
    var grid = document.getElementById(containerId);
    if (!grid) return;

    grid.innerHTML = DESTINATIONS.map(function (d) {
        return (
            '<div class="card">' +
                '<img src="' + d.img + '" alt="' + d.alt + '">' +
                '<h3>' + d.name + '</h3>' +
                '<p>' + d.desc + '</p>' +
            '</div>'
        );
    }).join('');
}

/* ===========================
   Form handling  —  single handler for the unified booking form
   =========================== */

function handleBookingSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var data = {
        name:         form.name.value,
        email:        form.email.value,
        phone:        form.phone ? form.phone.value : '',
        package:      form.package.value,
        tripDate:     form.tripDate.value,
        requirements: form.requirements.value
    };
    alert('Thank you, ' + data.name + '! Your booking for "' + data.package + '" has been received.');
    form.reset();
}

/* ===========================
   Map initialisation (Google Maps callback)
   =========================== */

function initMap() {
    var kashmir = { lat: 34.0837, lng: 74.7973 };
    var map = new google.maps.Map(document.getElementById('map'), {
        zoom: 10,
        center: kashmir
    });
    new google.maps.Marker({ position: kashmir, map: map });
}

/* ===========================
   Bootstrap everything on DOM ready
   =========================== */

document.addEventListener('DOMContentLoaded', function () {
    renderNavLinks('navLinks');
    renderNavLinks('footerLinks', [{ href: 'admin.html', label: 'Admin Panel' }]);
    renderDestinations('destinationGrid');

    var packageSelect = document.querySelector('#bookingForm select[name="package"]');
    renderPackageOptions(packageSelect);

    var bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }
});
