// Load and display all activities
let allActivities = [];
let filteredActivities = [];

// Category mapping
const categoryNames = {
  ADVENTURE: 'Adventure',
  WATER_SPORTS: 'Water Sports',
  OUTDOOR: 'Outdoor',
  EXTREME: 'Extreme',
};

// Load activities on page load
async function loadActivities() {
  try {
    showLoading();
    allActivities = await activitiesAPI.getAll(null, true); // Only active activities
    filteredActivities = [...allActivities];
    displayActivities(filteredActivities);
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Error loading activities:', error);
    uiHelpers.showError(error);
  }
}

// Display activities in grid
function displayActivities(activities) {
  const container = document.getElementById('activities-container');
  
  if (!container) return;

  if (activities.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <h4 class="text-muted">No activities found</h4>
        <p>Try adjusting your filters or check back later!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = activities.map(activity => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="card activity-card h-100 shadow-sm border-0">
        <img src="${activity.imageUrl}" class="card-img-top activity-image" alt="${activity.title}">
        <div class="position-absolute top-0 end-0 m-3">
          <span class="badge bg-success">${categoryNames[activity.category] || activity.category}</span>
        </div>
        <div class="card-body d-flex flex-column">
          <h5 class="card-title fw-bold">${activity.title}</h5>
          <p class="card-text text-muted flex-grow-1">${activity.description}</p>
          <div class="mb-3">
            <div class="d-flex align-items-center mb-2">
              <i class="fas fa-map-marker-alt text-success me-2"></i>
              <small>${activity.location}</small>
            </div>
            <div class="d-flex align-items-center">
              <i class="fas fa-clock text-success me-2"></i>
              <small>${activity.duration}</small>
            </div>
          </div>
          <div class="d-flex justify-content-between align-items-center">
            <h4 class="text-success mb-0">${uiHelpers.formatPrice(activity.price)}</h4>
            <button onclick="viewActivity(${activity.id})" class="btn btn-success btn-sm">
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Filter activities by category
function filterByCategory(category) {
  if (category === 'ALL') {
    filteredActivities = [...allActivities];
  } else {
    filteredActivities = allActivities.filter(a => a.category === category);
  }
  displayActivities(filteredActivities);
  
  // Update active button
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
}

// Search activities
function searchActivities(query) {
  const searchTerm = query.toLowerCase();
  filteredActivities = allActivities.filter(activity => 
    activity.title.toLowerCase().includes(searchTerm) ||
    activity.description.toLowerCase().includes(searchTerm) ||
    activity.location.toLowerCase().includes(searchTerm)
  );
  displayActivities(filteredActivities);
}

// View single activity (redirect to details page)
function viewActivity(id) {
  window.location.href = `single-activity-page.html?id=${id}`;
}

// Show loading spinner
function showLoading() {
  const container = document.getElementById('activities-container');
  if (container) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-success" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading activities...</p>
      </div>
    `;
  }
}

// Hide loading spinner
function hideLoading() {
  // Loading is replaced by actual content
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  loadActivities();
  
  // Setup search
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchActivities(e.target.value);
    });
  }
});
