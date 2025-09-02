// Thrive Point - Interactive functionality

document.addEventListener('DOMContentLoaded', function() {
    // Helper functions
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);
    
    // Set current year in footer
    const currentYearElement = $('#current-year');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }
    
    // Mobile navigation toggle
    const navToggle = $('.nav-toggle');
    const primaryNav = $('#primary-nav');
    
    if (navToggle && primaryNav) {
        navToggle.addEventListener('click', function() {
            const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
            const newState = !isExpanded;
            
            navToggle.setAttribute('aria-expanded', newState);
            navToggle.classList.toggle('active', newState);
            primaryNav.classList.toggle('active', newState);
        });
        
        // Close nav when clicking nav links
        const navLinks = $$('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.classList.remove('active');
                primaryNav.classList.remove('active');
            });
        });
        
        // Close nav when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !primaryNav.contains(e.target)) {
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.classList.remove('active');
                primaryNav.classList.remove('active');
            }
        });
    }
    
    // Highlight active navigation item
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = $$('.nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
    
    // Hero subtitle animation (typewriter effect)
    const heroSubtitle = $('.hero-subtitle[data-animate]');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (heroSubtitle && !prefersReducedMotion) {
        const text = heroSubtitle.textContent;
        heroSubtitle.textContent = '';
        heroSubtitle.classList.add('typewriter');
        
        let i = 0;
        const typeSpeed = 50;
        
        function typeWriter() {
            if (i < text.length) {
                heroSubtitle.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, typeSpeed);
            } else {
                // Remove cursor after completion
                setTimeout(() => {
                    heroSubtitle.style.borderRight = 'none';
                }, 1000);
            }
        }
        
        // Start typing after a brief delay
        setTimeout(typeWriter, 800);
    }
    
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, observerOptions);
    
    // Observe elements with data-reveal attribute
    const revealElements = $$('[data-reveal]');
    revealElements.forEach(el => {
        observer.observe(el);
    });
    
    // Fallback for browsers without IntersectionObserver
    if (!window.IntersectionObserver) {
        revealElements.forEach(el => {
            el.classList.add('in-view');
        });
    }
    
    // Contact form functionality
    const contactForm = $('#contact-form');
    const formAlert = $('#form-alert');
    
    if (contactForm) {
        // Form validation
        function validateForm() {
            const name = $('#name').value.trim();
            const email = $('#email').value.trim();
            const subject = $('#subject').value.trim();
            const message = $('#message').value.trim();
            
            const errors = [];
            
            if (!name) errors.push('Name is required');
            if (!email) errors.push('Email is required');
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errors.push('Please enter a valid email address');
            }
            if (!subject) errors.push('Subject is required');
            if (!message) errors.push('Message is required');
            
            return {
                isValid: errors.length === 0,
                errors: errors
            };
        }
        
        function showAlert(message, type = 'error') {
            if (formAlert) {
                formAlert.textContent = message;
                formAlert.className = `form-alert ${type}`;
                formAlert.style.display = 'block';
                formAlert.setAttribute('role', 'alert');
                
                // Auto-hide success messages
                if (type === 'success') {
                    setTimeout(() => {
                        formAlert.style.display = 'none';
                    }, 5000);
                }
            }
        }
        
        function hideAlert() {
            if (formAlert) {
                formAlert.style.display = 'none';
            }
        }
        
        // Handle form submission
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            hideAlert();
            
            const validation = validateForm();
            
            if (!validation.isValid) {
                showAlert(validation.errors.join('. '), 'error');
                return false;
            }
            
            // Build mailto URL
            const name = $('#name').value.trim();
            const email = $('#email').value.trim();
            const subject = $('#subject').value.trim();
            const message = $('#message').value.trim();
            
            const mailtoBody = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
            const mailtoUrl = `mailto:contact@thrivepoint.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;
            
            // Open mail client
            window.location.href = mailtoUrl;
            
            // Show success message
            showAlert('Thank you for your message! Your mail client should open to send the email.', 'success');
            
            // Reset form
            contactForm.reset();
        });
        
        // Handle reset button
        const resetButton = contactForm.querySelector('[type="reset"]');
        if (resetButton) {
            resetButton.addEventListener('click', function() {
                hideAlert();
            });
        }
        
        // Real-time validation feedback
        const inputs = contactForm.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                if (this.hasAttribute('required') && !this.value.trim()) {
                    this.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                } else if (this.type === 'email' && this.value.trim() && 
                          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.value)) {
                    this.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                } else {
                    this.style.borderColor = '';
                }
            });
            
            input.addEventListener('focus', function() {
                hideAlert();
                this.style.borderColor = '';
            });
        });
    }
    
    // FAQ accordion keyboard support
    const faqItems = $$('.faq-item');
    faqItems.forEach(item => {
        const summary = item.querySelector('summary');
        if (summary) {
            summary.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.click();
                }
            });
        }
    });
    
    // Smooth scroll for anchor links
    const anchorLinks = $$('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                const headerHeight = $('.site-header')?.offsetHeight || 70;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Enhanced focus management
    document.addEventListener('keydown', function(e) {
        // Escape key closes mobile nav
        if (e.key === 'Escape' && primaryNav && primaryNav.classList.contains('active')) {
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.classList.remove('active');
            primaryNav.classList.remove('active');
            navToggle.focus();
        }
    });
    
    // Performance optimization for scroll events
    let ticking = false;
    
    function updateScrollEffects() {
        // Add scroll-based effects here if needed
        ticking = false;
    }
    
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(updateScrollEffects);
            ticking = true;
        }
    });
    
    // Initialize any elements that need immediate attention
    function initializeElements() {
        // Ensure form elements have proper initial state
        const requiredInputs = $$('input[required], textarea[required]');
        requiredInputs.forEach(input => {
            input.setAttribute('aria-required', 'true');
        });
        
        // Set up proper ARIA labels for navigation
        const navToggleButton = $('.nav-toggle');
        if (navToggleButton && !navToggleButton.getAttribute('aria-label')) {
            navToggleButton.setAttribute('aria-label', 'Toggle navigation menu');
        }
    }
    
    initializeElements();
    
    // Log successful initialization (for debugging)
    console.log('Thrive Point website initialized successfully');
});

// Handle page visibility changes for performance
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Pause any non-essential animations when page is hidden
        document.body.classList.add('page-hidden');
    } else {
        document.body.classList.remove('page-hidden');
    }
});