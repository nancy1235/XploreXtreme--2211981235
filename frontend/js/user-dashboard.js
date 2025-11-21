// Check if user is authenticated
let currentUser = null;
let allBookings = [];

document.addEventListener('DOMContentLoaded', async function() {
    if (!authAPI.isAuthenticated()) {
        window.location.href = 'login-signup.html';
        return;
    }

    try {
        currentUser = await authAPI.getCurrentUser();
        
        // Redirect admin to admin dashboard
        if (currentUser.role === 'ADMIN') {
            window.location.href = 'admin-dashboard.html';
            return;
        }

        document.getElementById('user-name').textContent = currentUser.name;
        document.getElementById('user-email').textContent = currentUser.email;
        document.getElementById('welcome-name').textContent = currentUser.name;

        // Load initial data
        loadOverviewData();
    } catch (error) {
        console.error('Error loading user data:', error);
        uiHelpers.showError('Failed to load user data');
    }
});

// Navigation
function showSection(section) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    
    // Remove active class from all nav links
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(`${section}-section`).style.display = 'block';
    
    // Add active class to clicked nav link
    event.target.classList.add('active');
    
    // Load section data
    switch(section) {
        case 'overview':
            loadOverviewData();
            break;
        case 'my-bookings':
            loadMyBookings();
            break;
        case 'browse-activities':
            loadActivities();
            break;
        case 'my-reviews':
            loadMyReviews();
            break;
        case 'profile':
            loadProfile();
            break;
    }
}

// Overview Section
async function loadOverviewData() {
    try {
        const bookings = await bookingsAPI.getAll();
        allBookings = bookings;

        // Update stats
        document.getElementById('total-bookings-count').textContent = bookings.length;
        document.getElementById('completed-bookings-count').textContent = 
            bookings.filter(b => b.status === 'COMPLETED').length;
        document.getElementById('pending-bookings-count').textContent = 
            bookings.filter(b => b.status === 'PENDING').length;

        const totalSpent = bookings
            .filter(b => b.status !== 'CANCELLED')
            .reduce((sum, b) => sum + Number(b.totalAmount), 0);
        document.getElementById('total-spent').textContent = uiHelpers.formatPrice(totalSpent);

        // Load upcoming bookings
        const upcoming = bookings.filter(b => 
            (b.status === 'PENDING' || b.status === 'CONFIRMED') &&
            new Date(b.bookingDate) >= new Date()
        ).slice(0, 3);

        const upcomingContainer = document.getElementById('upcoming-bookings');
        if (upcoming.length === 0) {
            upcomingContainer.innerHTML = '<div class="col-12 text-center"><p class="text-muted">No upcoming bookings</p></div>';
        } else {
            upcomingContainer.innerHTML = upcoming.map(booking => createBookingCard(booking)).join('');
        }
    } catch (error) {
        console.error('Error loading overview:', error);
        uiHelpers.showError('Failed to load overview data');
    }
}

// My Bookings Section
async function loadMyBookings() {
    try {
        const bookings = await bookingsAPI.getAll();
        allBookings = bookings;
        displayBookings(bookings);
    } catch (error) {
        console.error('Error loading bookings:', error);
        uiHelpers.showError('Failed to load bookings');
    }
}

function filterBookings(status) {
    // Update active tab
    document.querySelectorAll('.nav-tabs .nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');

    // Filter bookings
    const filtered = status === 'ALL' 
        ? allBookings 
        : allBookings.filter(b => b.status === status);
    
    displayBookings(filtered);
}

function displayBookings(bookings) {
    const container = document.getElementById('all-bookings');
    
    if (bookings.length === 0) {
        container.innerHTML = '<div class="col-12 text-center"><p class="text-muted">No bookings found</p></div>';
        return;
    }

    container.innerHTML = bookings.map(booking => createBookingCard(booking, true)).join('');
}

function createBookingCard(booking, showActions = false) {
    const statusColors = {
        PENDING: 'warning',
        CONFIRMED: 'info',
        COMPLETED: 'success',
        CANCELLED: 'danger'
    };

    return `
        <div class="col-md-6 col-lg-4">
            <div class="card booking-card shadow-sm">
                <img src="${booking.activity?.imageUrl || 'https://via.placeholder.com/400x200'}" 
                     class="card-img-top booking-image" alt="${booking.activity?.title}">
                <div class="card-body">
                    <h5 class="card-title">${booking.activity?.title || 'Activity'}</h5>
                    <p class="card-text">
                        <i class="fas fa-calendar me-2"></i>${uiHelpers.formatDate(booking.bookingDate)}<br>
                        <i class="fas fa-users me-2"></i>${booking.participants} Participant(s)<br>
                        <i class="fas fa-map-marker-alt me-2"></i>${booking.activity?.location || 'N/A'}
                    </p>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="h5 mb-0">${uiHelpers.formatPrice(booking.totalAmount)}</span>
                        <span class="status-badge bg-${statusColors[booking.status]} text-white">${booking.status}</span>
                    </div>
                    ${showActions ? `
                        <div class="d-grid gap-2">
                            ${booking.status === 'PENDING' ? `
                                <button class="btn btn-danger btn-sm" onclick="cancelBooking(${booking.id})">
                                    <i class="fas fa-times me-2"></i>Cancel Booking
                                </button>
                            ` : ''}
                            ${booking.status === 'COMPLETED' ? `
                                <button class="btn btn-primary btn-sm" onclick="openReviewModal(${booking.activityId}, ${booking.id})">
                                    <i class="fas fa-star me-2"></i>Write Review
                                </button>
                            ` : ''}
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

async function cancelBooking(id) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
        await bookingsAPI.update(id, { status: 'CANCELLED' });
        uiHelpers.showSuccess('Booking cancelled successfully!');
        loadMyBookings();
        loadOverviewData();
    } catch (error) {
        console.error('Error cancelling booking:', error);
        uiHelpers.showError('Failed to cancel booking');
    }
}

// Browse Activities Section
async function loadActivities() {
    try {
        const category = document.getElementById('filter-category')?.value || '';
        const activities = await activitiesAPI.getAll(category, true);
        
        const container = document.getElementById('activities-list');
        container.innerHTML = activities.map(activity => `
            <div class="col-md-6 col-lg-4">
                <div class="card booking-card shadow-sm">
                    <img src="${activity.imageUrl}" class="card-img-top booking-image" alt="${activity.title}">
                    <div class="card-body">
                        <span class="badge bg-info mb-2">${formatCategory(activity.category)}</span>
                        <h5 class="card-title">${activity.title}</h5>
                        <p class="card-text text-truncate">${activity.description}</p>
                        <p class="card-text">
                            <i class="fas fa-clock me-2"></i>${activity.duration}<br>
                            <i class="fas fa-map-marker-alt me-2"></i>${activity.location}
                        </p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="h5 mb-0">${uiHelpers.formatPrice(activity.price)}</span>
                            <a href="single-activity-page.html?id=${activity.id}" class="btn btn-success btn-sm">
                                Book Now
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Add search functionality
        const searchInput = document.getElementById('search-activities');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                const cards = container.querySelectorAll('.col-md-6');
                cards.forEach(card => {
                    const text = card.textContent.toLowerCase();
                    card.style.display = text.includes(query) ? 'block' : 'none';
                });
            });
        }
    } catch (error) {
        console.error('Error loading activities:', error);
        uiHelpers.showError('Failed to load activities');
    }
}

// My Reviews Section
async function loadMyReviews() {
    try {
        const testimonials = await testimonialsAPI.getAll(false);
        const myReviews = testimonials.filter(t => t.userId === currentUser.id);

        const container = document.getElementById('reviews-list');
        if (myReviews.length === 0) {
            container.innerHTML = '<p class="text-muted">You haven\'t written any reviews yet.</p>';
            return;
        }

        container.innerHTML = myReviews.map(review => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between">
                        <h5 class="card-title">${review.activity?.title || 'Activity'}</h5>
                        <span class="badge bg-${review.isApproved ? 'success' : 'warning'}">
                            ${review.isApproved ? 'Approved' : 'Pending Approval'}
                        </span>
                    </div>
                    <div class="mb-2">
                        ${'⭐'.repeat(review.rating)}
                    </div>
                    <p class="card-text">${review.comment}</p>
                    <small class="text-muted">${uiHelpers.formatDate(review.createdAt)}</small>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading reviews:', error);
        uiHelpers.showError('Failed to load reviews');
    }
}

function openReviewModal(activityId, bookingId) {
    document.getElementById('review-activity-id').value = activityId;
    document.getElementById('review-booking-id').value = bookingId;
    document.getElementById('review-form').reset();
    
    const modal = new bootstrap.Modal(document.getElementById('reviewModal'));
    modal.show();
}

async function submitReview() {
    const activityId = parseInt(document.getElementById('review-activity-id').value);
    const rating = parseInt(document.getElementById('review-rating').value);
    const comment = document.getElementById('review-comment').value;

    if (!rating || !comment) {
        uiHelpers.showError('Please fill in all fields');
        return;
    }

    try {
        await testimonialsAPI.create({ activityId, rating, comment });
        uiHelpers.showSuccess('Review submitted successfully! It will be visible after admin approval.');
        
        bootstrap.Modal.getInstance(document.getElementById('reviewModal')).hide();
        loadMyReviews();
    } catch (error) {
        console.error('Error submitting review:', error);
        uiHelpers.showError(error.response?.data?.message || 'Failed to submit review');
    }
}

// Profile Section
function loadProfile() {
    document.getElementById('profile-name').value = currentUser.name;
    document.getElementById('profile-email').value = currentUser.email;
}

// Utility Functions
function formatCategory(category) {
    return category.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
}

function logout() {
    authAPI.logout();
    window.location.href = 'login-signup.html';
}
