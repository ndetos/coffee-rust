// js/main.js
// General functionality for the Coffee Rust AI Showcase

document.addEventListener('DOMContentLoaded', function() {
    // ============================================================
    // 1. NAVBAR SCROLL EFFECT
    // ============================================================
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
            navbar.style.background = 'rgba(255,255,255,0.98)';
        } else {
            navbar.style.boxShadow = 'none';
            navbar.style.background = 'rgba(255,255,255,0.95)';
        }
        lastScroll = currentScroll;
    });

    // ============================================================
    // 2. SMOOTH SCROLL FOR NAV LINKS
    // ============================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offsetTop = target.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // ============================================================
    // 3. MOBILE MENU TOGGLE (if you add one)
    // ============================================================
    // Add mobile menu functionality if needed
    // Mobile Menu Toggle
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
    
    // Close menu when a link is clicked
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
    console.log('🌱 Coffee Rust AI Showcase loaded!');
});

// ============================================================
// 4. UTILITY FUNCTIONS
// ============================================================

function formatNumber(num, decimals = 1) {
    return Number(num).toFixed(decimals);
}

function getRiskColor(probability) {
    if (probability < 0.3) return '#2ECC71';
    if (probability < 0.6) return '#F39C12';
    return '#E74C3C';
}

function getRiskLabel(probability) {
    if (probability < 0.3) return 'LOW RISK';
    if (probability < 0.6) return 'MEDIUM RISK';
    return 'HIGH RISK';
}
