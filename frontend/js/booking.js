// Booking Handler for Single Activity Page
class BookingHandler {
  constructor() {
    this.activityId = null;
    this.activityPrice = null;
    this.init();
  }

  init() {
    // Get activity ID from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    this.activityId = parseInt(urlParams.get('id'));

    if (this.activityId) {
      this.loadActivityDetails();
    }

    // Setup form submission
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
      bookingForm.addEventListener('submit', (e) => this.handleBookingSubmit(e));
    }

    // Setup participants change to update total
    const participantsSelect = document.getElementById('participants');
    if (participantsSelect) {
      participantsSelect.addEventListener('change', () => this.updateTotalPrice());
    }
  }

  async loadActivityDetails() {
    try {
      const activity = await activitiesAPI.getById(this.activityId);
      this.activityPrice = parseFloat(activity.price);
      this.populateActivityInfo(activity);
    } catch (error) {
      console.error('Error loading activity:', error);
      uiHelpers.showError(error);
      // Redirect to offers page if activity not found
      setTimeout(() => {
        window.location.href = 'offer.html';
      }, 2000);
    }
  }

  populateActivityInfo(activity) {
    // Update page title and headings with activity name
    const titleElements = document.querySelectorAll('h1, h2, h3, .activity-title');
    titleElements.forEach(el => {
      if (el.textContent.includes('Scuba Diving')) {
        el.textContent = el.textContent.replace('Scuba Diving', activity.title);
      }
    });

    // Update price display
    const priceElements = document.querySelectorAll('.price-display');
    priceElements.forEach(el => {
      el.textContent = uiHelpers.formatPrice(activity.price);
    });

    // Set minimum date to today
    const dateInput = document.getElementById('activityDate');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }
  }

  updateTotalPrice() {
    const participants = parseInt(document.getElementById('participants')?.value || 1);
    const total = this.activityPrice * participants;
    
    const totalDisplay = document.querySelector('.total-price-display');
    if (totalDisplay) {
      totalDisplay.textContent = `Total: ${uiHelpers.formatPrice(total)}`;
    }
  }

  async handleBookingSubmit(event) {
    event.preventDefault();

    // Check if user is logged in
    if (!authAPI.isAuthenticated()) {
      alert('Please login to book an activity');
      localStorage.setItem('redirectAfterLogin', window.location.href);
      window.location.href = 'login-signup.html';
      return;
    }

    // Collect form data
    const formData = this.collectFormData();

    // Validate form
    if (!this.validateBookingData(formData)) {
      return;
    }

    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing...';

    try {
      // Create booking
      const booking = await bookingsAPI.create({
        activityId: this.activityId,
        bookingDate: formData.bookingDate,
        participants: formData.participants,
      });

      // Show success message
      this.showBookingSuccess(booking);

      // Reset form
      event.target.reset();

      // Redirect to bookings page after 2 seconds
      setTimeout(() => {
        window.location.href = 'my-bookings.html';
      }, 2000);

    } catch (error) {
      console.error('Booking error:', error);
      uiHelpers.showError(error);
    } finally {
      // Restore button state
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }

  collectFormData() {
    return {
      firstName: document.getElementById('firstName')?.value.trim(),
      lastName: document.getElementById('lastName')?.value.trim(),
      email: document.getElementById('email')?.value.trim(),
      phone: document.getElementById('phone')?.value.trim(),
      bookingDate: this.formatBookingDateTime(),
      participants: parseInt(document.getElementById('participants')?.value || 1),
      experienceLevel: document.getElementById('experienceLevel')?.value,
      specialRequests: document.getElementById('specialRequests')?.value.trim(),
      equipmentRental: document.getElementById('equipmentRental')?.checked,
      photoPackage: document.getElementById('photoPackage')?.checked,
      termsAccepted: document.getElementById('termsCheck')?.checked,
    };
  }

  formatBookingDateTime() {
    const date = document.getElementById('activityDate')?.value;
    const timeSlot = document.getElementById('timeSlot')?.value;

    if (!date || !timeSlot) return null;

    // Convert time slot to time
    const timeMap = {
      'morning': '08:00:00',
      'afternoon': '13:00:00'
    };

    const time = timeMap[timeSlot] || '08:00:00';
    return `${date}T${time}Z`;
  }

  validateBookingData(data) {
    if (!data.firstName || data.firstName.length < 2) {
      alert('First name must be at least 2 characters');
      return false;
    }
    if (!data.lastName || data.lastName.length < 2) {
      alert('Last name must be at least 2 characters');
      return false;
    }

    if (!data.email) {
      alert('Please provide your email');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      alert('Please enter a valid email address');
      return false;
    }
    if (!data.phone) {
      alert('Please provide your phone number');
      return false;
    }
    if (!/^\+?[0-9 \-]{7,15}$/.test(data.phone)) {
      alert('Phone number should be 7-15 digits (may include +, spaces, dashes)');
      return false;
    }

    if (!data.bookingDate) {
      alert('Please select a date and time slot');
      return false;
    }

    if (!data.participants || data.participants < 1) {
      alert('Please select number of participants');
      return false;
    }
    if (data.participants > 100) {
      alert('Participants exceeds allowed maximum');
      return false;
    }

    if (!data.termsAccepted) {
      alert('Please accept the terms and conditions');
      return false;
    }

    return true;
  }

  showBookingSuccess(booking) {
    const message = `
      Booking confirmed! 🎉
      
      Booking ID: #${booking.id}
      Activity: ${booking.activity.title}
      Date: ${uiHelpers.formatDate(booking.bookingDate)}
      Participants: ${booking.participants}
      Total Amount: ${uiHelpers.formatPrice(booking.totalAmount)}
      Status: ${booking.status}
      
      You will be redirected to your bookings page...
    `;
    
    alert(message);
  }
}

// Initialize booking handler when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('booking-form')) {
    window.bookingHandler = new BookingHandler();
  }
});
