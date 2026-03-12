// SPA Tab Router

function switchTab(tabId) {
    // Update nav tab active state
    document.querySelectorAll('.nav-tabs .tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabId);
    });

    // Switch visible page section
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    const page = document.getElementById('page-' + tabId);
    if (page) page.classList.add('active');

    // Refresh history data every time the history tab is shown
    if (tabId === 'history' && typeof window.loadHistory === 'function') {
        window.loadHistory();
    }

    // Update URL hash for shareable links / back button
    history.replaceState(null, '', '#' + tabId);
}

// Expose globally so any inline usage works
window.switchTab = switchTab;

document.addEventListener('DOMContentLoaded', () => {
    // Nav tab click handlers
    document.querySelectorAll('.nav-tabs .tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    // "Tra từ ngay" button in history empty state
    document.getElementById('goToLookupBtn')?.addEventListener('click', () => switchTab('lookup'));

    // Restore tab from URL hash on page load
    const hash = location.hash.slice(1);
    const validTabs = ['lookup', 'grammar', 'passage', 'history'];
    if (hash && validTabs.includes(hash)) {
        switchTab(hash);
    }
});
