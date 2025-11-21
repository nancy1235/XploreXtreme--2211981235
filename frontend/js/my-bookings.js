// My Bookings Page Script
let userBookings = [];

// Load user's bookings
async function loadMyBookings() {
  if (!authAPI.isAuthenticated()) {
    window.location.href = 'login-signup.html';
    return;
  }

  try {
    showLoading();
    userBookings = await bookingsAPI.getAll();
    displayBookings(userBookings);
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Error loading bookings:', error);
    uiHelpers.showError(error);
  }
}

// Display bookings
function displayBookings(bookings) {
  const container = document.getElementById('bookings-container');
  
  if (!container) return;

  if (bookings.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fas fa-calendar-times fa-4x text-muted mb-3"></i>
        <h4 class="text-muted">No bookings yet</h4>
        <p>Start exploring and book your first adventure!</p>
        <a href="offer.html" class="btn btn-success mt-3">Browse Activities</a>
      </div>
    `;
    return;
  }

  container.innerHTML = bookings.map(booking => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="card booking-card h-100 shadow-sm border-0">
        <img src="${booking.activity?.imageUrl || 'images/placeholder.jpg'}" 
             class="card-img-top booking-image" 
             alt="${booking.activity?.title || 'Activity'}">
        <div class="position-absolute top-0 end-0 m-3">
          <span class="badge bg-${getStatusBadgeClass(booking.status)}">${booking.status}</span>
        </div>
        <div class="card-body">
          <h5 class="card-title fw-bold">${booking.activity?.title || 'Unknown Activity'}</h5>
          <div class="booking-details mb-3">
            <div class="d-flex align-items-center mb-2">
              <i class="fas fa-calendar text-success me-2"></i>
              <small>${uiHelpers.formatDate(booking.bookingDate)}</small>
            </div>
            <div class="d-flex align-items-center mb-2">
              <i class="fas fa-users text-success me-2"></i>
              <small>${booking.participants} participant${booking.participants > 1 ? 's' : ''}</small>
            </div>
            <div class="d-flex align-items-center mb-2">
              <i class="fas fa-map-marker-alt text-success me-2"></i>
              <small>${booking.activity?.location || 'Unknown'}</small>
            </div>
          </div>
          <div class="d-flex justify-content-between align-items-center">
            <h4 class="text-success mb-0">${uiHelpers.formatPrice(booking.totalAmount)}</h4>
            <div class="btn-group btn-group-sm">
              ${booking.status === 'PENDING' ? `
                <button onclick="cancelBooking(${booking.id})" class="btn btn-outline-danger btn-sm">
                  <i class="fas fa-times"></i> Cancel
                </button>
              ` : ''}
              ${booking.status === 'COMPLETED' ? `
                <button onclick="writeReview(${booking.id}, ${booking.activityId})" 
                        class="btn btn-success btn-sm">
                  <i class="fas fa-star"></i> Review
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Get badge class based on status
function getStatusBadgeClass(status) {
  const statusClasses = {
    PENDING: 'warning',
    CONFIRMED: 'info',
    COMPLETED: 'success',
    CANCELLED: 'danger',
  };
  return statusClasses[status] || 'secondary';
}

// Cancel booking
async function cancelBooking(bookingId) {
  if (!confirm('Are you sure you want to cancel this booking?')) {
    return;
  }

  try {
    await bookingsAPI.update(bookingId, { status: 'CANCELLED' });
    uiHelpers.showSuccess('Booking cancelled successfully');
    loadMyBookings(); // Reload bookings
  } catch (error) {
    console.error('Error cancelling booking:', error);
    uiHelpers.showError(error);
  }
}

// Write review for completed booking
function writeReview(bookingId, activityId) {
  // Store activity ID and show review modal
  window.currentReviewActivityId = activityId;
  const modal = new bootstrap.Modal(document.getElementById('reviewModal'));
  modal.show();
}

// Submit review
async function submitReview(event) {
  event.preventDefault();

  const rating = parseInt(document.getElementById('review-rating').value);
  const comment = document.getElementById('review-comment').value;

  if (!rating || !comment) {
    uiHelpers.showError({ message: 'Please provide both rating and comment' });
    return;
  }

  try {
    const reviewData = {
      activityId: window.currentReviewActivityId,
      rating: rating,
      comment: comment,
    };

    await testimonialsAPI.create(reviewData);
    
    uiHelpers.showSuccess('Review submitted successfully! It will be visible after approval.');
    
    // Close modal and reset form
    const modal = bootstrap.Modal.getInstance(document.getElementById('reviewModal'));
    modal.hide();
    event.target.reset();
    
  } catch (error) {
    console.error('Error submitting review:', error);
    uiHelpers.showError(error);
  }
}

// Show loading
function showLoading() {
  const container = document.getElementById('bookings-container');
  if (container) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-success" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading your bookings...</p>
      </div>
    `;
  }
}

function hideLoading() {
  // Content is replaced
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadMyBookings();

  // Setup review form
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', submitReview);
  }
});
