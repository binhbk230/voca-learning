// Smooth page transition for nav tabs
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-tabs .tab').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // Skip if already on this page or it's an anchor
            if (!href || href === '#' || this.classList.contains('active')) return;

            e.preventDefault();
            document.body.classList.add('page-leaving');

            setTimeout(() => {
                window.location.href = href;
            }, 180);
        });
    });
});
