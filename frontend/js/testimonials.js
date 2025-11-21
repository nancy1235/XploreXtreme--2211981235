// Testimonials Page Script
let allTestimonials = [];

// Load all approved testimonials
async function loadAllTestimonials() {
  try {
    showLoading();
    allTestimonials = await testimonialsAPI.getAll(true); // Only approved
    displayAllTestimonials(allTestimonials);
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Error loading testimonials:', error);
    uiHelpers.showError(error);
  }
}

// Display all testimonials in grid
function displayAllTestimonials(testimonials) {
  const container = document.getElementById('all-testimonials-container');
  
  if (!container) return;

  if (testimonials.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <h4 class="text-muted">No testimonials available yet</h4>
        <p>Check back soon to read reviews from our adventurers!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = testimonials.map(testimonial => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="card testimonial-card h-100 shadow-sm border-0">
        <div class="card-body">
          <div class="d-flex align-items-center mb-3">
            <div class="avatar-circle bg-success text-white me-3">
              ${getInitials(testimonial.user?.name || 'Anonymous')}
            </div>
            <div class="flex-grow-1">
              <h6 class="mb-0 fw-bold">${testimonial.user?.name || 'Anonymous'}</h6>
              <small class="text-muted">${uiHelpers.formatDate(testimonial.createdAt)}</small>
            </div>
          </div>
          
          <div class="rating mb-3">
            ${generateStars(testimonial.rating)}
            <span class="ms-2 text-muted">${testimonial.rating}/5</span>
          </div>
          
          <p class="card-text mb-3">${testimonial.comment}</p>
          
          ${testimonial.activity ? `
            <div class="activity-info mt-auto">
              <small class="text-muted">
                <i class="fas fa-hiking text-success me-1"></i>
                ${testimonial.activity.title}
              </small>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// Get initials from name
function getInitials(name) {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

// Generate star rating HTML
function generateStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      stars += '<i class="fas fa-star text-warning"></i>';
    } else {
      stars += '<i class="far fa-star text-warning"></i>';
    }
  }
  return stars;
}

// Filter testimonials by rating
function filterByRating(minRating) {
  if (minRating === 0) {
    displayAllTestimonials(allTestimonials);
  } else {
    const filtered = allTestimonials.filter(t => t.rating >= minRating);
    displayAllTestimonials(filtered);
  }
}

// Show loading
function showLoading() {
  const container = document.getElementById('all-testimonials-container');
  if (container) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-success" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading testimonials...</p>
      </div>
    `;
  }
}

function hideLoading() {
  // Content is replaced
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadAllTestimonials();
});
