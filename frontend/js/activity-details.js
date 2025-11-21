// Get activity ID from URL
const urlParams = new URLSearchParams(window.location.search);
const activityId = parseInt(urlParams.get('id'));

let currentActivity = null;

// Load activity details
async function loadActivityDetails() {
  if (!activityId) {
    uiHelpers.showError({ message: 'Invalid activity ID' });
    setTimeout(() => window.location.href = 'offer.html', 2000);
    return;
  }

  try {
    showLoading();
    currentActivity = await activitiesAPI.getById(activityId);
    displayActivityDetails(currentActivity);
    loadTestimonials(activityId);
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Error loading activity:', error);
    uiHelpers.showError(error);
  }
}

// Display activity details
function displayActivityDetails(activity) {
  // Update page title
  document.title = `${activity.title} | XploreXtreme`;

  // Main image
  const mainImage = document.getElementById('activity-main-image');
  if (mainImage) {
    mainImage.src = activity.imageUrl;
    mainImage.alt = activity.title;
  }

  // Activity title
  const titleElement = document.getElementById('activity-title');
  if (titleElement) titleElement.textContent = activity.title;

  // Activity description
  const descElement = document.getElementById('activity-description');
  if (descElement) descElement.textContent = activity.description;

  // Activity details
  const locationElement = document.getElementById('activity-location');
  if (locationElement) locationElement.textContent = activity.location;

  const durationElement = document.getElementById('activity-duration');
  if (durationElement) durationElement.textContent = activity.duration;

  const categoryElement = document.getElementById('activity-category');
  if (categoryElement) categoryElement.textContent = activity.category;

  const priceElement = document.getElementById('activity-price');
  if (priceElement) priceElement.textContent = uiHelpers.formatPrice(activity.price);

  // Store price for booking calculation
  window.activityPrice = parseFloat(activity.price);
}

// Load testimonials for this activity
async function loadTestimonials(activityId) {
  try {
    const testimonials = await testimonialsAPI.getByActivity(activityId);
    displayTestimonials(testimonials);
  } catch (error) {
    console.error('Error loading testimonials:', error);
  }
}

// Display testimonials
function displayTestimonials(testimonials) {
  const container = document.getElementById('testimonials-container');
  
  if (!container) return;

  if (testimonials.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-4">
        <p class="text-muted">No reviews yet. Be the first to review!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = testimonials.map(testimonial => `
    <div class="col-md-6 mb-4">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-body">
          <div class="d-flex align-items-center mb-3">
            <div class="flex-grow-1">
              <h6 class="mb-0">${testimonial.user?.name || 'Anonymous'}</h6>
              <small class="text-muted">${uiHelpers.formatDate(testimonial.createdAt)}</small>
            </div>
            <div class="rating">
              ${generateStars(testimonial.rating)}
            </div>
          </div>
          <p class="card-text">${testimonial.comment}</p>
        </div>
      </div>
    </div>
  `).join('');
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

// Handle booking form submission
async function handleBooking(event) {
  event.preventDefault();

  if (!authAPI.isAuthenticated()) {
    uiHelpers.showError({ message: 'Please login to book this activity' });
    setTimeout(() => window.location.href = 'login-signup.html', 1500);
    return;
  }

  const bookingDate = document.getElementById('booking-date').value;
  const participants = parseInt(document.getElementById('participants').value);

  if (!bookingDate || !participants) {
    uiHelpers.showError({ message: 'Please fill all booking details' });
    return;
  }

  try {
    const bookingData = {
      activityId: activityId,
      bookingDate: new Date(bookingDate).toISOString(),
      participants: participants,
    };

    const result = await bookingsAPI.create(bookingData);
    
    uiHelpers.showSuccess('Booking created successfully! Redirecting to your bookings...');
    
    // Reset form
    event.target.reset();
    
    // Redirect to bookings page after 2 seconds
    setTimeout(() => {
      window.location.href = 'my-bookings.html';
    }, 2000);
    
  } catch (error) {
    console.error('Booking error:', error);
    uiHelpers.showError(error);
  }
}

// Calculate and display total price
function updateTotalPrice() {
  const participants = parseInt(document.getElementById('participants').value) || 1;
  const totalPrice = window.activityPrice * participants;
  
  const totalElement = document.getElementById('total-price');
  if (totalElement) {
    totalElement.textContent = uiHelpers.formatPrice(totalPrice);
  }
}

// Show loading
function showLoading() {
  const mainContent = document.getElementById('activity-content');
  if (mainContent) {
    mainContent.innerHTML = `
      <div class="text-center py-5">
        <div class="spinner-border text-success" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading activity details...</p>
      </div>
    `;
  }
}

function hideLoading() {
  // Content is replaced
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  loadActivityDetails();

  // Setup booking form
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', handleBooking);
  }

  // Setup participants change event
  const participantsInput = document.getElementById('participants');
  if (participantsInput) {
    participantsInput.addEventListener('change', updateTotalPrice);
  }
});
