var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
// Imports for text
import { preamble, general, secondSkin, nonSecondSkin } from "./content/aftercare.js";
const app = document.getElementById("app"); // Start app
if (!app)
    throw new Error("App container not found");
// Admin check
let isAdmin = sessionStorage.getItem("isAdmin") === "true";
function setAdmin(value) {
    isAdmin = value;
    if (value) {
        sessionStorage.setItem("isAdmin", "true");
    }
    else {
        sessionStorage.removeItem("isAdmin");
    }
}
const container = document.createElement("div");
container.className = "container";
// Main Container
const mainContainer = document.createElement("div");
mainContainer.className = "main-container";
// Top Container
const topContainer = document.createElement("div");
topContainer.className = "top-container";
// Title Container
const titleContainer = document.createElement("div");
titleContainer.className = "title-container";
// Title and tagline
const mainTitle = document.createElement("h2");
mainTitle.className = "main-title";
mainTitle.innerText = "Tandz-Tat";
const tagline = document.createElement("p");
tagline.className = "tagline";
tagline.innerText = "fineline tattoo artist";
// Navbar Container
const navbarContainer = document.createElement("div");
navbarContainer.className = "navbar-container";
// Navbar
const navbar = document.createElement("nav");
navbar.className = "navbar";
// Navbar Lists
function createNavItem(text, href) {
    const li = document.createElement("li");
    li.className = "navbar-list";
    const link = document.createElement("a");
    link.href = href;
    link.innerText = text;
    // Making navbar links work
    link.addEventListener("click", (e) => {
        e.preventDefault();
        window.history.pushState({}, "", href);
        renderPage();
    });
    li.appendChild(link);
    return li;
}
// Swipe Function
function initSwipe() {
    const pages = ["#/", "#/booking", "#/gallery", "#/aftercare"];
    let touchStartX = 0;
    let touchStartY = 0;
    document.addEventListener("touchstart", (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener("touchend", (e) => {
        // Dont swipe if modal is open
        if (modalOverlay.classList.contains("active"))
            return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        const deltaY = e.changedTouches[0].clientY - touchStartY;
        // Ignore if vertical more than horizontal scrolling
        if (Math.abs(deltaY) > Math.abs(deltaX))
            return;
        // Ignore short swipes
        if (Math.abs(deltaX) < 60)
            return;
        const currentHash = window.location.hash || "#/";
        const currentIndex = pages.indexOf(currentHash);
        if (currentIndex === -1)
            return;
        let nextIndex;
        if (deltaX < 0) {
            // Swiping left -> page to the right
            nextIndex = Math.min(currentIndex + 1, pages.length - 1);
        }
        else {
            // Swiping right -> page to the left
            nextIndex = Math.max(currentIndex - 1, 0);
        }
        if (nextIndex !== currentIndex) {
            window.history.pushState({}, "", pages[nextIndex]);
            renderPage();
        }
    }, { passive: true });
}
// Create Nav items
const homeItem = createNavItem("Home", "#/");
const bookingItem = createNavItem("Booking", "#/booking");
const galleryItem = createNavItem("Gallery", "#/gallery");
const aftercareItem = createNavItem("Aftercare", "#/aftercare");
// Content Container - container for all different pages
const contentContainer = document.createElement("div");
contentContainer.className = "content-container";
// Creating text boxes
function createTextBox(body) {
    const box = document.createElement("div");
    box.className = "text-box";
    const boxText = document.createElement("div");
    boxText.className = "text-box-text";
    boxText.innerHTML = body;
    box.appendChild(boxText);
    return box;
}
// Creating carousels for home page
function createCarousel(jsonPath) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const galleryWrapper = document.createElement("div");
        galleryWrapper.className = "carousel-wrapper";
        let images = [];
        try {
            const res = yield fetch(jsonPath);
            const data = yield res.json();
            images = data.images;
        }
        catch (_b) {
            console.error(`Could not load ${jsonPath}`);
        }
        // Nothing to show, so skip building the carousel
        if (images.length === 0)
            return galleryWrapper;
        // main image
        const mainImage = document.createElement("img");
        mainImage.className = "carousel-main";
        mainImage.src = images[0]; // sets first in array to main image
        // Thumbnail container
        const thumbnailContainer = document.createElement("div");
        thumbnailContainer.className = "carousel-thumbnails";
        // Indexing and showing main image
        let currentIndex = 0;
        let autoScroll;
        function showImage(index) {
            var _a;
            // Removing 'selected' from all thumbnails
            const thumbnails = thumbnailContainer.querySelectorAll(".carousel-thumb");
            thumbnails.forEach((thumb) => thumb.classList.remove("selected"));
            // Adding 'selected' class to current thumbnail
            (_a = thumbnails[index]) === null || _a === void 0 ? void 0 : _a.classList.add("selected");
            mainImage.style.opacity = "0"; // Fade Out
            setTimeout(() => {
                mainImage.src = images[index];
                mainImage.style.opacity = "1"; // Fade In
                currentIndex = index;
            }, 250); // Transition Duration
        }
        // Starting autoscroll for every 7 seconds
        function startAutoScroll() {
            clearInterval(autoScroll); // never stack intervals
            autoScroll = setInterval(() => {
                // Stop if the page has been navigated away from
                if (!galleryWrapper.isConnected) {
                    clearInterval(autoScroll);
                    return;
                }
                const nextIndex = (currentIndex + 1) % images.length;
                showImage(nextIndex);
            }, 7000);
        }
        // Resetting auto scroll whenever clicking on thumbnail
        function resetAutoScroll() {
            clearInterval(autoScroll);
            startAutoScroll();
        }
        // Creating thumbnails
        images.forEach((src, index) => {
            const thumb = document.createElement("img");
            thumb.src = src;
            thumb.className = "carousel-thumb";
            thumb.addEventListener("click", () => {
                showImage(index);
                resetAutoScroll();
            });
            thumbnailContainer.appendChild(thumb);
        });
        // Initial thumbnail border
        (_a = thumbnailContainer.querySelector(".carousel-thumb")) === null || _a === void 0 ? void 0 : _a.classList.add("selected");
        const stage = document.createElement("div");
        stage.className = "carousel-stage";
        stage.appendChild(mainImage);
        galleryWrapper.appendChild(stage);
        galleryWrapper.appendChild(thumbnailContainer);
        // Pausing and resuming on mouse hover and exit
        mainImage.addEventListener("mouseenter", () => {
            clearInterval(autoScroll);
        });
        mainImage.addEventListener("mouseleave", () => {
            startAutoScroll();
        });
        // Starting Initial Auto-scroll
        startAutoScroll();
        return galleryWrapper;
    });
}
// Page Functions
// Home (default)
function homePage() {
    return __awaiter(this, void 0, void 0, function* () {
        // Featured Title
        const homeTitle = document.createElement("h2");
        homeTitle.className = "about-title";
        homeTitle.innerText = "Featured Work";
        const featuredCarousel = yield createCarousel("./data/featured.json");
        // Healed Work
        const healedTitle = document.createElement("h2");
        healedTitle.className = "about-title";
        healedTitle.innerText = "Healed Work";
        const healedCarousel = yield createCarousel("./data/featuredAftercare.json");
        // Columns
        const featuredColumn = document.createElement("div");
        featuredColumn.className = "carousel-column";
        featuredColumn.appendChild(homeTitle);
        featuredColumn.appendChild(featuredCarousel);
        const healedColumn = document.createElement("div");
        healedColumn.className = "carousel-column";
        healedColumn.appendChild(healedTitle);
        healedColumn.appendChild(healedCarousel);
        const carouselRow = document.createElement("div");
        carouselRow.className = "carousel-row";
        carouselRow.appendChild(featuredColumn);
        carouselRow.appendChild(healedColumn);
        // Homewrapper
        const homeWrapper = document.createElement("div");
        homeWrapper.className = "home-wrapper";
        // Title ABOVE everything
        const aboutTitle = document.createElement("h3");
        aboutTitle.className = "page-title";
        aboutTitle.innerText = "About The Artist";
        // Main container (holds text + image)
        const homeContainer = document.createElement("div");
        homeContainer.className = "home-container";
        const aboutBox = createTextBox(`
        <p>I’m a Bristol and Exeter-based tattoo artist working out of Otherworld Tattoos.</p>
        <br>
        <p>I specialise in single-needle tattoos, using either a 1Rl or 3RL depending on the design and the effect I want to achieve. I also offer stick-and-poke tattoos for selected designs. You can find examples of my work on my Instagram page, as well as in the featured work and gallery sections of this website.</p>
        <br>
        <p>My flash designs are hand-drawn using pencil and pen, with new designs being produced monthly. I also welcome custom requests, working with you to develop a design that aligns with your idea while also staying true to my style.</p>
        <br>
        <p>For enquiries, flash designs or customs, feel free to get in touch by clicking the Instagram icon below and sending me a message, as that is the only method of Booking.</p>

        `);
        // Right Side - Image
        const imageContainer = document.createElement("div");
        imageContainer.className = "image-container";
        const portrait = document.createElement("img");
        portrait.src = "./assets/images/portrait.jpg";
        portrait.className = "portrait-image";
        imageContainer.appendChild(portrait);
        // Append both sides into container
        homeContainer.appendChild(aboutBox);
        homeContainer.appendChild(imageContainer);
        // Name BELOW the container
        const nameCaption = document.createElement("p");
        nameCaption.className = "portrait-name";
        nameCaption.innerText = "Harry Tandy";
        // Add Name below portrait
        imageContainer.appendChild(nameCaption);
        // Assemble wrapper
        homeWrapper.appendChild(aboutTitle);
        homeWrapper.appendChild(homeContainer);
        homeWrapper.appendChild(carouselRow);
        return homeWrapper;
    });
}
// Booking
function createBookingBox(heading, body) {
    const box = document.createElement("div");
    box.className = "booking-box";
    const boxTitle = document.createElement("h3");
    boxTitle.className = "booking-box-title";
    boxTitle.innerText = heading;
    const boxText = document.createElement("p");
    boxText.className = "booking-text";
    boxText.innerHTML = body;
    box.appendChild(boxTitle);
    box.appendChild(boxText);
    return box;
}
function bookingPage() {
    const bookingWrapper = document.createElement("div");
    bookingWrapper.className = "home-wrapper";
    // Page title
    const bookingPageTitle = document.createElement("h2");
    bookingPageTitle.className = "page-title";
    bookingPageTitle.innerText = "Booking";
    // Booking Boxes
    const bookingBoxes = document.createElement("div");
    bookingBoxes.className = "booking-boxes";
    const flashBox = createBookingBox("Flash Designs", `
        <p>To enquire about pricing for a flash design, please message me on Instagram with your preferred design, along with the approximate size and placement. My hourly rate is £80, with the final price depending on the piece.</p>
        `);
    const customsBox = createBookingBox("Custom Designs", `
        <p>Custom requests are welcome! To help me develop your idea, please include a description of what you have in mind, the approximate size and placement, and photo references you feel may be helpful. Custom tattoos are priced on the same basis as flash designs, at an  hourly rate of £80. There is no additional fee for sketching out your idea.</p>
        `);
    bookingBoxes.appendChild(flashBox);
    bookingBoxes.appendChild(customsBox);
    // Deposits and Session Pricing
    const pricingTitle = document.createElement("h2");
    pricingTitle.className = "about-title";
    pricingTitle.innerText = "Deposits and Session Pricing";
    const pricingBox = createTextBox(`
        <p>A £20 deposit is required to secure your booking.</p>
        <br>
        <p>For larger pieces or multiple tattoos, longer sessions may be more suitable. As a guide:</p>
        <br>
        <p><b>Half-day session</b> - approximately £240: Ideal for multiple flash designs, or designs that may be slightly bigger.</p>
        <br>
        <p><b>Full-day session</b> - approximately £350: Suitable for larger-scale work, such as back piecs or other more expansive designs.</p>
        <br>
        <p>If you have further questions or wish to book in, please get in touch with me through Instagram.</p>
    
        `);
    bookingWrapper.appendChild(bookingPageTitle);
    bookingWrapper.appendChild(bookingBoxes);
    bookingWrapper.appendChild(pricingTitle);
    bookingWrapper.appendChild(pricingBox);
    return bookingWrapper;
}
let blogEntries = [];
function loadBlogEntries() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Cache bust
            const res = yield fetch(`./data/gallery.json?t=${Date.now()}`);
            const data = yield res.json();
            blogEntries = data.entries;
        }
        catch (_a) {
            console.error("Could not load gallery.json");
        }
        return blogEntries;
    });
}
function parseBlogDate(dateStr) {
    const [day, month, year] = dateStr.split("/").map(Number);
    return new Date(year, month - 1, day);
}
// building cards in a masonry (Pinterest) style
function buildMasonryCard(entry) {
    const card = document.createElement("div");
    card.className = "masonry-card";
    const header = document.createElement("div");
    header.className = "masonry-card-header";
    const blurb = document.createElement("span");
    blurb.className = "masonry-card-blurb";
    blurb.innerText = entry.blurb;
    const meta = document.createElement("div");
    meta.className = "masonry-card-meta";
    const desc = document.createElement("span");
    desc.className = "masonry-card-desc";
    desc.innerText = entry.overallDescription;
    const date = document.createElement("span");
    date.className = "masonry-card-date";
    date.innerText = entry.date;
    meta.appendChild(desc);
    meta.appendChild(date);
    header.appendChild(blurb);
    header.appendChild(meta);
    const colCount = Math.min(entry.imageFilenames.length, 2);
    const imgGrid = document.createElement("div");
    imgGrid.className = `masonry-img-grid cols-${entry.imageFilenames.length}`;
    entry.imageFilenames.forEach((filename, index) => {
        const img = document.createElement("img");
        img.src = `assets/blogs/${entry.id}/${filename}`;
        img.alt = `${entry.blurb} - image ${index + 1}`;
        img.className = "masonry-img";
        img.addEventListener("click", () => {
            var _a;
            modalImage.src = img.src;
            modalCaption.innerText = (_a = entry.description[index]) !== null && _a !== void 0 ? _a : "";
            modalImage.style.display = "block";
            modalOverlay.classList.add("active");
        });
        imgGrid.appendChild(img);
    });
    card.appendChild(header);
    card.appendChild(imgGrid);
    return card;
}
// Gallery
function galleryPage() {
    return __awaiter(this, void 0, void 0, function* () {
        yield loadBlogEntries();
        const galleryContainer = document.createElement("div");
        galleryContainer.className = "gallery-container";
        const galleryTitle = document.createElement("h2");
        galleryTitle.className = "page-title";
        galleryTitle.innerText = "Gallery";
        const subtext = document.createElement("p");
        subtext.className = "subtext";
        subtext.innerText = "Here is a collection of my flashes. Tap on any of them to get a closer look, press and hold on an image to zoom in and get a closer look! If you like any of these, reach out to me on Instagram to enquire and book in!";
        galleryContainer.appendChild(galleryTitle);
        galleryContainer.appendChild(subtext);
        // Optional Masonry-style
        const masonry = document.createElement("div");
        masonry.className = "masonry-grid";
        // sort newest first
        const sorted = [...blogEntries].sort((a, b) => parseBlogDate(b.date).getTime() - parseBlogDate(a.date).getTime());
        sorted.forEach((entry) => {
            masonry.appendChild(buildMasonryCard(entry));
        });
        galleryContainer.appendChild(masonry);
        return galleryContainer;
    });
}
// Aftercare
function aftercarePage() {
    // Same as booking page, so ill reuse CSS elements
    const aftercareContainer = document.createElement("div");
    aftercareContainer.className = "booking-container";
    // Aftercare Title
    const aftercareTitle = document.createElement("h2");
    aftercareTitle.className = "page-title";
    aftercareTitle.innerText = "Aftercare";
    // Aftercare Text Section
    // Preamble
    const preambleBox = createTextBox(preamble);
    // General
    const generalTitle = document.createElement("h2");
    generalTitle.className = "about-title";
    generalTitle.innerText = "General Tattoo Healing Rules";
    const generalBox = createTextBox(general);
    // Second Skin and Non-second Skin section
    const skinBoxes = document.createElement("div");
    skinBoxes.className = "booking-boxes";
    skinBoxes.appendChild(createBookingBox("Second Skin", secondSkin));
    skinBoxes.appendChild(createBookingBox("No Second Skin", nonSecondSkin));
    // Links to amazon page
    const productsTitle = document.createElement("h2");
    productsTitle.className = "aftercare-products-title";
    productsTitle.innerText = "Recommended Products for healing";
    const productsRow = document.createElement("div");
    productsRow.className = "aftercare-products";
    const products = [
        { label: "Cocoa Butter", url: "https://www.amazon.co.uk/Palmers-Formula-Intensive-Moisturizing-Hydration/dp/B0FK6KPSCK/ref=sr_1_4_sspa?crid=395RLG9JT3LC0&dib=eyJ2IjoiMSJ9.0maMJVlYvmRzHbUfic6NiW9QVVS51HM31cry6EZrg9p5H9E9Eq0dgrVP5K_77yAuR9XpdPjlwiCQzaBqOhi6PW_KgjSipetLlaI_B55sNw6_miSPwOnTDlJARbrmd5Tm2LUb9BzsJL6H913QnUQbm9H6QDjg_Vv1dqZzOMR9Um7LVGSkRb9uXo7MNltCfOIkqSoeU1PxWaqnSDRz5MWunnngUE8pr4nAMbatdhS9my7BY8sUuvzdCOOBCnuQzZMk1rY0b8YEQYQEadnQk-qu7aBYhMnIPKlE5iOoP1iW1T0.MkIWqGhQwBxbdXxvv4kenDTc7033ozE2Fi0vFWXeC0w&dib_tag=se&keywords=cocoa+butter&qid=1779272001&sprefix=cocobutter%2Caps%2C139&sr=8-4-spons&aref=dh92qsiDNK&sp_csd=d2lkZ2V0TmFtZT1zcF9hdGY&psc=1" },
        { label: "Bepanthen", url: "https://www.amazon.co.uk/Bepanthen-Tattoo-Intense-Ointment-Provitamin/dp/B08MW387NQ/ref=asc_df_B08MW387NQ?mcid=6e210095f96431749bf3e3c0aa0a9ade&th=1&tag=googshopuk-21&linkCode=df0&hvadid=697192275042&hvpos=&hvnetw=g&hvrand=18030686021561345850&hvpone=&hvptwo=&hvqmt=&hvdev=c&hvdvcmdl=&hvlocint=&hvlocphy=9045616&hvtargid=pla-1125883823896&hvocijid=18030686021561345850-B08MW387NQ-&hvexpln=0" },
        { label: "Hustle Butter", url: "https://www.amazon.co.uk/Hustle-Butter-Organic-Tattoo-Bulldog/dp/B0B6JMQZZ3/ref=asc_df_B0B6JMQZZ3?mcid=6adc1f7760c43856b05a330159710f10&tag=googshopuk-21&linkCode=df0&hvadid=697261239304&hvpos=&hvnetw=g&hvrand=15933544647302166084&hvpone=&hvptwo=&hvqmt=&hvdev=c&hvdvcmdl=&hvlocint=&hvlocphy=9045616&hvtargid=pla-1720329433385&psc=1&hvocijid=15933544647302166084-B0B6JMQZZ3-&hvexpln=0" }
    ];
    products.forEach(({ label, url }) => {
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.className = "aftercare-product-btn";
        const icon = document.createElement("img");
        icon.src = "./assets/icons/amazon.svg";
        icon.className = "aftercare-product-icon";
        const text = document.createElement("span");
        text.innerText = label;
        link.appendChild(icon);
        link.appendChild(text);
        productsRow.appendChild(link);
    });
    // Printing Page
    const printPage = document.createElement("a");
    printPage.href = "#";
    printPage.className = "centered-link";
    const printIcon = document.createElement("img");
    printIcon.src = "./assets/icons/print.svg";
    printIcon.className = "centered-icon";
    printPage.appendChild(printIcon);
    // Allow Printing of the page
    printPage.addEventListener("click", (e) => {
        e.preventDefault(); // Prevent Default Link Behaviour
        window.print();
    });
    aftercareContainer.appendChild(aftercareTitle);
    aftercareContainer.appendChild(preambleBox);
    aftercareContainer.appendChild(generalTitle);
    aftercareContainer.appendChild(generalBox);
    aftercareContainer.appendChild(skinBoxes);
    aftercareContainer.appendChild(productsTitle);
    aftercareContainer.appendChild(productsRow);
    aftercareContainer.appendChild(printPage); // Print Symbol
    return aftercareContainer;
}
// Login page
function loginPage() {
    const wrapper = document.createElement("div");
    wrapper.className = "login-wrapper";
    const title = document.createElement("h2");
    title.className = "login-title";
    title.innerText = "Admin";
    const form = document.createElement("div");
    form.className = "login-form";
    const input = document.createElement("input");
    input.type = "password";
    input.className = "login-input";
    input.placeholder = "password";
    input.autocomplete = "current-password";
    const error = document.createElement("p");
    error.className = "login-error";
    error.innerText = "incorrect password";
    error.style.display = "none";
    const submit = document.createElement("button");
    submit.className = "login-submit";
    submit.innerText = "enter";
    function attempt() {
        const password = window.__ADMIN_PASSWORD__;
        if (input.value === password) {
            setAdmin(true);
            error.style.display = "none";
            window.history.pushState({}, "", "#/admin"); // Directs to admin
            renderPage();
        }
        else {
            error.style.display = "block";
            input.value = "";
            input.focus();
        }
    }
    submit.addEventListener("click", attempt);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter")
            attempt();
    });
    form.appendChild(input);
    form.appendChild(error);
    form.appendChild(submit);
    wrapper.appendChild(title);
    wrapper.appendChild(form);
    return wrapper;
}
// Admin Page
function adminPage() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!isAdmin) {
            window.history.replaceState({}, "", "#/login");
            return loginPage();
        }
        yield loadBlogEntries();
        const wrapper = document.createElement("div");
        wrapper.className = "admin-wrapper";
        // Header row — title + logout
        const header = document.createElement("div");
        header.className = "admin-header";
        const title = document.createElement("h2");
        title.className = "page-title";
        title.innerText = "Admin";
        const logout = document.createElement("button");
        logout.className = "admin-logout";
        logout.innerText = "logout";
        logout.addEventListener("click", () => {
            setAdmin(false);
            window.history.pushState({}, "", "#/");
            renderPage();
        });
        header.appendChild(title);
        header.appendChild(logout);
        // Gallery entries list
        const entriesTitle = document.createElement("h3");
        entriesTitle.className = "about-title";
        entriesTitle.innerText = "Gallery Entries";
        const entryList = document.createElement("div");
        entryList.className = "admin-entry-list";
        const sorted = [...blogEntries].sort((a, b) => parseBlogDate(b.date).getTime() - parseBlogDate(a.date).getTime());
        sorted.forEach((entry) => {
            const row = document.createElement("div");
            row.className = "admin-entry-row";
            const thumb = document.createElement("img");
            thumb.src = `assets/blogs/${entry.id}/${entry.imageFilenames[0]}`;
            thumb.className = "admin-entry-thumb";
            thumb.alt = entry.blurb;
            const info = document.createElement("div");
            info.className = "admin-entry-info";
            const blurb = document.createElement("span");
            blurb.className = "admin-entry-blurb";
            blurb.innerText = entry.blurb;
            const meta = document.createElement("span");
            meta.className = "admin-entry-meta";
            meta.innerText = `${entry.date} · ${entry.imageFilenames.length} image${entry.imageFilenames.length !== 1 ? "s" : ""}`;
            const desc = document.createElement("span");
            desc.className = "admin-entry-desc";
            desc.innerText = entry.overallDescription;
            info.appendChild(blurb);
            info.appendChild(meta);
            info.appendChild(desc);
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "admin-delete-btn";
            deleteBtn.innerText = "delete";
            row.appendChild(thumb);
            row.appendChild(info);
            row.appendChild(deleteBtn);
            entryList.appendChild(row);
        });
        // ── Divider ───────────────────────────────────────────────
        const divider = document.createElement("div");
        divider.className = "admin-divider";
        // ── New Entry Form ────────────────────────────────────────
        const formTitle = document.createElement("h3");
        formTitle.className = "about-title";
        formTitle.innerText = "New Entry";
        const form = document.createElement("div");
        form.className = "admin-form";
        // 1. Main title (blurb)
        const blurbLabel = document.createElement("label");
        blurbLabel.className = "admin-label";
        blurbLabel.innerText = "title";
        const blurbInput = document.createElement("input");
        blurbInput.type = "text";
        blurbInput.className = "admin-input";
        blurbInput.placeholder = "e.g. Knife Flashes";
        // 2. Subtitle (overallDescription)
        const subtitleLabel = document.createElement("label");
        subtitleLabel.className = "admin-label";
        subtitleLabel.innerText = "subtitle";
        const subtitleInput = document.createElement("input");
        subtitleInput.type = "text";
        subtitleInput.className = "admin-input";
        subtitleInput.placeholder = "e.g. Experimenting wrapping objects around one another";
        // 3. Images
        const imagesLabel = document.createElement("label");
        imagesLabel.className = "admin-label";
        imagesLabel.innerText = "images";
        const imageInput = document.createElement("input");
        imageInput.type = "file";
        imageInput.className = "admin-file-input";
        imageInput.accept = "image/*";
        imageInput.multiple = true;
        // Image preview strip
        const previewStrip = document.createElement("div");
        previewStrip.className = "admin-preview-strip";
        // 4. Caption fields — built dynamically as images are chosen
        const captionsLabel = document.createElement("label");
        captionsLabel.className = "admin-label";
        captionsLabel.innerText = "captions";
        captionsLabel.style.display = "none";
        const captionList = document.createElement("div");
        captionList.className = "admin-caption-list";
        imageInput.addEventListener("change", () => {
            var _a;
            const files = Array.from((_a = imageInput.files) !== null && _a !== void 0 ? _a : []);
            // Rebuild preview strip
            previewStrip.innerHTML = "";
            files.forEach((file) => {
                const url = URL.createObjectURL(file);
                const img = document.createElement("img");
                img.src = url;
                img.className = "admin-preview-thumb";
                img.alt = file.name;
                previewStrip.appendChild(img);
            });
            // Rebuild caption inputs — one per image
            captionList.innerHTML = "";
            if (files.length > 0) {
                captionsLabel.style.display = "block";
                files.forEach((file, index) => {
                    const row = document.createElement("div");
                    row.className = "admin-caption-row";
                    const num = document.createElement("span");
                    num.className = "admin-caption-num";
                    num.innerText = `${index + 1}`;
                    const filename = document.createElement("span");
                    filename.className = "admin-caption-filename";
                    filename.innerText = file.name;
                    const input = document.createElement("input");
                    input.type = "text";
                    input.className = "admin-input admin-caption-input";
                    input.placeholder = `caption for image ${index + 1}`;
                    input.dataset["index"] = String(index);
                    row.appendChild(num);
                    row.appendChild(filename);
                    row.appendChild(input);
                    captionList.appendChild(row);
                });
            }
            else {
                captionsLabel.style.display = "none";
            }
        });
        // Submit button
        const submitBtn = document.createElement("button");
        submitBtn.className = "admin-submit-btn";
        submitBtn.innerText = "add entry";
        form.appendChild(blurbLabel);
        form.appendChild(blurbInput);
        form.appendChild(subtitleLabel);
        form.appendChild(subtitleInput);
        form.appendChild(imagesLabel);
        form.appendChild(imageInput);
        form.appendChild(previewStrip);
        form.appendChild(captionsLabel);
        form.appendChild(captionList);
        form.appendChild(submitBtn);
        wrapper.appendChild(header);
        wrapper.appendChild(entriesTitle);
        wrapper.appendChild(entryList);
        wrapper.appendChild(divider);
        wrapper.appendChild(formTitle);
        wrapper.appendChild(form);
        return wrapper;
    });
}
// Router - Switches between pages, sharing title and navbar
function router(path) {
    return __awaiter(this, void 0, void 0, function* () {
        switch (path) {
            case "/":
                return yield homePage();
            case "/booking":
                return bookingPage();
            case "/gallery":
                return yield galleryPage();
            case "/aftercare":
                return aftercarePage();
            case "/login":
                return loginPage();
            case "/admin":
                return yield adminPage();
            default:
                const div = document.createElement("div");
                div.innerText = "404 Not Found";
                return div;
        }
    });
}
// Instagram Link for footer for every page - in contentcontainer
const footerInstagramLink = document.createElement("a");
footerInstagramLink.href = "https://www.instagram.com/tandz.tat/";
footerInstagramLink.target = "_blank";
footerInstagramLink.className = "footer-link";
const instagramIcon = document.createElement("img");
instagramIcon.src = "./assets/icons/instagram.svg";
instagramIcon.className = "footer-icon";
footerInstagramLink.appendChild(instagramIcon);
// Gallery Disclaimer - message that disclaims all photos are original / inspired pieces
const galleryDisclaimer = document.createElement("p");
galleryDisclaimer.className = "gallery-disclaimer";
galleryDisclaimer.innerText = "ALL IMAGES DISPLAYED ARE INTELLECTUAL PROPERTY OF HARRY TANDY / TANDZ TAT. ALL PIECES ARE ORIGINAL OR INSPIRED.";
// Modal for gallery images
const modalOverlay = document.createElement("div");
modalOverlay.className = "modal-overlay";
// Modal wrapper
const modalContent = document.createElement("div");
modalContent.className = "modal-content";
// Modal image
const modalImage = document.createElement("img");
modalImage.className = "modal-image";
modalImage.draggable = false; // messes with zoom if its true
modalImage.addEventListener("contextmenu", (e) => e.preventDefault()); // mobile holding down zoom fix
// Likes and Descriptions
const modalInfoContainer = document.createElement("div");
modalInfoContainer.className = "modal-info";
// Description container
const modalDescContainer = document.createElement("div");
modalDescContainer.className = "modal-desc-container";
const modalCaption = document.createElement("p");
modalCaption.className = "modal-caption";
modalDescContainer.appendChild(modalCaption);
// Appending info container with both sides
modalInfoContainer.appendChild(modalDescContainer);
// Dots for gallery carousel modal overlay
const modalCounter = document.createElement("div");
modalCounter.className = "modal-counter";
modalContent.appendChild(modalImage);
modalContent.appendChild(modalInfoContainer);
modalOverlay.appendChild(modalContent);
// Adding zoom onto modal overlay
const zoomLens = document.createElement("div");
zoomLens.className = "zoom-lens";
document.body.appendChild(zoomLens);
const ZOOM_FACTOR = 1.45;
let lensHeld = false;
function getLensSize() {
    return window.innerWidth <= 768 ? 210 : 180; // If mobile view: bigger lens.
}
function applyZoom(clientX, clientY) {
    const LENS_SIZE = getLensSize();
    const rect = modalImage.getBoundingClientRect();
    const xRatio = (clientX - rect.left) / rect.width;
    const yRatio = (clientY - rect.top) / rect.height;
    const bgW = rect.width * ZOOM_FACTOR;
    const bgH = rect.height * ZOOM_FACTOR;
    const bgX = -(xRatio * bgW - LENS_SIZE / 2);
    const bgY = -(yRatio * bgH - LENS_SIZE / 2);
    const isMobile = window.innerWidth <= 768;
    zoomLens.style.width = `${LENS_SIZE}px`;
    zoomLens.style.height = `${LENS_SIZE}px`;
    zoomLens.style.backgroundImage = `url('${modalImage.src}')`;
    zoomLens.style.backgroundSize = `${bgW}px ${bgH}px`;
    zoomLens.style.backgroundPosition = `${bgX}px ${bgY}px`;
    zoomLens.style.left = `${clientX}px`; // offset by 50 pixels if its mobile
    zoomLens.style.top = `${clientY - (isMobile ? 25 : 0)}px`;
}
// Mouse - Hold Click to zoom
modalImage.addEventListener("mousedown", () => {
    lensHeld = true;
    zoomLens.classList.add("active");
});
document.addEventListener("mouseup", () => {
    lensHeld = false;
    zoomLens.classList.remove("active");
});
modalImage.addEventListener("mousemove", (e) => {
    if (!lensHeld)
        return;
    applyZoom(e.clientX, e.clientY);
});
modalImage.addEventListener("mouseleave", () => {
    zoomLens.classList.remove("active");
    lensHeld = false;
});
// Touch - Hold tap to zoom
let touchHoldTimer = null;
modalImage.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];
    touchHoldTimer = setTimeout(() => {
        lensHeld = true;
        zoomLens.classList.add("active");
        applyZoom(touch.clientX, touch.clientY);
    }, 300); // Adding slight delay
}, { passive: true });
modalImage.addEventListener("touchmove", (e) => {
    if (!lensHeld)
        return;
    e.preventDefault();
    const touch = e.touches[0];
    applyZoom(touch.clientX, touch.clientY);
}, { passive: false });
modalImage.addEventListener("touchend", () => {
    if (touchHoldTimer)
        clearTimeout(touchHoldTimer);
    lensHeld = false;
    zoomLens.classList.remove("active");
});
document.body.appendChild(modalOverlay);
// Closing modal on click anywhere
modalOverlay.addEventListener("click", (e) => {
    if (e.target !== modalImage) {
        modalOverlay.classList.remove("active");
        zoomLens.classList.remove("active");
        lensHeld = false;
        // Removing pinned desc
        document.querySelectorAll(".blog-entry.modal-open").forEach(el => el.classList.remove("modal-open"));
    }
});
// Rendering Page
function renderPage() {
    return __awaiter(this, void 0, void 0, function* () {
        contentContainer.innerHTML = "";
        const path = window.location.hash.slice(1) || "/";
        const page = yield router(path);
        contentContainer.appendChild(page);
        contentContainer.appendChild(footerInstagramLink);
    });
}
// Footer
const footer = document.createElement("div");
footer.className = "footer";
footer.innerText = "© Intellectual property of Harry Tandy";
// Appending items to navbar
navbar.appendChild(homeItem);
navbar.appendChild(bookingItem);
navbar.appendChild(galleryItem);
navbar.appendChild(aftercareItem);
// Navbarcontainer appending navbar
navbarContainer.appendChild(navbar);
// Appending title and tagline to titlecontainer
titleContainer.appendChild(mainTitle);
titleContainer.appendChild(tagline);
// Appending all divs
topContainer.appendChild(titleContainer);
topContainer.appendChild(navbarContainer);
mainContainer.appendChild(topContainer);
mainContainer.appendChild(contentContainer);
// Wrapping footer in for better layour
const footerContainer = document.createElement("div");
footerContainer.className = "footer-container";
footerContainer.appendChild(footer);
mainContainer.appendChild(footerContainer);
// Assemble Page
container.appendChild(mainContainer);
// Assemble App
app.appendChild(container);
window.addEventListener("popstate", renderPage);
initSwipe(); // Initial Swipe Function
renderPage(); // Initial render of page
//# sourceMappingURL=main.js.map