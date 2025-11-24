// Unused modal-related functions removed
// Check if user is admin
document.addEventListener('DOMContentLoaded', async function() {
    if (!authAPI.isAuthenticated()) {
        window.location.href = 'login-signup.html';
        return;
    }

    try {
        const user = await authAPI.getCurrentUser();
        const role = (user.role || '').toUpperCase();
        if (role !== 'ADMIN') {
            uiHelpers.showError('Access denied. Admin only.');
            setTimeout(() => window.location.href = 'user-dashboard.html', 2000);
            return;
        }
        const nameEl = document.getElementById('admin-name');
        const emailEl = document.getElementById('admin-email');
        if (nameEl) nameEl.textContent = user.name;
        if (emailEl) emailEl.textContent = user.email;

        // Load initial dashboard by calling unified section loader
        showSection('dashboard');
    } catch (error) {
        console.error('Error loading admin data:', error);
        uiHelpers.showError('Failed to load admin data');
    }
});

// Navigation
function showSection(section, evt) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    
    // Remove active class from all nav links
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(`${section}-section`).style.display = 'block';
    
    // Add active class to clicked nav link
    if (evt && evt.target) {
        evt.target.classList.add('active');
    }
    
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

async function editActivity(id) {
    // Redirect to full-page edit form
    window.location.href = `create-activity.html?id=${id}`;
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

// Dashboard Stats
async function loadDashboardStats() {
    try {
        const [activities, bookings, testimonials] = await Promise.all([
            activitiesAPI.getAll(),
            bookingsAPI.getAll(),
            testimonialsAPI.getAll(false)
        ]);

        const totalActivitiesEl = document.getElementById('total-activities');
        const totalBookingsEl = document.getElementById('total-bookings');
        const pendingTestimonialsEl = document.getElementById('pending-testimonials');
        const totalRevenueEl = document.getElementById('total-revenue');

        const pendingCount = testimonials.filter(t => !t.isApproved).length;
        const revenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

        if (totalActivitiesEl) totalActivitiesEl.textContent = activities.length;
        if (totalBookingsEl) totalBookingsEl.textContent = bookings.length;
        if (pendingTestimonialsEl) pendingTestimonialsEl.textContent = pendingCount;
        if (totalRevenueEl) totalRevenueEl.textContent = '₹' + revenue.toLocaleString('en-IN');
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        uiHelpers.showError('Failed to load dashboard stats');
    }
}

async function loadRecentBookings() {
    try {
        const bookings = await bookingsAPI.getAll();
        const recent = bookings.slice(0, 5); // show first 5 (could sort by date if available)
        const tbody = document.getElementById('recent-bookings-table');
        if (!tbody) return;
        if (!recent.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No bookings yet</td></tr>';
            return;
        }
        tbody.innerHTML = recent.map(b => `
            <tr>
                <td>#${b.id}</td>
                <td>${b.user?.name || 'N/A'}</td>
                <td>${b.activity?.title || 'N/A'}</td>
                <td>${uiHelpers.formatDate(b.bookingDate)}</td>
                <td>${uiHelpers.formatPrice(b.totalAmount || 0)}</td>
                <td><span class="status-badge bg-${getStatusColor(b.status)}">${b.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent bookings:', error);
        uiHelpers.showError('Failed to load recent bookings');
    }
}
