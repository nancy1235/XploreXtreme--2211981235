// Check if user is admin
document.addEventListener('DOMContentLoaded', async function() {
    if (!authAPI.isAuthenticated()) {
        window.location.href = 'login-signup.html';
        return;
    }

    try {
        const user = await authAPI.getCurrentUser();
        if (user.role !== 'ADMIN') {
            uiHelpers.showError('Access denied. Admin only.');
            setTimeout(() => window.location.href = 'user-dashboard.html', 2000);
            return;
        }

        document.getElementById('admin-name').textContent = user.name;
        document.getElementById('admin-email').textContent = user.email;

        // Load initial data
        loadDashboardStats();
        loadRecentBookings();
    } catch (error) {
        console.error('Error loading admin data:', error);
        uiHelpers.showError('Failed to load admin data');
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
        case 'dashboard':
            loadDashboardStats();
            loadRecentBookings();
            break;
        case 'activities':
            loadActivities();
            break;
        case 'bookings':
            loadAllBookings();
            break;
        case 'testimonials':
            loadTestimonials();
            break;
        case 'users':
            loadUsers();
            break;
    }
}

// Dashboard Stats
async function loadDashboardStats() {
    try {
        const [activities, bookings, testimonials] = await Promise.all([
            activitiesAPI.getAll(),
            bookingsAPI.getAll(),
            testimonialsAPI.getAll(false)
        ]);

        document.getElementById('total-activities').textContent = activities.length;
        document.getElementById('total-bookings').textContent = bookings.length;
        document.getElementById('pending-testimonials').textContent = 
            testimonials.filter(t => !t.isApproved).length;

        const totalRevenue = bookings
            .filter(b => b.status !== 'CANCELLED')
            .reduce((sum, b) => sum + Number(b.totalAmount), 0);
        document.getElementById('total-revenue').textContent = uiHelpers.formatPrice(totalRevenue);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Recent Bookings
async function loadRecentBookings() {
    try {
        const bookings = await bookingsAPI.getAll();
        const recentBookings = bookings.slice(0, 5);
        
        const tbody = document.getElementById('recent-bookings-table');
        tbody.innerHTML = recentBookings.map(booking => `
            <tr>
                <td>#${booking.id}</td>
                <td>${booking.user?.name || 'N/A'}</td>
                <td>${booking.activity?.title || 'N/A'}</td>
                <td>${uiHelpers.formatDate(booking.bookingDate)}</td>
                <td>${uiHelpers.formatPrice(booking.totalAmount)}</td>
                <td><span class="status-badge bg-${getStatusColor(booking.status)}">${booking.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent bookings:', error);
    }
}

// Activities Management
async function loadActivities() {
    try {
        const activities = await activitiesAPI.getAll();
        
        const tbody = document.getElementById('activities-table');
        tbody.innerHTML = activities.map(activity => `
            <tr>
                <td>#${activity.id}</td>
                <td>${activity.title}</td>
                <td><span class="badge bg-info">${formatCategory(activity.category)}</span></td>
                <td>${uiHelpers.formatPrice(activity.price)}</td>
                <td>${activity.duration}</td>
                <td>${activity.location}</td>
                <td><span class="badge bg-${activity.isActive ? 'success' : 'secondary'}">${activity.isActive ? 'Active' : 'Inactive'}</span></td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="editActivity(${activity.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteActivity(${activity.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading activities:', error);
    }
}

function openActivityModal(activityId = null) {
    const modal = new bootstrap.Modal(document.getElementById('activityModal'));
    const form = document.getElementById('activity-form');
    form.reset();
    
    if (activityId) {
        document.getElementById('activityModalTitle').textContent = 'Edit Activity';
        loadActivityData(activityId);
    } else {
        document.getElementById('activityModalTitle').textContent = 'Add New Activity';
        document.getElementById('activity-id').value = '';
    }
    
    modal.show();
}

async function loadActivityData(id) {
    try {
        const activity = await activitiesAPI.getById(id);
        document.getElementById('activity-id').value = activity.id;
        document.getElementById('activity-title').value = activity.title;
        document.getElementById('activity-description').value = activity.description;
        document.getElementById('activity-category').value = activity.category;
        document.getElementById('activity-price').value = activity.price;
        document.getElementById('activity-duration').value = activity.duration;
        document.getElementById('activity-location').value = activity.location;
        document.getElementById('activity-imageUrl').value = activity.imageUrl;
        document.getElementById('activity-isActive').value = activity.isActive.toString();
    } catch (error) {
        console.error('Error loading activity:', error);
        uiHelpers.showError('Failed to load activity data');
    }
}

async function saveActivity() {
    const id = document.getElementById('activity-id').value;
    const data = {
        title: document.getElementById('activity-title').value,
        description: document.getElementById('activity-description').value,
        category: document.getElementById('activity-category').value,
        price: Number(document.getElementById('activity-price').value),
        duration: document.getElementById('activity-duration').value,
        location: document.getElementById('activity-location').value,
        imageUrl: document.getElementById('activity-imageUrl').value,
        isActive: document.getElementById('activity-isActive').value === 'true'
    };

    try {
        if (id) {
            await activitiesAPI.update(id, data);
            uiHelpers.showSuccess('Activity updated successfully!');
        } else {
            await activitiesAPI.create(data);
            uiHelpers.showSuccess('Activity created successfully!');
        }
        
        bootstrap.Modal.getInstance(document.getElementById('activityModal')).hide();
        loadActivities();
    } catch (error) {
        console.error('Error saving activity:', error);
        uiHelpers.showError('Failed to save activity');
    }
}

async function editActivity(id) {
    openActivityModal(id);
}

async function deleteActivity(id) {
    if (!confirm('Are you sure you want to delete this activity?')) return;
    
    try {
        await activitiesAPI.delete(id);
        uiHelpers.showSuccess('Activity deleted successfully!');
        loadActivities();
    } catch (error) {
        console.error('Error deleting activity:', error);
        uiHelpers.showError('Failed to delete activity');
    }
}

// Bookings Management
async function loadAllBookings() {
    try {
        const bookings = await bookingsAPI.getAll();
        
        const tbody = document.getElementById('bookings-table');
        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>#${booking.id}</td>
                <td>${booking.user?.name || 'N/A'}</td>
                <td>${booking.activity?.title || 'N/A'}</td>
                <td>${uiHelpers.formatDate(booking.bookingDate)}</td>
                <td>${booking.participants}</td>
                <td>${uiHelpers.formatPrice(booking.totalAmount)}</td>
                <td><span class="status-badge bg-${getStatusColor(booking.status)}">${booking.status}</span></td>
                <td class="table-actions">
                    <select class="form-select form-select-sm" onchange="updateBookingStatus(${booking.id}, this.value)">
                        <option value="">Change Status</option>
                        <option value="PENDING" ${booking.status === 'PENDING' ? 'selected' : ''}>Pending</option>
                        <option value="CONFIRMED" ${booking.status === 'CONFIRMED' ? 'selected' : ''}>Confirmed</option>
                        <option value="COMPLETED" ${booking.status === 'COMPLETED' ? 'selected' : ''}>Completed</option>
                        <option value="CANCELLED" ${booking.status === 'CANCELLED' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

async function updateBookingStatus(id, status) {
    if (!status) return;
    
    try {
        await bookingsAPI.update(id, { status });
        uiHelpers.showSuccess('Booking status updated!');
        loadAllBookings();
        loadDashboardStats();
    } catch (error) {
        console.error('Error updating booking:', error);
        uiHelpers.showError('Failed to update booking status');
    }
}

// Testimonials Management
async function loadTestimonials() {
    try {
        const testimonials = await testimonialsAPI.getAll(false);
        
        const tbody = document.getElementById('testimonials-table');
        tbody.innerHTML = testimonials.map(testimonial => `
            <tr>
                <td>#${testimonial.id}</td>
                <td>${testimonial.user?.name || 'N/A'}</td>
                <td>${testimonial.activity?.title || 'N/A'}</td>
                <td>${'⭐'.repeat(testimonial.rating)}</td>
                <td>${testimonial.comment.substring(0, 50)}...</td>
                <td><span class="badge bg-${testimonial.isApproved ? 'success' : 'warning'}">${testimonial.isApproved ? 'Approved' : 'Pending'}</span></td>
                <td class="table-actions">
                    ${!testimonial.isApproved ? `
                        <button class="btn btn-sm btn-success" onclick="approveTestimonial(${testimonial.id})">
                            <i class="fas fa-check"></i> Approve
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-danger" onclick="deleteTestimonial(${testimonial.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading testimonials:', error);
    }
}

async function approveTestimonial(id) {
    try {
        await testimonialsAPI.approve(id);
        uiHelpers.showSuccess('Testimonial approved!');
        loadTestimonials();
        loadDashboardStats();
    } catch (error) {
        console.error('Error approving testimonial:', error);
        uiHelpers.showError('Failed to approve testimonial');
    }
}

async function deleteTestimonial(id) {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    
    try {
        await testimonialsAPI.delete(id);
        uiHelpers.showSuccess('Testimonial deleted!');
        loadTestimonials();
    } catch (error) {
        console.error('Error deleting testimonial:', error);
        uiHelpers.showError('Failed to delete testimonial');
    }
}

// Users Management (placeholder - you'll need to create users API endpoint)
async function loadUsers() {
    const tbody = document.getElementById('users-table');
    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center">User management feature coming soon...</td>
        </tr>
    `;
}

// Utility Functions
function getStatusColor(status) {
    const colors = {
        PENDING: 'warning',
        CONFIRMED: 'info',
        COMPLETED: 'success',
        CANCELLED: 'danger'
    };
    return colors[status] || 'secondary';
}

function formatCategory(category) {
    return category.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
}

function logout() {
    authAPI.logout();
    window.location.href = 'login-signup.html';
}
