document.addEventListener('DOMContentLoaded', () => {
  
  // =========================================================================
  // 1. Scroll Reveal Animation using IntersectionObserver
  // =========================================================================
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // trigger animation only once
      }
    });
  }, observerOptions);

  // Helper to re-observe elements when slides switch
  function observeRevealElements(container) {
    const fadeElements = container.querySelectorAll('.fade-in');
    fadeElements.forEach(el => {
      revealObserver.observe(el);
    });
  }

  // Initialize scroll reveals
  const fadeElements = document.querySelectorAll('.fade-in');
  fadeElements.forEach(el => {
    revealObserver.observe(el);
  });

  // =========================================================================
  // 2. Theme Management (Light / Dark Mode)
  // =========================================================================
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const currentTheme = localStorage.getItem('theme') || 'light';
  
  // Set initial theme
  if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  
  themeToggleBtn.addEventListener('click', () => {
    let theme = 'light';
    if (document.documentElement.getAttribute('data-theme') !== 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      theme = 'dark';
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('theme', theme);
  });

  // =========================================================================
  // 3. Mobile Nav Drawer Toggle
  // =========================================================================
  const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
  const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
  
  if (mobileToggleBtn && mobileMenuDrawer) {
    mobileToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenuDrawer.classList.toggle('open');
      const icon = mobileToggleBtn.querySelector('i');
      if (mobileMenuDrawer.classList.contains('open')) {
        icon.className = 'fas fa-xmark';
      } else {
        icon.className = 'fas fa-bars';
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileMenuDrawer.contains(e.target) && !mobileToggleBtn.contains(e.target)) {
        mobileMenuDrawer.classList.remove('open');
        mobileToggleBtn.querySelector('i').className = 'fas fa-bars';
      }
    });

    // Close menu when clicking a drawer nav link
    const mobileNavLinks = mobileMenuDrawer.querySelectorAll('a');
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuDrawer.classList.remove('open');
        mobileToggleBtn.querySelector('i').className = 'fas fa-bars';
      });
    });
  }

  // =========================================================================
  // 4. SPA Routing & Slide Toggle
  // =========================================================================
  const navbar = document.getElementById('navbar');
  const slides = document.querySelectorAll('.slide');
  const desktopLinks = document.querySelectorAll('.nav-links a');
  const mobileLinks = document.querySelectorAll('.mobile-menu .mobile-nav-link');

  // Handle scroll position styling for the navbar background
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
      navbar.style.boxShadow = 'var(--shadow-md)';
      navbar.style.height = '72px';
    } else {
      navbar.classList.remove('scrolled');
      navbar.style.boxShadow = 'none';
      navbar.style.height = 'var(--nav-height)';
    }
  });

  // Route handler
  function handleRouting() {
    const hash = window.location.hash || '#home';
    const slideId = hash.substring(1); // extract e.g. 'home' from '#home'

    let activeSlideFound = false;

    slides.forEach(slide => {
      if (slide.getAttribute('data-slide') === slideId) {
        slide.classList.add('active');
        activeSlideFound = true;
        // Observe fade-in elements within this slide
        observeRevealElements(slide);
      } else {
        slide.classList.remove('active');
      }
    });

    // Fallback if no matching slide
    if (!activeSlideFound && slides.length > 0) {
      slides[0].classList.add('active');
      observeRevealElements(slides[0]);
    }

    // Scroll back to top on route change
    window.scrollTo(0, 0);

    // Update active classes on nav elements
    desktopLinks.forEach(link => {
      if (link.getAttribute('href') === hash) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    mobileLinks.forEach(link => {
      if (link.getAttribute('href') === hash) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // Run routing on hash change and load
  window.addEventListener('hashchange', handleRouting);
  // Run immediately
  handleRouting();

  // =========================================================================
  // 5. Interactive SIP Calculator
  // =========================================================================
  const sliderMonthly = document.getElementById('calc-slider-monthly');
  const sliderReturns = document.getElementById('calc-slider-returns');
  const sliderYears = document.getElementById('calc-slider-years');

  const valMonthly = document.getElementById('calc-val-monthly');
  const valReturns = document.getElementById('calc-val-returns');
  const valYears = document.getElementById('calc-val-years');

  const resInvested = document.getElementById('calc-res-invested');
  const resGain = document.getElementById('calc-res-gain');
  const resTotal = document.getElementById('calc-res-total');

  const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });

  function calculateSIP() {
    const P = parseFloat(sliderMonthly.value);
    const r = parseFloat(sliderReturns.value);
    const n = parseInt(sliderYears.value);

    // i = monthly interest rate = (return_rate / 12) / 100
    // n = total months = years * 12
    const i = (r / 12) / 100;
    const totalMonths = n * 12;

    const totalInvested = P * totalMonths;
    let totalValue = 0;

    if (i === 0) {
      totalValue = totalInvested;
    } else {
      totalValue = P * ((Math.pow(1 + i, totalMonths) - 1) / i) * (1 + i);
    }

    const estReturns = totalValue - totalInvested;

    // Update displays
    valMonthly.textContent = currencyFormatter.format(P);
    valReturns.textContent = `${r}%`;
    valYears.textContent = `${n} ${n === 1 ? 'Year' : 'Years'}`;

    resInvested.textContent = currencyFormatter.format(totalInvested);
    resGain.textContent = currencyFormatter.format(Math.round(estReturns));
    resTotal.textContent = currencyFormatter.format(Math.round(totalValue));
  }

  if (sliderMonthly && sliderReturns && sliderYears) {
    sliderMonthly.addEventListener('input', calculateSIP);
    sliderReturns.addEventListener('input', calculateSIP);
    sliderYears.addEventListener('input', calculateSIP);
    calculateSIP(); // run initial calculation
  }

  // =========================================================================
  // 6. Dynamic Blog Filter
  // =========================================================================
  const categoryCards = document.querySelectorAll('#blog-category-filter .category-card');
  const postCards = document.querySelectorAll('#blog-posts-grid .post-card');

  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      categoryCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const filterValue = card.getAttribute('data-category');

      postCards.forEach(post => {
        const postCategory = post.getAttribute('data-category');
        if (filterValue === 'all' || postCategory === filterValue) {
          post.style.display = 'flex';
          setTimeout(() => {
            post.style.opacity = '1';
            post.style.transform = 'scale(1)';
          }, 50);
        } else {
          post.style.opacity = '0';
          post.style.transform = 'scale(0.95)';
          setTimeout(() => {
            post.style.display = 'none';
          }, 300);
        }
      });
    });
  });

  // =========================================================================
  // 7. Lead Contact Form Submit & Validation
  // =========================================================================
  const contactForm = document.getElementById('lead-contact-form');
  const nameInput = document.getElementById('contact-name');
  const phoneInput = document.getElementById('contact-phone');
  const emailInput = document.getElementById('contact-email');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (nameInput.value.trim().length < 3) {
        alert('Please enter a valid name (at least 3 characters).');
        nameInput.focus();
        return;
      }

      const phoneRegex = /^[6-9]\d{9}$/;
      const cleanPhone = phoneInput.value.replace(/\s+/g, '').replace(/[-+]/g, '');
      const testPhone = cleanPhone.length > 10 ? cleanPhone.slice(-10) : cleanPhone;
      
      if (!phoneRegex.test(testPhone)) {
        alert('Please enter a valid 10-digit Indian mobile number.');
        phoneInput.focus();
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value.trim())) {
        alert('Please enter a valid email address.');
        emailInput.focus();
        return;
      }

      alert(`Thank you, ${nameInput.value}! Your inquiry has been submitted. Parshva Shah (Founder) or a consultant will contact you shortly on ${phoneInput.value}.`);
      contactForm.reset();
    });
  }
});
