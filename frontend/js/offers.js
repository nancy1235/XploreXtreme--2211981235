// Dynamic Offers / Destinations Page Loader
(function(){
  let allActivities = [];
  let currentCategory = 'ALL';
  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    await loadActivities();
    bindSearch();
    exposeGlobals();
  }

  async function loadActivities() {
    try {
      allActivities = await activitiesAPI.getAll();
      render();
    } catch (e) {
      console.error('Failed to load activities', e);
      document.getElementById('activities-container').innerHTML = '<div class="col-12"><div class="alert alert-danger">Failed to load activities.</div></div>';
    }
  }

  function bindSearch() {
    const input = document.getElementById('search-input');
    if (input) {
      input.addEventListener('input', debounce(render, 300));
    }
  }

  function getFiltered() {
    const term = (document.getElementById('search-input')?.value || '').toLowerCase();
    return allActivities.filter(a => {
      const matchesCategory = currentCategory === 'ALL' || a.category === currentCategory;
      const matchesSearch = !term || a.title.toLowerCase().includes(term) || a.location.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }

  function render() {
    const container = document.getElementById('activities-container');
    if (!container) return;
    const activities = getFiltered();
    if (activities.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-muted">No activities found.</div>';
      return;
    }
    container.innerHTML = activities.map(cardHtml).join('');
    // Attach handlers
    container.querySelectorAll('.js-book').forEach(btn => {
      btn.addEventListener('click', () => handleBookNow(btn.dataset.id));
    });
    container.querySelectorAll('.js-view').forEach(btn => {
      btn.addEventListener('click', () => window.location.href = `single-activity-page.html?id=${btn.dataset.id}`);
    });
  }

  function cardHtml(a) {
    const categoryBadge = `<span class="badge bg-info me-2 px-3 py-2">${formatCategory(a.category)}</span>`;
    return `<div class="col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm offer-card">
        <div class="position-relative overflow-hidden">
          <img src="${a.imageUrl}" class="card-img-top" alt="${escapeHtml(a.title)}">
          <div class="badge bg-success text-white position-absolute px-3 py-2" style="top:15px;right:15px;">${formatDiscount(a.price)}</div>
        </div>
        <div class="card-body">
          <h5 class="card-title fw-bold">${escapeHtml(a.title)}</h5>
          <div class="d-flex align-items-center mb-3">${categoryBadge}</div>
          <p class="card-text">${escapeHtml(truncate(a.description,120))}</p>
          <p class="text-danger fw-bold fs-5 mb-1">${uiHelpers.formatPrice(a.price)}</p>
          <p class="small text-muted">${escapeHtml(a.location)}</p>
        </div>
        <div class="card-footer bg-white border-top-0 pb-3">
          <div class="d-grid gap-2">
            <button class="btn btn-success book-now-btn js-book" data-id="${a.id}">Book Now</button>
            <button class="btn btn-outline-success js-view" data-id="${a.id}">View Details</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function formatDiscount(price){
    // Placeholder discount label logic
    return 'Top Pick';
  }
  function truncate(str,len){
    return (str||'').length>len? str.slice(0,len-1)+'…': (str||'');
  }
  function escapeHtml(str){
    return String(str||'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[s]));
  }
  function formatCategory(cat){
    return cat.replace('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
  }
  function debounce(fn,wait){
    let t;return function(...args){clearTimeout(t);t=setTimeout(()=>fn.apply(this,args),wait);};
  }

  // Expose filter function to global for existing buttons
  function exposeGlobals(){
    window.filterByCategory = function(cat){
      currentCategory = cat;
      document.querySelectorAll('.filter-btn').forEach(b=>{
        b.classList.toggle('active', b.textContent.toUpperCase().includes(cat==='ALL'?'ALL':cat.replace('_',' ')) && cat!=='ALL');
        if (b.textContent.toUpperCase().includes('ALL') && cat==='ALL') b.classList.add('active');
      });
      render();
    };
  }

  // Book now logic reused
  window.handleBookNow = function(activityId){
    if (!authAPI.isAuthenticated()) {
      localStorage.setItem('redirectAfterLogin', `single-activity-page.html?id=${activityId}`);
      window.location.href = 'login-signup.html';
      return;
    }
    window.location.href = `single-activity-page.html?id=${activityId}`;
  };
})();
