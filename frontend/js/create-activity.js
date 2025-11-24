// Create Activity Page JavaScript

// Arrays to store dynamic items
let includedItems = [];
let bringItems = [];
let uploadedImages = [];
let editingActivityId = null;

document.addEventListener('DOMContentLoaded', async function() {
    // Check admin authentication (async)
    await checkAdminAuth();

    // Determine if we're in edit mode via query param
    const params = new URLSearchParams(window.location.search);
    if (params.has('id')) {
        editingActivityId = params.get('id');
        await enterEditMode(editingActivityId);
    }

    // Initialize event listeners
    initializeEventListeners();

    // Initialize TinyMCE
    initializeTinyMCE();

    // Set min date for any date inputs
    const today = new Date().toISOString().split('T')[0];
    document.querySelectorAll('input[type="date"]').forEach(input => {
        input.min = today;
    });
});

/**
 * Check if user is authenticated and is admin
 */
async function checkAdminAuth() {
    try {
        const user = await authAPI.getCurrentUser();
        if (!user || user.role !== 'ADMIN') {
            alert('Access denied. Admin privileges required.');
            window.location.href = 'login-signup.html';
        }
    } catch (e) {
        alert('Authentication check failed. Please login again.');
        window.location.href = 'login-signup.html';
    }
}

/**
 * Initialize TinyMCE rich text editor
 */
function initializeTinyMCE() {
    // Check if TinyMCE is loaded
    if (typeof tinymce === 'undefined') {
        console.error('TinyMCE library not loaded. Check script tag and API key.');
        alert('Rich text editor failed to load. Please check your internet connection.');
        return;
    }

    tinymce.init({
        selector: '#description',
        height: 300,
        menubar: false,
        plugins: [
            'advlist', 'autolink', 'lists', 'link', 'charmap',
            'anchor', 'searchreplace', 'visualblocks', 'code',
            'insertdatetime', 'table', 'help', 'wordcount'
        ],
        toolbar: 'undo redo | formatselect | bold italic underline | \
            alignleft aligncenter alignright alignjustify | \
            bullist numlist outdent indent | removeformat | help',
        content_style: 'body { font-family: Poppins, sans-serif; font-size: 14px }',
        setup: function(editor) {
            editor.on('keyup change', function() {
                updateCharCounter();
            });
        },
        init_instance_callback: function(editor) {
            console.log('TinyMCE initialized successfully');
            // Update counter on initial load
            updateCharCounter();
        }
    });
}

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Form submission
    const form = document.getElementById('create-activity-form');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    // Image preview
    const imageUrlInput = document.getElementById('imageUrl');
    if (imageUrlInput) {
        imageUrlInput.addEventListener('input', debounce(updateImagePreview, 500));
    }
    
    // Character counter for description
    const descInput = document.getElementById('description');
    if (descInput) {
        descInput.addEventListener('input', updateCharCounter);
    }
    
    // Image upload change
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.addEventListener('change', handleImageUpload);
    }
    
    // Enter key handlers for dynamic lists
    const includedInput = document.getElementById('included-input');
    if (includedInput) {
        includedInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addIncludedItem();
            }
        });
    }
    
    const bringInput = document.getElementById('bring-input');
    if (bringInput) {
        bringInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addBringItem();
            }
        });
    }
}

/**
 * Handle multiple image upload
 */
function handleImageUpload(event) {
    const files = Array.from(event.target.files);
    const previewContainer = document.getElementById('imagePreviewContainer');
    
    if (!previewContainer) return;
    
    files.forEach(file => {
        if (!file.type.startsWith('image/')) {
            alert(`${file.name} is not an image file`);
            return;
        }
        
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert(`${file.name} is too large. Maximum size is 5MB`);
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const imageData = {
                file: file,
                dataUrl: e.target.result,
                name: file.name
            };
            
            uploadedImages.push(imageData);
            displayImagePreviews();
        };
        
        reader.readAsDataURL(file);
    });
}

/**
 * Display uploaded image previews
 */
function displayImagePreviews() {
    const container = document.getElementById('imagePreviewContainer');
    
    if (!container || uploadedImages.length === 0) {
        if (container) {
            container.innerHTML = '<p class="text-muted text-center py-4 w-100"><i class="fas fa-images fa-2x mb-2 d-block"></i>No images uploaded yet</p>';
        }
        return;
    }
    
    container.innerHTML = uploadedImages.map((img, index) => `
        <div class="uploaded-image-item">
            <img src="${img.dataUrl}" alt="${img.name}">
            <div class="image-overlay">
                <button type="button" class="btn btn-sm btn-danger" onclick="removeImage(${index})">
                    <i class="fas fa-trash"></i>
                </button>
                ${index === 0 ? '<span class="badge bg-success">Main</span>' : ''}
            </div>
            <small class="text-truncate d-block mt-1">${img.name}</small>
        </div>
    `).join('');
}

/**
 * Remove an uploaded image
 */
function removeImage(index) {
    uploadedImages.splice(index, 1);
    displayImagePreviews();
    
    // Reset file input if no images left
    if (uploadedImages.length === 0) {
        const imageUpload = document.getElementById('imageUpload');
        if (imageUpload) imageUpload.value = '';
    }
}

/**
 * Update image preview from URL
 */
function updateImagePreview() {
    const imageUrl = document.getElementById('imageUrl').value;
    const preview = document.getElementById('imagePreview');
    
    if (!preview) return;
    
    if (imageUrl && isValidUrl(imageUrl)) {
        preview.innerHTML = `<img src="${imageUrl}" alt="Activity preview" onerror="handleImageError(this)">`;
    } else {
        preview.innerHTML = '<p class="text-muted"><i class="fas fa-image fa-3x mb-3"></i><br>Enter an image URL above to preview</p>';
    }
}

/**
 * Handle image loading error
 */
function handleImageError(img) {
    img.parentElement.innerHTML = '<p class="text-danger"><i class="fas fa-exclamation-triangle fa-2x mb-3"></i><br>Failed to load image. Please check the URL.</p>';
}

/**
 * Update character counter
 */
function updateCharCounter() {
    const counter = document.getElementById('desc-count');
    
    if (counter && tinymce.get('description')) {
        const content = tinymce.get('description').getContent({format: 'text'});
        const length = content.length;
        counter.textContent = length;
        
        if (length > 500) {
            counter.classList.add('text-danger');
        } else {
            counter.classList.remove('text-danger');
        }
    }
}

/**
 * Add included item
 */
function addIncludedItem() {
    const input = document.getElementById('included-input');
    const value = input.value.trim();
    
    if (!value) {
        alert('Please enter an item');
        return;
    }
    
    includedItems.push(value);
    input.value = '';
    renderIncludedItems();
}

/**
 * Render included items list
 */
function renderIncludedItems() {
    const list = document.getElementById('included-list');
    
    if (!list) return;
    
    if (includedItems.length === 0) {
        list.innerHTML = '';
        return;
    }
    
    list.innerHTML = includedItems.map((item, index) => `
        <div class="feature-item">
            <span><i class="fas fa-check-circle text-success me-2"></i>${item}</span>
            <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeIncludedItem(${index})">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

/**
 * Remove included item
 */
function removeIncludedItem(index) {
    includedItems.splice(index, 1);
    renderIncludedItems();
}

/**
 * Add bring item
 */
function addBringItem() {
    const input = document.getElementById('bring-input');
    const value = input.value.trim();
    
    if (!value) {
        alert('Please enter an item');
        return;
    }
    
    bringItems.push(value);
    input.value = '';
    renderBringItems();
}

/**
 * Render bring items list
 */
function renderBringItems() {
    const list = document.getElementById('bring-list');
    
    if (!list) return;
    
    if (bringItems.length === 0) {
        list.innerHTML = '';
        return;
    }
    
    list.innerHTML = bringItems.map((item, index) => `
        <div class="feature-item">
            <span><i class="fas fa-backpack text-primary me-2"></i>${item}</span>
            <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeBringItem(${index})">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

/**
 * Remove bring item
 */
function removeBringItem(index) {
    bringItems.splice(index, 1);
    renderBringItems();
}

/**
 * Handle form submission
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Activity...';
    
    try {
        // Upload images first if any
        let imageUrls = [];
        if (uploadedImages.length > 0) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Uploading images...';
            imageUrls = await uploadImagesToServer();
        }
        
        // Prepare activity data
        const activityData = gatherFormData(imageUrls);

        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Saving activity...';
        
        if (editingActivityId) {
            await activitiesAPI.update(editingActivityId, activityData);
            alert('Activity updated successfully!');
        } else {
            await activitiesAPI.create(activityData);
            alert('Activity created successfully!');
        }

        window.location.href = 'admin-dashboard.html?section=activities';
    } catch (error) {
        console.error('Error saving activity:', error);
        alert(error.response?.data?.message || 'Failed to save activity. Please try again.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

/**
 * Upload images to server
 */
async function uploadImagesToServer() {
    const formData = new FormData();
    
    uploadedImages.forEach((imageData) => {
        formData.append('images', imageData.file);
    });
    
    try {
        const response = await axios.post('http://localhost:3000/activities/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        return response.data.urls || [];
    } catch (error) {
        console.error('Error uploading images:', error);
        throw new Error('Failed to upload images. Please try again.');
    }
}

/**
 * Gather form data
 */
function gatherFormData(uploadedImageUrls = []) {
    // Use uploaded image URLs if available, otherwise fall back to URL input
    let imageUrl = document.getElementById('imageUrl').value;
    
    // Priority: uploaded images > manual URL > placeholder
    if (uploadedImageUrls.length > 0) {
        imageUrl = uploadedImageUrls[0]; // Use first uploaded image as main
    } else if (!imageUrl) {
        imageUrl = 'https://via.placeholder.com/800x600?text=Activity+Image';
    }
    
    return {
        title: document.getElementById('title').value.trim(),
        description: tinymce.get('description') ? tinymce.get('description').getContent() : document.getElementById('description').value.trim(),
        category: document.getElementById('category').value,
        price: parseFloat(document.getElementById('price').value),
        duration: document.getElementById('duration').value.trim(),
        location: document.getElementById('location').value.trim(),
        imageUrl: imageUrl,
        isActive: document.getElementById('isActive').value === 'true',
        // Additional fields that can be stored in a JSON field or separate table
        metadata: {
            images: uploadedImageUrls, // Store all uploaded image URLs
            groupSize: document.getElementById('groupSize').value,
            meetingPoint: document.getElementById('meetingPoint').value,
            address: document.getElementById('address').value,
            difficulty: document.getElementById('difficulty').value,
            ageRestriction: document.getElementById('ageRestriction').value,
            included: includedItems,
            toBring: bringItems,
            cancellationPolicy: document.getElementById('cancellationPolicy').value,
            availability: document.getElementById('availability').value,
            season: document.getElementById('season').value
        }
    };
}

// Enter edit mode: fetch existing activity and prefill form
async function enterEditMode(id) {
    try {
        const activity = await activitiesAPI.getById(id);
        if (!activity) return;

        // Prefill basic fields
        document.getElementById('title').value = activity.title || '';
        if (tinymce.get('description')) {
            tinymce.get('description').setContent(activity.description || '');
        } else {
            document.getElementById('description').value = activity.description || '';
        }
        document.getElementById('category').value = activity.category || '';
        document.getElementById('price').value = activity.price || '';
        document.getElementById('duration').value = activity.duration || '';
        document.getElementById('location').value = activity.location || '';
        document.getElementById('imageUrl').value = activity.imageUrl || '';
        document.getElementById('isActive').value = activity.isActive ? 'true' : 'false';

        // Metadata lists
        includedItems = activity.metadata?.included || [];
        bringItems = activity.metadata?.toBring || [];
        renderIncludedItems();
        renderBringItems();

        // Update heading & button text if present
        const pageTitleEl = document.getElementById('page-title');
        if (pageTitleEl) pageTitleEl.textContent = 'Edit Activity';
        const submitBtn = document.querySelector('#create-activity-form button[type="submit"]');
        if (submitBtn) submitBtn.innerHTML = '<i class="fas fa-save me-2"></i>Update Activity';
    } catch (error) {
        console.error('Failed to load activity for edit:', error);
        alert('Failed to load activity data for editing.');
    }
}

/**
 * Validate form
 */
function validateForm() {
    const required = ['title', 'description', 'category', 'price', 'duration', 'location'];
    
    for (const fieldId of required) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            alert(`Please fill in the ${fieldId} field`);
            field?.focus();
            return false;
        }
    }
    
    // Validate price
    const price = parseFloat(document.getElementById('price').value);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price');
        document.getElementById('price').focus();
        return false;
    }
    
    // Description length
    const description = tinymce.get('description') ? tinymce.get('description').getContent({format: 'text'}).trim() : document.getElementById('description').value.trim();
    if (description.length < 20) {
        alert('Description should be at least 20 characters for quality');
        if (tinymce.get('description')) {
            tinymce.get('description').focus();
        } else {
            document.getElementById('description').focus();
        }
        return false;
    }
    if (description.length > 500) {
        alert('Description exceeds 500 character limit');
        if (tinymce.get('description')) {
            tinymce.get('description').focus();
        } else {
            document.getElementById('description').focus();
        }
        return false;
    }

    // Validate image URL or uploads
    const imageUrl = document.getElementById('imageUrl').value.trim();
    if (!imageUrl && uploadedImages.length === 0) {
        alert('Please provide at least one image (URL or upload)');
        return false;
    }
    if (imageUrl && !isValidUrl(imageUrl)) {
        alert('Please provide a valid image URL (http/https)');
        document.getElementById('imageUrl').focus();
        return false;
    }
    
    return true;
}


/**
 * Cancel form
 */
function cancelForm() {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
        window.location.href = 'admin-dashboard.html?section=activities';
    }
}

/**
 * Utility: Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Utility: Validate URL
 */
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}
