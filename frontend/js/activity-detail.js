// Dynamic Single Activity Page Loader
(function() {
  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) {
      window.location.href = 'offer.html';
      return;
    }
    try {
      const activity = await activitiesAPI.getById(id);
      renderActivity(activity);
    } catch (err) {
      console.error('Failed to load activity', err);
      alert('Activity not found');
      window.location.href = 'offer.html';
    }
  }

  function renderActivity(activity) {
    // Title & banner
    setText('activity-banner-title', activity.title);
    setText('activity-highlights-title', `${activity.title} Highlights`);
    setText('activity-description', activity.description);
    setImage('activity-main-image', activity.imageUrl);

    // Secondary images (currently only one imageUrl available)
    const secondary = document.getElementById('activity-secondary-images');
    if (secondary) {
      secondary.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        secondary.innerHTML += `<div class="col-6"><img src="${activity.imageUrl}" alt="${activity.title} image ${i+1}" class="img-fluid rounded w-100 h-100 object-fit-cover"></div>`;
      }
    }

    // Metadata badges
    const md = activity.metadata || {};
    setBadge('badge-difficulty', 'graph-up', `Difficulty: ${md.difficulty || 'N/A'}`);
    setBadge('badge-duration', 'clock', `Duration: ${activity.duration || 'N/A'}`);
    setBadge('badge-location', 'geo-alt', `Location: ${activity.location || 'N/A'}`);
    setBadge('badge-availability', 'calendar-event', `Season: ${md.season || 'Year-round'}`);
    setBadge('badge-groupSize', 'people', `Group Size: ${md.groupSize || 'N/A'}`);

    // Quick info panel
    const quickInfo = document.getElementById('quick-info');
    if (quickInfo) {
      quickInfo.innerHTML = [
        { icon: 'calendar-check', label: 'Availability', value: md.availability || 'On Request' },
        { icon: 'people', label: 'Group Size', value: md.groupSize || 'Variable' },
        { icon: 'clock', label: 'Duration', value: activity.duration },
        { icon: 'currency-dollar', label: 'Price', value: uiHelpers.formatPrice(activity.price) }
      ].map(item => quickInfoItem(item)).join('');
    }

    // Included / Provided items
    renderFeatureList('provided-items', md.included, 'check2-circle', 'text-success');
    renderFeatureList('included-list', md.included, 'check-circle-fill', 'text-success');
    // Bring / Not included
    renderFeatureList('bring-list', md.toBring, 'x-circle', 'text-danger');
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  function setImage(id, src) {
    const el = document.getElementById(id);
    if (el) el.src = src;
  }
  function setBadge(id, icon, text) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = `<i class="bi bi-${icon} me-1"></i>${escapeHtml(text)}`;
  }
  function quickInfoItem(item) {
    return `<div class="d-flex align-items-center mb-3">\n      <i class="bi bi-${item.icon} fs-4 me-3"></i>\n      <div><h5 class="mb-0">${escapeHtml(item.label)}</h5><p class="mb-0">${escapeHtml(item.value || '')}</p></div>\n    </div>`;
  }
  function renderFeatureList(containerId, items = [], icon, iconClass) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (!items || items.length === 0) {
      container.innerHTML = '<li class="list-group-item bg-transparent border-0 ps-0 py-2 text-muted">No data available</li>';
      return;
    }
    container.innerHTML = items.map(i => `
      <li class="list-group-item bg-transparent border-0 ps-0 py-2 d-flex">
        <i class="bi bi-${icon} ${iconClass} me-2 mt-1"></i>
        <span>${escapeHtml(i)}</span>
      </li>`).join('');
  }
  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
  }
})();
