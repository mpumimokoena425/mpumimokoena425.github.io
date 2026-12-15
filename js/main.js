/* =========================================================
   MPUMI MOKOENA | PROFESSIONAL PORTFOLIO
   Main Website Functionality
   ========================================================= */
 
"use strict";
 
document.addEventListener("DOMContentLoaded", () => {
 
    initialiseNavigation();
    initialiseActiveNavigation();
    updateCopyrightYear();
 
});
 
 
/* =========================================================
   01. RESPONSIVE NAVIGATION
   ========================================================= */
 
function initialiseNavigation() {
 
    const menuToggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".primary-navigation");
 
    if (!menuToggle || !navigation) return;
 
    const navigationLinks = navigation.querySelectorAll("a");
    const mobileViewport = window.matchMedia("(max-width: 768px)");
 
    function setMenuState(isOpen) {
 
        navigation.classList.toggle("is-open", isOpen);
 
        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
 
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
 
    }
 
    // Toggle the mobile navigation
    menuToggle.addEventListener("click", () => {
 
        const isOpen = navigation.classList.contains("is-open");
 
        setMenuState(!isOpen);
 
    });
 
    // Close the menu when a navigation link is selected
    navigationLinks.forEach(link => {
 
        link.addEventListener("click", () => {
 
            setMenuState(false);
 
        });
 
    });
 
    // Close the menu when clicking outside it
    document.addEventListener("click", event => {
 
        if (
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
 
            setMenuState(false);
 
        }
 
    });
 
    // Support keyboard navigation
    document.addEventListener("keydown", event => {
 
        if (
            event.key === "Escape" &&
            navigation.classList.contains("is-open")
        ) {
 
            setMenuState(false);
            menuToggle.focus();
 
        }
 
    });
 
    // Reset the menu when switching screen sizes
    mobileViewport.addEventListener("change", () => {
 
        setMenuState(false);
 
    });
 
    // Enable JavaScript-dependent navigation styling
    document.documentElement.classList.add("js-enabled");
 
}
 
 
/* =========================================================
   02. ACTIVE NAVIGATION
   ========================================================= */
 
function initialiseActiveNavigation() {
 
    const navigationLinks = document.querySelectorAll(
        '.primary-navigation a[href^="#"]'
    );
 
    const sections = Array.from(navigationLinks)
        .map(link => {
 
            return document.getElementById(
                link.getAttribute("href").slice(1)
            );
 
        })
        .filter(Boolean);
 
    if (!sections.length) return;
 
    function updateActiveSection() {
 
        const header = document.querySelector(".site-header");
 
        const offset = (header?.offsetHeight || 80) + 40;
 
        let activeSection = sections[0].id;
 
        sections.forEach(section => {
 
            if (section.getBoundingClientRect().top <= offset) {
 
                activeSection = section.id;
 
            }
 
        });
 
        navigationLinks.forEach(link => {
 
            const isActive =
                link.getAttribute("href") === `#${activeSection}`;
 
            link.classList.toggle("active", isActive);
 
            if (isActive) {
 
                link.setAttribute("aria-current", "location");
 
            } else {
 
                link.removeAttribute("aria-current");
 
            }
 
        });
 
    }
 
    let scheduled = false;
 
    window.addEventListener("scroll", () => {
 
        if (scheduled) return;
 
        scheduled = true;
 
        window.requestAnimationFrame(() => {
 
            updateActiveSection();
            scheduled = false;
 
        });
 
    }, { passive: true });
 
    window.addEventListener("resize", updateActiveSection);
 
    updateActiveSection();
 
}
 
 
/* =========================================================
   03. DYNAMIC COPYRIGHT YEAR
   ========================================================= */
 
function updateCopyrightYear() {
 
    const yearElement = document.getElementById("current-year");
 
    if (yearElement) {
 
        yearElement.textContent = new Date().getFullYear();
 
    }
 
}