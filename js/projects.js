/* =========================================================
   MPUMI MOKOENA | PROFESSIONAL PORTFOLIO
   File: js/projects.js
   Description: Dynamic Project Library
   ========================================================= */
 
"use strict";
 
 
/* =========================================================
   01. APPLICATION INITIALISATION
   ========================================================= */
 
document.addEventListener("DOMContentLoaded", initialiseProjects);
 
async function initialiseProjects() {
 
    const projectGrid = document.getElementById("project-grid");
    const searchInput = document.getElementById("project-search");
    const categoryFilter = document.getElementById("project-filter");
 
    // Verify that the required HTML elements exist
    if (!projectGrid || !searchInput || !categoryFilter) {
        return;
    }
 
    let projects = [];
 
    searchInput.disabled = true;
    categoryFilter.disabled = true;
 
    displayMessage("Loading projects...");
 
 
    /* =====================================================
       02. DATA ACQUISITION
       ===================================================== */
 
    try {
 
        const response = await fetch("data/projects.json");
 
        if (!response.ok) {
            throw new Error(
                `Unable to retrieve project data. HTTP ${response.status}`
            );
        }
 
        const data = await response.json();
 
        if (!Array.isArray(data)) {
            throw new Error("Project data must be a JSON array.");
        }
 
        projects = data.filter(project =>
            project &&
            typeof project.title === "string" &&
            typeof project.category === "string"
        );
 
        populateCategories();
        renderProjects();
 
        searchInput.disabled = false;
        categoryFilter.disabled = false;
 
        searchInput.addEventListener("input", renderProjects);
        categoryFilter.addEventListener("change", renderProjects);
 
    } catch (error) {
 
        console.error("Project library error:", error);
 
        displayMessage(
            "The project library is temporarily unavailable. " +
            "Please try again later."
        );
 
    }
 
 
    /* =====================================================
       03. CATEGORY GENERATION
       ===================================================== */
 
    function populateCategories() {
 
        categoryFilter.replaceChildren();
 
        const defaultOption = document.createElement("option");
 
        defaultOption.value = "all";
        defaultOption.textContent = "All Projects";
 
        categoryFilter.appendChild(defaultOption);
 
        const categories = [
            ...new Set(
                projects
                    .map(project => project.category)
                    .filter(Boolean)
            )
        ].sort((a, b) => a.localeCompare(b));
 
        categories.forEach(category => {
 
            const option = document.createElement("option");
 
            option.value = category;
            option.textContent = category;
 
            categoryFilter.appendChild(option);
 
        });
 
    }
 
 
    /* =====================================================
       04. PROJECT SEARCH AND FILTERING
       ===================================================== */
 
    function renderProjects() {
 
        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();
 
        const selectedCategory = categoryFilter.value;
 
        const searchWords = searchTerm
            .split(/\s+/)
            .filter(Boolean);
 
        const filteredProjects = projects.filter(project => {
 
            const searchableContent = [
 
                project.title,
                project.description,
                project.category,
                project.status,
 
                ...normaliseArray(project.technologies),
                ...normaliseArray(project.methods)
 
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
 
            const matchesSearch = searchWords.every(word =>
                searchableContent.includes(word)
            );
 
            const matchesCategory =
                selectedCategory === "all" ||
                project.category === selectedCategory;
 
            return matchesSearch && matchesCategory;
 
        });
 
 
        /* =================================================
           05. PROJECT SORTING
           ================================================= */
 
        filteredProjects.sort((a, b) => {
 
            const featuredDifference =
                Number(Boolean(b.featured)) -
                Number(Boolean(a.featured));
 
            if (featuredDifference !== 0) {
                return featuredDifference;
            }
 
            return a.title.localeCompare(b.title);
 
        });
 
 
        /* =================================================
           06. PROJECT RENDERING
           ================================================= */
 
        projectGrid.replaceChildren();
 
        if (projects.length === 0) {
 
            displayMessage(
                "New analytical projects will be published soon."
            );
 
            return;
 
        }
 
        if (filteredProjects.length === 0) {
 
            displayMessage(
                "No projects match your search. " +
                "Try a different keyword or category."
            );
 
            return;
 
        }
 
        const fragment = document.createDocumentFragment();
 
        filteredProjects.forEach(project => {
 
            const card = createProjectCard(project);
 
            fragment.appendChild(card);
 
        });
 
        projectGrid.appendChild(fragment);
 
    }
 
 
    /* =====================================================
       07. STATUS MESSAGES
       ===================================================== */
 
    function displayMessage(message) {
 
        const paragraph = document.createElement("p");
 
        paragraph.textContent = message;
 
        projectGrid.replaceChildren(paragraph);
 
    }
 
}
 
 
/* =========================================================
   08. PROJECT CARD COMPONENT
   ========================================================= */
 
function createProjectCard(project) {
 
    const card = document.createElement("article");
 
    card.className = "project-card";
 
    if (project.id) {
        card.dataset.projectId = project.id;
    }
 
 
    // Create project thumbnail
    const thumbnail = createProjectThumbnail(project);
 
 
    // Create project content container
    const content = document.createElement("div");
 
    content.className = "project-content";
 
 
    // Project category
    const category = document.createElement("p");
 
    category.className = "project-category";
    category.textContent = project.category;
 
 
    // Project title
    const title = document.createElement("h3");
 
    title.textContent = project.title;
 
 
    // Project description
    const description = document.createElement("p");
 
    description.className = "project-description";
 
    description.textContent =
        project.description ||
        "Project description coming soon.";
 
 
    // Technology tags
    const tags = createTechnologyTags(project.technologies);
 
 
    // Project navigation links
    const links = createProjectLinks(project);
 
 
    // Assemble project content
    content.append(
        category,
        title,
        description,
        tags,
        links
    );
 
 
    // Assemble complete project card
    card.append(
        thumbnail,
        content
    );
 
    return card;
 
}
 
 
/* =========================================================
   09. PROJECT THUMBNAILS
   ========================================================= */
 
function createProjectThumbnail(project) {
 
    const imageURL = getSafeURL(project.image);
 
    if (!imageURL) {
        return createImagePlaceholder(project);
    }
 
    const image = document.createElement("img");
 
    image.src = imageURL;
    image.alt = project.imageAlt || `${project.title} preview`;
    image.className = "project-image";
 
    image.loading = "lazy";
    image.decoding = "async";
 
    // Replace missing or broken images with a placeholder
    image.addEventListener("error", () => {
 
        image.replaceWith(
            createImagePlaceholder(project)
        );
 
    }, { once: true });
 
    return image;
 
}
 
 
/* =========================================================
   10. IMAGE PLACEHOLDER
   ========================================================= */
 
function createImagePlaceholder(project) {
 
    const placeholder = document.createElement("div");
 
    placeholder.className =
        "project-image project-placeholder";
 
    placeholder.textContent =
        project.category || "Analytical Project";
 
    placeholder.setAttribute("aria-hidden", "true");
 
    return placeholder;
 
}
 
 
/* =========================================================
   11. TECHNOLOGY TAGS
   ========================================================= */
 
function createTechnologyTags(technologies) {
 
    const tags = document.createElement("div");
 
    tags.className = "project-tags";
 
    const uniqueTechnologies = [
        ...new Set(normaliseArray(technologies))
    ];
 
    uniqueTechnologies.forEach(technology => {
 
        const tag = document.createElement("span");
 
        tag.className = "project-tag";
        tag.textContent = technology;
 
        tags.appendChild(tag);
 
    });
 
    return tags;
 
}
 
 
/* =========================================================
   12. PROJECT LINKS
   ========================================================= */
 
function createProjectLinks(project) {
 
    const links = document.createElement("div");
 
    links.className = "project-links";
 
 
    // Individual portfolio case study
    const caseStudyLink = createLink(
        project.caseStudy,
        "Case Study",
        "btn btn-primary",
        false,
        `Read case study: ${project.title}`
    );
 
    if (caseStudyLink) {
        links.appendChild(caseStudyLink);
    }
 
 
    // GitHub repository
    const repositoryLink = createLink(
        project.repository,
        "GitHub",
        "btn btn-outline",
        true,
        `View GitHub repository: ${project.title}`
    );
 
    if (repositoryLink) {
        links.appendChild(repositoryLink);
    }
 
 
    // Optional Kaggle notebook or project
    const kaggleLink = createLink(
        project.kaggle,
        "Kaggle",
        "btn btn-outline",
        true,
        `View Kaggle project: ${project.title}`
    );
 
    if (kaggleLink) {
        links.appendChild(kaggleLink);
    }
 
 
    // Optional live analytical dashboard
    const dashboardLink = createLink(
        project.dashboard,
        "Dashboard",
        "btn btn-outline",
        true,
        `View dashboard: ${project.title}`
    );
 
    if (dashboardLink) {
        links.appendChild(dashboardLink);
    }
 
    return links;
 
}
 
 
/* =========================================================
   13. REUSABLE LINK COMPONENT
   ========================================================= */
 
function createLink(
    url,
    label,
    className,
    openInNewTab = false,
    accessibleLabel = label
) {
 
    const safeURL = getSafeURL(url);
 
    if (!safeURL) {
        return null;
    }
 
    const link = document.createElement("a");
 
    link.href = safeURL;
    link.className = className;
    link.textContent = label;
 
    link.setAttribute("aria-label", accessibleLabel);
 
    if (openInNewTab) {
 
        link.target = "_blank";
        link.rel = "noopener noreferrer";
 
    }
 
    return link;
 
}
 
 
/* =========================================================
   14. DATA VALIDATION UTILITIES
   ========================================================= */
 
function normaliseArray(value) {
 
    if (!Array.isArray(value)) {
        return [];
    }
 
    return value
        .filter(item => typeof item === "string")
        .map(item => item.trim())
        .filter(Boolean);
 
}
 
 
/* =========================================================
   15. URL VALIDATION
   ========================================================= */
 
function getSafeURL(value) {
 
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }
 
    try {
 
        const url = new URL(
            value.trim(),
            document.baseURI
        );
 
        const allowedProtocols = [
            "http:",
            "https:"
        ];
 
        if (!allowedProtocols.includes(url.protocol)) {
            return null;
        }
 
        return url.href;
 
    } catch {
 
        return null;
 
    }
 
}
 
 
/* =========================================================
   END OF PROJECT LIBRARY
   ========================================================= */

