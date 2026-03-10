// DOM Elements
const eventsGrid = document.getElementById('events-grid');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const locationFilter = document.getElementById('location-filter');
const resultsCount = document.getElementById('results-count');
const noResultsDiv = document.getElementById('no-results');
const clearFiltersBtn = document.getElementById('clear-filters');
const themeToggleBtn = document.getElementById('theme-toggle');

const listView = document.getElementById('list-view');
const detailsView = document.getElementById('details-view');
const eventDetailsContent = document.getElementById('event-details-content');
const backBtn = document.getElementById('back-btn');

// State
let currentFilteredEvents = [...events];

// Initialization
function init() {
    populateLocationFilter();
    renderEvents(currentFilteredEvents);
    setupEventListeners();
    checkSavedTheme();
}

// Populate Location dropdown dynamically from data
function populateLocationFilter() {
    const locations = [...new Set(events.map(event => event.location))];
    locations.sort();
    
    locations.forEach(location => {
        const option = document.createElement('option');
        option.value = location;
        option.textContent = location;
        locationFilter.appendChild(option);
    });
}

// Render the grid of events
function renderEvents(eventsToRender) {
    eventsGrid.innerHTML = '';
    
    if (eventsToRender.length === 0) {
        eventsGrid.classList.add('hidden');
        noResultsDiv.classList.remove('hidden');
        resultsCount.textContent = `0 events found`;
        return;
    }

    eventsGrid.classList.remove('hidden');
    noResultsDiv.classList.add('hidden');
    resultsCount.textContent = `Showing ${eventsToRender.length} event${eventsToRender.length > 1 ? 's' : ''}`;

    eventsToRender.forEach(event => {
        const card = document.createElement('article');
        card.className = 'event-card';
        
        // Format date beautifully
        const dateObj = new Date(event.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });

        card.innerHTML = `
            <div class="card-img-wrapper">
                <img src="${event.image}" alt="${event.title}" loading="lazy">
                <span class="category-badge">${event.category}</span>
            </div>
            <div class="card-content">
                <h3 class="card-title">${event.title}</h3>
                <div class="card-info">
                    <span><i class="far fa-calendar"></i> ${formattedDate} at ${event.time}</span>
                    <span><i class="fas fa-map-marker-alt"></i> ${event.location}</span>
                </div>
                <p class="card-desc">${event.shortDescription}</p>
                <button class="btn btn-primary view-details-btn" data-id="${event.id}">View Details</button>
            </div>
        `;
        
        eventsGrid.appendChild(card);
    });

    // Attach listener to new buttons
    document.querySelectorAll('.view-details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const eventId = parseInt(e.target.getAttribute('data-id'));
            showEventDetails(eventId);
        });
    });
}

// Show details for a specific event
function showEventDetails(eventId) {
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const dateObj = new Date(event.date);
    const formattedDate = dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric',
        year: 'numeric'
    });

    eventDetailsContent.innerHTML = `
        <div class="details-card">
            <img src="${event.image}" alt="${event.title}" class="details-header-img">
            <div class="details-body">
                <div class="details-meta-header">
                    <div>
                        <span class="details-badge">${event.category}</span>
                        <h2 class="details-title">${event.title}</h2>
                    </div>
                    <div class="price-tag">${event.price}</div>
                </div>

                <div class="details-grid">
                    <div class="details-main">
                        <div class="details-section">
                            <h3>About This Event</h3>
                            <p>${event.fullDescription}</p>
                        </div>
                    </div>
                    
                    <aside class="details-sidebar">
                        <div class="sidebar-info-box">
                            <div class="info-item">
                                <i class="far fa-calendar-alt"></i>
                                <div class="info-text">
                                    <strong>Date and Time</strong>
                                    <span>${formattedDate}<br>${event.time}</span>
                                </div>
                            </div>
                            
                            <div class="info-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <div class="info-text">
                                    <strong>Location</strong>
                                    <span>${event.location}</span>
                                </div>
                            </div>

                            <div class="info-item">
                                <i class="fas fa-user-circle"></i>
                                <div class="info-text">
                                    <strong>Organizer</strong>
                                    <span>${event.organizer}</span>
                                </div>
                            </div>
                        </div>
                        
                        <a href="${event.registrationLink}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                            Register Now
                        </a>
                    </aside>
                </div>
            </div>
        </div>
    `;

    // Toggle views
    listView.classList.add('hidden');
    detailsView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Filtering Logic
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const categoryValue = categoryFilter.value;
    const locationValue = locationFilter.value;

    currentFilteredEvents = events.filter(event => {
        // Search matches title, location, or description
        const matchesSearch = 
            event.title.toLowerCase().includes(searchTerm) || 
            event.location.toLowerCase().includes(searchTerm) ||
            event.shortDescription.toLowerCase().includes(searchTerm);
            
        // Category match
        const matchesCategory = categoryValue === 'All' || event.category === categoryValue;
        
        // Location match
        const matchesLocation = locationValue === 'All' || event.location === locationValue;

        return matchesSearch && matchesCategory && matchesLocation;
    });

    renderEvents(currentFilteredEvents);
}

// Event Listeners
function setupEventListeners() {
    searchInput.addEventListener('input', applyFilters);
    categoryFilter.addEventListener('change', applyFilters);
    locationFilter.addEventListener('change', applyFilters);
    
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        categoryFilter.value = 'All';
        locationFilter.value = 'All';
        applyFilters();
    });

    backBtn.addEventListener('click', () => {
        detailsView.classList.add('hidden');
        listView.classList.remove('hidden');
    });

    themeToggleBtn.addEventListener('click', toggleTheme);
}

// Light / Dark Mode Logic
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    
    // Update icon
    const icon = themeToggleBtn.querySelector('i');
    if (isDark) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }

    // Save preference
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function checkSavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    
    // Check OS preference if no saved preference
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
        themeToggleBtn.querySelector('i').classList.replace('fa-moon', 'fa-sun');
    }
}

// Start app
document.addEventListener('DOMContentLoaded', init);
