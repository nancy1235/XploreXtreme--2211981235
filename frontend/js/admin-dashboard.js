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
        case 'adventure-styles':
            loadAdventureStyles();
            break;
        case 'destinations':
            loadDestinations();
            break;
        case 'regions':
            loadRegions();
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
        const revenue = bookings.reduce((sum, b) => sum + parseFloat(b.totalAmount || 0), 0);

        if (totalActivitiesEl) totalActivitiesEl.textContent = activities.length;
        if (totalBookingsEl) totalBookingsEl.textContent = bookings.length;
        if (pendingTestimonialsEl) pendingTestimonialsEl.textContent = pendingCount;
        if (totalRevenueEl) totalRevenueEl.textContent = '₹' + revenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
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

// Adventure Styles Management
async function loadAdventureStyles() {
    try {
        const styles = await adventureStylesAPI.getAll(null); // Get all including inactive
        const tbody = document.getElementById('adventure-styles-table');
        
        if (!styles.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No adventure styles found</td></tr>';
            return;
        }
        
        tbody.innerHTML = styles.map(style => `
            <tr>
                <td>${style.order}</td>
                <td><strong>${style.title}</strong></td>
                <td><i class="${style.icon} fa-2x"></i></td>
                <td>${style.description.substring(0, 60)}...</td>
                <td><span class="badge bg-${style.isActive ? 'success' : 'secondary'}">${style.isActive ? 'Active' : 'Inactive'}</span></td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="editAdventureStyle(${style.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteAdventureStyle(${style.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading adventure styles:', error);
        uiHelpers.showError('Failed to load adventure styles');
    }
}

let editingStyleId = null;

function openAddStyleModal() {
    editingStyleId = null;
    document.getElementById('styleModalTitle').textContent = 'Add Adventure Style';
    document.getElementById('styleForm').reset();
    document.getElementById('style-id').value = '';
    document.getElementById('style-status').value = 'true';
    updateStylePreview();
    new bootstrap.Modal(document.getElementById('styleModal')).show();
}

async function editAdventureStyle(id) {
    try {
        const style = await adventureStylesAPI.getById(id);
        editingStyleId = id;
        
        document.getElementById('styleModalTitle').textContent = 'Edit Adventure Style';
        document.getElementById('style-id').value = style.id;
        document.getElementById('style-title').value = style.title;
        document.getElementById('style-description').value = style.description;
        document.getElementById('style-icon').value = style.icon;
        document.getElementById('style-gradient').value = style.gradient;
        document.getElementById('style-order').value = style.order;
        document.getElementById('style-status').value = style.isActive.toString();
        
        // Features are stored as JSON array
        const features = Array.isArray(style.features) ? style.features.join('\\n') : '';
        document.getElementById('style-features').value = features;
        
        updateStylePreview();
        new bootstrap.Modal(document.getElementById('styleModal')).show();
    } catch (error) {
        console.error('Error loading style:', error);
        uiHelpers.showError('Failed to load adventure style');
    }
}

async function deleteAdventureStyle(id) {
    if (!confirm('Are you sure you want to delete this adventure style?')) return;
    
    try {
        await adventureStylesAPI.delete(id);
        uiHelpers.showSuccess('Adventure style deleted successfully!');
        loadAdventureStyles();
    } catch (error) {
        console.error('Error deleting style:', error);
        uiHelpers.showError('Failed to delete adventure style');
    }
}

async function saveStyle() {
    const form = document.getElementById('styleForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const featuresText = document.getElementById('style-features').value;
    const features = featuresText.split('\\n').map(f => f.trim()).filter(f => f.length > 0);
    
    const styleData = {
        title: document.getElementById('style-title').value.trim(),
        description: document.getElementById('style-description').value.trim(),
        icon: document.getElementById('style-icon').value.trim(),
        gradient: document.getElementById('style-gradient').value.trim(),
        features: features,
        order: parseInt(document.getElementById('style-order').value),
        isActive: document.getElementById('style-status').value === 'true'
    };
    
    try {
        if (editingStyleId) {
            await adventureStylesAPI.update(editingStyleId, styleData);
            uiHelpers.showSuccess('Adventure style updated successfully!');
        } else {
            await adventureStylesAPI.create(styleData);
            uiHelpers.showSuccess('Adventure style created successfully!');
        }
        
        bootstrap.Modal.getInstance(document.getElementById('styleModal')).hide();
        loadAdventureStyles();
    } catch (error) {
        console.error('Error saving style:', error);
        uiHelpers.showError('Failed to save adventure style');
    }
}

function updateStylePreview() {
    const title = document.getElementById('style-title').value || 'Style Title';
    const description = document.getElementById('style-description').value || 'Description will appear here';
    const icon = document.getElementById('style-icon').value || 'fas fa-question';
    const gradient = document.getElementById('style-gradient').value || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    const featuresText = document.getElementById('style-features').value;
    const features = featuresText.split('\\n').map(f => f.trim()).filter(f => f.length > 0);
    
    document.getElementById('preview-title').textContent = title;
    document.getElementById('preview-description').textContent = description;
    document.getElementById('preview-icon').className = icon + ' fa-3x';
    document.getElementById('style-preview').querySelector('.card-body').style.background = gradient;
    
    const featuresList = document.getElementById('preview-features');
    if (features.length > 0) {
        featuresList.innerHTML = features.map(f => `<li><i class="fas fa-check me-2"></i>${f}</li>`).join('');
    } else {
        featuresList.innerHTML = '<li class="text-muted"><i>No features added yet</i></li>';
    }
}

// Add event listeners for live preview
document.addEventListener('DOMContentLoaded', function() {
    const previewFields = ['style-title', 'style-description', 'style-icon', 'style-gradient', 'style-features'];
    previewFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateStylePreview);
        }
    });
});


// Destination Categories Management
let currentDestinationFilter = 'ALL';

async function loadDestinations(filterType = null) {
    const type = filterType || currentDestinationFilter;
    try {
        const destinations = await destinationCategoriesAPI.getAll(
            type === 'ALL' ? null : type,
            null // Get all including inactive
        );
        const tbody = document.getElementById('destinations-table');
        
        if (!destinations.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No destination categories found</td></tr>';
            return;
        }
        
        tbody.innerHTML = destinations.map(dest => `
            <tr>
                <td><span class="badge bg-info">${formatDestinationType(dest.type)}</span></td>
                <td>${dest.order}</td>
                <td><strong>${dest.title}</strong></td>
                <td>${dest.description}</td>
                <td><span class="badge bg-${dest.isActive ? 'success' : 'secondary'}">${dest.isActive ? 'Active' : 'Inactive'}</span></td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="editDestination(${dest.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteDestination(${dest.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading destinations:', error);
        uiHelpers.showError('Failed to load destination categories');
    }
}

function filterDestinations(type) {
    currentDestinationFilter = type;
    // Update button states
    document.querySelectorAll('#destinations-section .btn-group button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    loadDestinations(type);
}

let editingDestinationId = null;

function openAddDestinationModal() {
    editingDestinationId = null;
    document.getElementById('destinationModalTitle').textContent = 'Add Destination Category';
    document.getElementById('destinationForm').reset();
    document.getElementById('destination-id').value = '';
    document.getElementById('destination-status').value = 'true';
    new bootstrap.Modal(document.getElementById('destinationModal')).show();
}

async function editDestination(id) {
    try {
        const dest = await destinationCategoriesAPI.getById(id);
        editingDestinationId = id;
        
        document.getElementById('destinationModalTitle').textContent = 'Edit Destination Category';
        document.getElementById('destination-id').value = dest.id;
        document.getElementById('destination-type').value = dest.type;
        document.getElementById('destination-title').value = dest.title;
        document.getElementById('destination-description').value = dest.description;
        document.getElementById('destination-order').value = dest.order;
        document.getElementById('destination-status').value = dest.isActive.toString();
        
        new bootstrap.Modal(document.getElementById('destinationModal')).show();
    } catch (error) {
        console.error('Error loading destination:', error);
        uiHelpers.showError('Failed to load destination category');
    }
}

async function deleteDestination(id) {
    if (!confirm('Are you sure you want to delete this destination category?')) return;
    
    try {
        await destinationCategoriesAPI.delete(id);
        uiHelpers.showSuccess('Destination category deleted successfully!');
        loadDestinations();
    } catch (error) {
        console.error('Error deleting destination:', error);
        uiHelpers.showError('Failed to delete destination category');
    }
}

async function saveDestination() {
    const form = document.getElementById('destinationForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const data = {
        type: document.getElementById('destination-type').value,
        title: document.getElementById('destination-title').value.trim(),
        description: document.getElementById('destination-description').value.trim(),
        order: parseInt(document.getElementById('destination-order').value),
        isActive: document.getElementById('destination-status').value === 'true'
    };
    
    try {
        if (editingDestinationId) {
            await destinationCategoriesAPI.update(editingDestinationId, data);
            uiHelpers.showSuccess('Destination category updated successfully!');
        } else {
            await destinationCategoriesAPI.create(data);
            uiHelpers.showSuccess('Destination category created successfully!');
        }
        
        bootstrap.Modal.getInstance(document.getElementById('destinationModal')).hide();
        loadDestinations();
    } catch (error) {
        console.error('Error saving destination:', error);
        uiHelpers.showError('Failed to save destination category');
    }
}

function formatDestinationType(type) {
    const types = {
        'ENVIRONMENT': 'Environment',
        'DIFFICULTY': 'Difficulty',
        'SEASONAL': 'Seasonal',
        'POPULAR': 'Popular',
        'TRENDING': 'Trending'
    };
    return types[type] || type;
}

// ================= REGIONS MANAGEMENT =================
let editingRegionId = null;

async function loadRegions() {
    try {
        // Get activities and group by location (same as destinations page)
        const activities = await activitiesAPI.getAll();
        const tbody = document.getElementById('regions-table');
        if (!tbody) return;
        
        // Group by location
        const byLocation = {};
        activities.forEach(a => {
            const loc = (a.location || 'Unknown').trim();
            if (!byLocation[loc]) byLocation[loc] = [];
            byLocation[loc].push(a);
        });
        
        const regions = Object.keys(byLocation).map((loc, index) => ({
            name: loc,
            activityCount: byLocation[loc].length,
            activities: byLocation[loc]
        }));
        
        if (!regions.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">No regions found (no activities with locations)</td></tr>';
            return;
        }
        
        tbody.innerHTML = regions.map(r => `
            <tr>
                <td><strong>${r.name}</strong></td>
                <td>${r.activityCount}</td>
                <td class="text-muted small">${r.activities.slice(0, 3).map(a => a.title).join(', ')}</td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="editRegionActivities('${r.name}')">
                        <i class="fas fa-eye"></i> View Activities
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading regions:', error);
        uiHelpers.showError('Failed to load regions');
    }
}

function editRegionActivities(regionName) {
    // Navigate to activities section and filter by location
    showSection('activities');
    setTimeout(() => {
        const searchInput = document.querySelector('#activities-section input[type="search"]');
        if (searchInput) {
            searchInput.value = regionName;
            searchInput.dispatchEvent(new Event('input'));
        }
    }, 300);
}


