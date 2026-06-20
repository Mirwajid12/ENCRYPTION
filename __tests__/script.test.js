/**
 * @jest-environment jsdom
 */

const {
    galleryImages,
    createGalleryItem,
    loadGallery,
    validateEmail,
    validatePhone,
    validateFutureDate,
    validateBookingForm,
    collectFormData,
    handleBookingSubmit,
    initBookingForm,
    initSmoothScroll,
    initNavScrollEffect,
    initMap,
    capitalize,
    formatDate,
    truncate,
    initApp
} = require('../script');

// ============================================================
// Gallery Module
// ============================================================

describe('galleryImages', () => {
    it('should be a non-empty array', () => {
        expect(Array.isArray(galleryImages)).toBe(true);
        expect(galleryImages.length).toBeGreaterThan(0);
    });

    it('each image should have src and alt properties', () => {
        galleryImages.forEach((img) => {
            expect(typeof img.src).toBe('string');
            expect(img.src.length).toBeGreaterThan(0);
            expect(typeof img.alt).toBe('string');
            expect(img.alt.length).toBeGreaterThan(0);
        });
    });
});

describe('createGalleryItem', () => {
    it('should return a div with class gallery-item', () => {
        const el = createGalleryItem({ src: 'http://example.com/img.jpg', alt: 'Test' });
        expect(el.tagName).toBe('DIV');
        expect(el.className).toBe('gallery-item');
    });

    it('should contain an img with correct src and alt', () => {
        const el = createGalleryItem({ src: 'http://example.com/img.jpg', alt: 'Lake' });
        const img = el.querySelector('img');
        expect(img).not.toBeNull();
        expect(img.src).toBe('http://example.com/img.jpg');
        expect(img.alt).toBe('Lake');
    });

    it('should set loading=lazy on the img', () => {
        const el = createGalleryItem({ src: 'http://example.com/img.jpg', alt: 'Lazy' });
        const img = el.querySelector('img');
        expect(img.loading).toBe('lazy');
    });
});

describe('loadGallery', () => {
    beforeEach(() => {
        document.body.innerHTML = '<div id="galleryGrid"></div>';
    });

    it('should populate the gallery grid with the correct number of items', () => {
        loadGallery();
        const grid = document.getElementById('galleryGrid');
        expect(grid.children.length).toBe(galleryImages.length);
    });

    it('each child should be a gallery-item div', () => {
        loadGallery();
        const grid = document.getElementById('galleryGrid');
        Array.from(grid.children).forEach((child) => {
            expect(child.className).toBe('gallery-item');
            expect(child.querySelector('img')).not.toBeNull();
        });
    });

    it('should do nothing when galleryGrid is missing', () => {
        document.body.innerHTML = '';
        expect(() => loadGallery()).not.toThrow();
    });
});

// ============================================================
// Form Validation Module
// ============================================================

describe('validateEmail', () => {
    it('should accept valid emails', () => {
        expect(validateEmail('user@example.com')).toBe(true);
        expect(validateEmail('first.last@domain.org')).toBe(true);
        expect(validateEmail('a+b@sub.domain.co')).toBe(true);
    });

    it('should reject invalid emails', () => {
        expect(validateEmail('')).toBe(false);
        expect(validateEmail('plaintext')).toBe(false);
        expect(validateEmail('@missing.local')).toBe(false);
        expect(validateEmail('user@')).toBe(false);
        expect(validateEmail('user@ domain.com')).toBe(false);
    });

    it('should reject non-string inputs', () => {
        expect(validateEmail(null)).toBe(false);
        expect(validateEmail(undefined)).toBe(false);
        expect(validateEmail(123)).toBe(false);
    });

    it('should trim whitespace', () => {
        expect(validateEmail('  user@example.com  ')).toBe(true);
    });
});

describe('validatePhone', () => {
    it('should accept valid phone numbers', () => {
        expect(validatePhone('1234567')).toBe(true);
        expect(validatePhone('+911234567890')).toBe(true);
        expect(validatePhone('123456789012345')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
        expect(validatePhone('')).toBe(false);
        expect(validatePhone('12345')).toBe(false);   // too short
        expect(validatePhone('abcdefgh')).toBe(false);
        expect(validatePhone('1234-5678')).toBe(false);
    });

    it('should reject non-string inputs', () => {
        expect(validatePhone(null)).toBe(false);
        expect(validatePhone(undefined)).toBe(false);
        expect(validatePhone(12345678)).toBe(false);
    });

    it('should trim whitespace', () => {
        expect(validatePhone('  +1234567890  ')).toBe(true);
    });
});

describe('validateFutureDate', () => {
    it('should accept today', () => {
        const today = new Date().toISOString().split('T')[0];
        expect(validateFutureDate(today)).toBe(true);
    });

    it('should accept a future date', () => {
        expect(validateFutureDate('2099-12-31')).toBe(true);
    });

    it('should reject a past date', () => {
        expect(validateFutureDate('2000-01-01')).toBe(false);
    });

    it('should reject empty or invalid strings', () => {
        expect(validateFutureDate('')).toBe(false);
        expect(validateFutureDate(null)).toBe(false);
        expect(validateFutureDate('not-a-date')).toBe(false);
    });
});

describe('validateBookingForm', () => {
    const validData = {
        name: 'Alice',
        email: 'alice@example.com',
        package: 'Dal Lake Tour',
        date: '2099-06-15'
    };

    it('should return valid for correct data', () => {
        const result = validateBookingForm(validData);
        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);
    });

    it('should flag missing name', () => {
        const result = validateBookingForm({ ...validData, name: '' });
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Name is required');
    });

    it('should flag invalid email', () => {
        const result = validateBookingForm({ ...validData, email: 'bad' });
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Valid email is required');
    });

    it('should flag missing package', () => {
        const result = validateBookingForm({ ...validData, package: '' });
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Please select a package');
    });

    it('should flag past date', () => {
        const result = validateBookingForm({ ...validData, date: '2000-01-01' });
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Please select a valid future date');
    });

    it('should accumulate multiple errors', () => {
        const result = validateBookingForm({ name: '', email: '', package: '', date: '' });
        expect(result.valid).toBe(false);
        expect(result.errors.length).toBe(4);
    });
});

// ============================================================
// Booking Form Handler
// ============================================================

describe('collectFormData', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <form id="testForm">
                <input name="name" value="Bob" />
                <input name="email" value="bob@mail.com" />
                <select name="package"><option value="Gulmarg Adventure" selected>Gulmarg Adventure</option></select>
                <input name="date" value="2099-07-01" />
                <textarea name="requirements">Vegetarian meals</textarea>
            </form>
        `;
    });

    it('should collect all form fields', () => {
        const form = document.getElementById('testForm');
        const data = collectFormData(form);
        expect(data.name).toBe('Bob');
        expect(data.email).toBe('bob@mail.com');
        expect(data.package).toBe('Gulmarg Adventure');
        expect(data.date).toBe('2099-07-01');
        expect(data.requirements).toBe('Vegetarian meals');
    });
});

describe('handleBookingSubmit', () => {
    let form;
    let alertSpy;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="bookingForm">
                <input name="name" value="Alice" />
                <input name="email" value="alice@x.com" />
                <select name="package"><option value="Dal Lake Tour" selected>Dal Lake Tour</option></select>
                <input name="date" value="2099-06-15" />
                <textarea name="requirements"></textarea>
            </form>
        `;
        form = document.getElementById('bookingForm');
        alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    });

    afterEach(() => {
        alertSpy.mockRestore();
    });

    it('should prevent default and alert success for valid data', () => {
        const event = { preventDefault: jest.fn(), target: form };
        handleBookingSubmit(event);
        expect(event.preventDefault).toHaveBeenCalled();
        expect(alertSpy).toHaveBeenCalledWith(expect.stringContaining('Booking submitted successfully'));
    });

    it('should alert errors for invalid data', () => {
        form.elements.name.value = '';
        const event = { preventDefault: jest.fn(), target: form };
        handleBookingSubmit(event);
        expect(alertSpy).toHaveBeenCalledWith(expect.stringContaining('Name is required'));
    });
});

describe('initBookingForm', () => {
    it('should attach submit handler to the form', () => {
        document.body.innerHTML = '<form id="bookingForm"></form>';
        const form = document.getElementById('bookingForm');
        const spy = jest.spyOn(form, 'addEventListener');
        initBookingForm();
        expect(spy).toHaveBeenCalledWith('submit', handleBookingSubmit);
    });

    it('should do nothing when form is absent', () => {
        document.body.innerHTML = '';
        expect(() => initBookingForm()).not.toThrow();
    });
});

// ============================================================
// Smooth Scroll Module
// ============================================================

describe('initSmoothScroll', () => {
    it('should attach click listeners to anchor links', () => {
        document.body.innerHTML = `
            <a href="#destinations">Go</a>
            <section id="destinations"></section>
        `;
        initSmoothScroll();

        const link = document.querySelector('a[href="#destinations"]');
        const section = document.getElementById('destinations');
        section.scrollIntoView = jest.fn();

        const event = new Event('click', { bubbles: true, cancelable: true });
        link.dispatchEvent(event);

        expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    });

    it('should not prevent default for plain # links', () => {
        document.body.innerHTML = '<a href="#">Top</a>';
        initSmoothScroll();

        const link = document.querySelector('a[href="#"]');
        const event = new Event('click', { bubbles: true, cancelable: true });
        const spy = jest.spyOn(event, 'preventDefault');
        link.dispatchEvent(event);
        expect(spy).not.toHaveBeenCalled();
    });
});

// ============================================================
// Navigation Scroll Effect
// ============================================================

describe('initNavScrollEffect', () => {
    it('should add "scrolled" class when scrollY > 50', () => {
        document.body.innerHTML = '<header></header>';
        initNavScrollEffect();

        Object.defineProperty(window, 'scrollY', { value: 100, writable: true });
        window.dispatchEvent(new Event('scroll'));

        const header = document.querySelector('header');
        expect(header.classList.contains('scrolled')).toBe(true);
    });

    it('should remove "scrolled" class when scrollY <= 50', () => {
        document.body.innerHTML = '<header class="scrolled"></header>';
        initNavScrollEffect();

        Object.defineProperty(window, 'scrollY', { value: 0, writable: true });
        window.dispatchEvent(new Event('scroll'));

        const header = document.querySelector('header');
        expect(header.classList.contains('scrolled')).toBe(false);
    });

    it('should do nothing when header is absent', () => {
        document.body.innerHTML = '';
        expect(() => initNavScrollEffect()).not.toThrow();
    });
});

// ============================================================
// Map Module
// ============================================================

describe('initMap', () => {
    it('should show fallback text when google.maps is unavailable', () => {
        document.body.innerHTML = '<div id="map"></div>';
        initMap();
        const mapDiv = document.getElementById('map');
        expect(mapDiv.innerHTML).toContain('Map could not be loaded');
    });

    it('should do nothing when #map is missing', () => {
        document.body.innerHTML = '';
        expect(() => initMap()).not.toThrow();
    });

    it('should initialize a Google Map when the API is available', () => {
        document.body.innerHTML = '<div id="map"></div>';
        const markerMock = jest.fn();
        const mapMock = jest.fn();
        global.google = {
            maps: {
                Map: mapMock,
                Marker: markerMock
            }
        };

        initMap();

        expect(mapMock).toHaveBeenCalledWith(
            document.getElementById('map'),
            expect.objectContaining({ zoom: 10, center: { lat: 34.0837, lng: 74.7973 } })
        );
        expect(markerMock).toHaveBeenCalled();

        delete global.google;
    });
});

// ============================================================
// Utility Functions
// ============================================================

describe('capitalize', () => {
    it('should capitalize first letter', () => {
        expect(capitalize('hello')).toBe('Hello');
    });

    it('should handle single character', () => {
        expect(capitalize('a')).toBe('A');
    });

    it('should return empty string for empty input', () => {
        expect(capitalize('')).toBe('');
    });

    it('should return empty string for non-string input', () => {
        expect(capitalize(null)).toBe('');
        expect(capitalize(undefined)).toBe('');
        expect(capitalize(42)).toBe('');
    });

    it('should leave already-capitalized strings unchanged', () => {
        expect(capitalize('Hello')).toBe('Hello');
    });
});

describe('formatDate', () => {
    it('should format a valid date string', () => {
        expect(formatDate('2025-01-15')).toBe('January 15, 2025');
    });

    it('should handle December 31', () => {
        expect(formatDate('2024-12-31')).toBe('December 31, 2024');
    });

    it('should return empty string for empty input', () => {
        expect(formatDate('')).toBe('');
        expect(formatDate(null)).toBe('');
        expect(formatDate(undefined)).toBe('');
    });

    it('should return empty string for invalid date', () => {
        expect(formatDate('not-a-date')).toBe('');
    });
});

describe('truncate', () => {
    it('should not truncate short strings', () => {
        expect(truncate('hello', 10)).toBe('hello');
    });

    it('should truncate long strings with ellipsis', () => {
        expect(truncate('hello world', 5)).toBe('hello…');
    });

    it('should handle exact boundary', () => {
        expect(truncate('hello', 5)).toBe('hello');
    });

    it('should return empty string for non-string input', () => {
        expect(truncate(null, 5)).toBe('');
        expect(truncate(123, 5)).toBe('');
    });
});

// ============================================================
// initApp (bootstrap)
// ============================================================

describe('initApp', () => {
    it('should call loadGallery and initBookingForm without error', () => {
        document.body.innerHTML = `
            <div id="galleryGrid"></div>
            <form id="bookingForm"></form>
            <header></header>
        `;
        expect(() => initApp()).not.toThrow();
        expect(document.getElementById('galleryGrid').children.length).toBe(galleryImages.length);
    });
});
