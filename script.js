/* ── Navigation ── */
function switchPage(id, el) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + id).classList.add('active');
    el.classList.add('active');
  }

  /* ── Snackbar ── */
  function showSnack(msg) {
    const s = document.getElementById('snackbar');
    s.textContent = msg;
    s.classList.add('show');
    setTimeout(() => s.classList.remove('show'), 3000);
  }

  /* ── Clear form ── */
  function clearForm() {
    ['f-name', 'f-provider', 'f-notes'].forEach(id => {
      document.getElementById(id).value = '';
    });
    document.getElementById('f-date').value = '';
    document.getElementById('f-dose').selectedIndex = 0;
    document.getElementById('f-remind').selectedIndex = 2;
    document.getElementById('f-channel').selectedIndex = 0;
    document.getElementById('f-total').selectedIndex = 2;
    document.getElementById('f-status').selectedIndex = 0;
  }

  /* ── Add vaccine to schedule ── */
  function addVaccine() {
    const name     = document.getElementById('f-name').value.trim();
    const dateVal  = document.getElementById('f-date').value;
    const dose     = document.getElementById('f-dose').value;
    const provider = document.getElementById('f-provider').value.trim();
    const remind   = document.getElementById('f-remind').value;
    const total    = document.getElementById('f-total').value;
    const status   = document.getElementById('f-status').value;

    if (!name || !dateVal) {
      showSnack('Please fill in vaccine name and due date.');
      return;
    }

    const d = new Date(dateVal);
    const formatted = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    let doseText = dose;
    if (total !== '0' && total !== '1') {
      doseText += ' of ' + total;
    }

    const pillClass = { upcoming: 'upcoming', completed: 'completed', overdue: 'overdue' }[status];
    const pillLabel = { upcoming: 'Upcoming', completed: 'Completed', overdue: 'Overdue' }[status];
    const prefix    = status === 'completed' ? 'Completed:' : 'Due:';

    const item = document.createElement('div');
    item.className = 'sched-item';
    item.innerHTML = `
      <div class="sched-top">
        <div>
          <div class="sched-name">${name}</div>
          <div class="sched-date">${prefix} ${formatted}</div>
          <div class="sched-dose">${doseText}${provider ? ' · ' + provider : ''}</div>
        </div>
        <span class="status-pill ${pillClass}">${pillLabel}</span>
      </div>
    `;

    document.getElementById('schedule-list').prepend(item);

    // Add notification
    const notifList = document.getElementById('notif-list');
    const notifItem = document.createElement('div');
    notifItem.className = 'notif-item soon';
    notifItem.innerHTML = `
      <div class="notif-icon blue">📅</div>
      <div class="notif-body">
        <div class="notif-title">${name} — reminder set <span class="badge info">New</span></div>
        <div class="notif-desc">You will be reminded ${remind} day(s) before the due date (${formatted}).</div>
        <div class="notif-time">Added just now</div>
      </div>
    `;
    notifList.prepend(notifItem);

    // Update stats
    updateStats(status);
    updateNavBadge(1);

    showSnack('✓ Vaccine added. Reminder set for ' + remind + ' day(s) before.');
    clearForm();

    // Switch to schedule view
    const navItems = document.querySelectorAll('.nav-item');
    switchPage('schedule', navItems[2]);
  }

  /* ── Update stat counters ── */
  function updateStats(status) {
    const total    = document.getElementById('stat-total');
    const done     = document.getElementById('stat-done');
    const upcoming = document.getElementById('stat-upcoming');
    const overdue  = document.getElementById('stat-overdue');

    total.textContent = parseInt(total.textContent) + 1;
    if (status === 'completed') done.textContent = parseInt(done.textContent) + 1;
    else if (status === 'upcoming') upcoming.textContent = parseInt(upcoming.textContent) + 1;
    else if (status === 'overdue') overdue.textContent = parseInt(overdue.textContent) + 1;
  }

  /* ── Nav badge ── */
  function updateNavBadge(delta) {
    const badge = document.getElementById('nav-badge');
    const current = parseInt(badge.textContent) || 0;
    badge.textContent = current + delta;
  }

  /* ── Set today as min date for due date input ── */
  (function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('f-date').min = today;
  })();