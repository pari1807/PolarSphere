/**
 * PolarSphere Core JavaScript Application
 * Direct handling for animations, counters, and interactive widgets.
 */

document.addEventListener('DOMContentLoaded', () => {
    initStatCounters();
    initCopyCitation();
    initNewsletterForm();
});

/**
 * Animated number counter for numerical statistics (JetBrains Mono / tabular nums)
 */
function initStatCounters() {
    const counters = document.querySelectorAll('[data-counter-target]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseFloat(el.getAttribute('data-counter-target'));
                const prefix = el.getAttribute('data-counter-prefix') || '';
                const suffix = el.getAttribute('data-counter-suffix') || '';
                const decimals = parseInt(el.getAttribute('data-counter-decimals') || '0', 10);
                const duration = 1400; // ms
                const start = 0;
                const startTime = performance.now();

                function updateCounter(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    // easeOutCubic
                    const easeProgress = 1 - Math.pow(1 - progress, 3);
                    const currentVal = start + (target - start) * easeProgress;
                    el.textContent = `${prefix}${currentVal.toFixed(decimals)}${suffix}`;

                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    } else {
                        el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
                    }
                }

                requestAnimationFrame(updateCounter);
                obs.unobserve(el);
            }
        });
    }, { threshold: 0.2 });

    counters.forEach(counter => observer.observe(counter));
}

/**
 * Copies citation text to clipboard with immediate feedback
 */
function initCopyCitation() {
    document.querySelectorAll('.btn-copy-citation').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const targetId = btn.getAttribute('data-citation-target');
            const targetEl = document.getElementById(targetId);
            if (!targetEl) return;

            try {
                await navigator.clipboard.writeText(targetEl.innerText.trim());
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="bi bi-check2"></i> Copied!';
                btn.classList.add('btn-success');
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.remove('btn-success');
                }, 2000);
            } catch (err) {
                console.error('Clipboard copy failed:', err);
            }
        });
    });
}

/**
 * AJAX handler for the newsletter subscription form
 */
function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        const feedbackEl = document.getElementById('newsletterFeedback');
        const submitBtn = form.querySelector('button[type="submit"]');

        if (!emailInput || !emailInput.value) return;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Subscribing...';

        try {
            const response = await fetch('/api/subscribe/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCsrfToken()
                },
                body: JSON.stringify({ email: emailInput.value })
            });

            const data = await response.json();
            if (response.ok) {
                feedbackEl.className = 'text-success mt-2 small';
                feedbackEl.textContent = '✓ Subscribed! You will receive polar research updates.';
                emailInput.value = '';
            } else {
                feedbackEl.className = 'text-warning mt-2 small';
                feedbackEl.textContent = data.message || 'Already subscribed or invalid email address.';
            }
        } catch (err) {
            feedbackEl.className = 'text-danger mt-2 small';
            feedbackEl.textContent = 'Unable to reach the server. Please try again.';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Subscribe';
        }
    });
}

function getCsrfToken() {
    const name = 'csrftoken';
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
