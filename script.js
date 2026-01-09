document.addEventListener('DOMContentLoaded', function() {
  // Set footer year if present
  try {
    var el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  } catch (err) {
    // silent fail
  }

  // Setup nav toggle only when nav elements exist
  const hamburger = document.querySelector('.hamburger');
  const nav = document.querySelector('#nav-links');
  if (hamburger && nav) {
    function toggleNav() {
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('active');
    }

    hamburger.addEventListener('click', toggleNav);

    hamburger.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleNav();
      }
    });

    // Close nav when a link is clicked (mobile behaviour)
    nav.querySelectorAll('a').forEach(function(link){
      link.addEventListener('click', function(){
        nav.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Optional: close nav when clicking outside
    document.addEventListener('click', function(e){
      if (!nav.contains(e.target) && !hamburger.contains(e.target)) {
        nav.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ============================================
  // ACTIVE NAV LINK HIGHLIGHTING
  // ============================================
  (function(){
    const links = document.querySelectorAll('#nav-links a');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.style.color = '#FFD700';
        link.style.fontWeight = '700';
      }
    });
  })();

  // ============================================
  // TEAM SLIDER (About page)
  // ============================================
  (function(){
    const sliderContainer = document.querySelector('.slider-container');
    const slides = sliderContainer ? Array.from(sliderContainer.querySelectorAll('.slide')) : [];
    if (!slides.length) return;

    let current = 0;
    function showSlide(n){
      slides.forEach((s,i)=>{
        s.style.display = (i===n) ? 'block' : 'none';
        s.setAttribute('aria-hidden', (i===n) ? 'false' : 'true');
      });
    }

    showSlide(current);

    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (prevBtn) prevBtn.addEventListener('click', function(){
      current = (current - 1 + slides.length) % slides.length;
      showSlide(current);
    });

    if (nextBtn) nextBtn.addEventListener('click', function(){
      current = (current + 1) % slides.length;
      showSlide(current);
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e){
      if (slides.length === 0) return;
      if (e.key === 'ArrowLeft') {
        current = (current - 1 + slides.length) % slides.length;
        showSlide(current);
      } else if (e.key === 'ArrowRight') {
        current = (current + 1) % slides.length;
        showSlide(current);
      }
    });

    // Autoplay
    let autoplay = true;
    if (autoplay) {
      setInterval(function(){
        current = (current + 1) % slides.length;
        showSlide(current);
      }, 5000);
    }
  })();

  // ============================================
  // CONTACT FORM VALIDATION & FEEDBACK
  // ============================================
  (function(){
    const form = document.querySelector('.contact-right form');
    if (!form) return;

    // Validate email format
    function isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Validate phone format
    function isValidPhone(phone) {
      return /^[\d\s\-\+\(\)]{7,}$/.test(phone);
    }

    form.addEventListener('submit', function(e) {
      e.preventDefault();

      const nameInput = form.querySelector('input[name="name"]');
      const emailInput = form.querySelector('input[name="email"]');
      const phoneInput = form.querySelector('input[name="phone"]');
      const messageInput = form.querySelector('textarea[name="message"]');

      let isValid = true;
      let errors = [];

      // Name validation
      if (!nameInput.value.trim()) {
        errors.push('Name is required');
        nameInput.style.borderColor = '#ff6b6b';
        isValid = false;
      } else {
        nameInput.style.borderColor = '#D4AF37';
      }

      // Email validation
      if (!emailInput.value.trim()) {
        errors.push('Email is required');
        emailInput.style.borderColor = '#ff6b6b';
        isValid = false;
      } else if (!isValidEmail(emailInput.value)) {
        errors.push('Please enter a valid email');
        emailInput.style.borderColor = '#ff6b6b';
        isValid = false;
      } else {
        emailInput.style.borderColor = '#D4AF37';
      }

      // Phone validation
      if (!phoneInput.value.trim()) {
        errors.push('Phone number is required');
        phoneInput.style.borderColor = '#ff6b6b';
        isValid = false;
      } else if (!isValidPhone(phoneInput.value)) {
        errors.push('Please enter a valid phone number');
        phoneInput.style.borderColor = '#ff6b6b';
        isValid = false;
      } else {
        phoneInput.style.borderColor = '#D4AF37';
      }

      // Message validation
      if (!messageInput.value.trim()) {
        errors.push('Message is required');
        messageInput.style.borderColor = '#ff6b6b';
        isValid = false;
      } else {
        messageInput.style.borderColor = '#D4AF37';
      }

      if (!isValid) {
        alert('Please fix the following errors:\n\n' + errors.join('\n'));
        return false;
      }

      // If valid, show success message
      alert('Thank you! Your message has been sent successfully.\nWe will get back to you soon.');
      form.reset();
      
      // Reset border colors
      form.querySelectorAll('input, textarea').forEach(el => {
        el.style.borderColor = '#D4AF37';
      });

      // Optional: Store in localStorage
      localStorage.setItem('lastContactForm', JSON.stringify({
        name: nameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        message: messageInput.value,
        timestamp: new Date().toISOString()
      }));
    });

    // Real-time validation feedback
    form.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('blur', function() {
        if (this.value.trim()) {
          this.style.borderColor = '#D4AF37';
        }
      });

      field.addEventListener('focus', function() {
        this.style.borderColor = '#FFD700';
      });
    });
  })();

  // ============================================
  // PLAYERS PAGE - SEARCH & FILTER
  // ============================================
  (function(){
    const searchInput = document.querySelector('.search-input');
    const playerCards = document.querySelectorAll('.player-card');
    
    if (!searchInput || !playerCards.length) return;

    searchInput.addEventListener('keyup', function() {
      const query = this.value.toLowerCase();

      playerCards.forEach(card => {
        const playerName = card.querySelector('.player-info h3')?.textContent.toLowerCase() || '';
        const playerPosition = card.querySelector('.player-info p')?.textContent.toLowerCase() || '';
        const playerClub = card.textContent.toLowerCase();

        if (playerName.includes(query) || playerPosition.includes(query) || playerClub.includes(query)) {
          card.style.display = 'flex';
          card.style.animation = 'fadeInUp 0.3s ease';
        } else {
          card.style.display = 'none';
        }
      });

      // Show message if no results
      const visibleCards = Array.from(playerCards).filter(card => card.style.display !== 'none');
      let noResultsMsg = document.querySelector('.no-results-msg');
      
      if (visibleCards.length === 0) {
        if (!noResultsMsg) {
          noResultsMsg = document.createElement('div');
          noResultsMsg.className = 'no-results-msg';
          noResultsMsg.style.cssText = 'text-align: center; color: #d1d1d1; padding: 40px; font-size: 1.1rem;';
          noResultsMsg.textContent = 'No players found matching your search.';
          document.querySelector('.players-list').appendChild(noResultsMsg);
        }
      } else if (noResultsMsg) {
        noResultsMsg.remove();
      }
    });
  })();

  // ============================================
  // PLAYERS PAGE - FILTER FUNCTIONALITY
  // ============================================
  (function(){
    const filterBtn = document.querySelector('.controls button');
    const positionInput = document.querySelector('.controls input[placeholder="Position"]');
    const clubInput = document.querySelector('.controls input[placeholder="Club"]');
    const playerCards = document.querySelectorAll('.player-card');

    if (!filterBtn || !playerCards.length) return;

    filterBtn.addEventListener('click', function() {
      const position = positionInput?.value.toLowerCase() || '';
      const club = clubInput?.value.toLowerCase() || '';

      playerCards.forEach(card => {
        const cardText = card.textContent.toLowerCase();
        const matches = (!position || cardText.includes(position)) && 
                       (!club || cardText.includes(club));

        card.style.display = matches ? 'flex' : 'none';
        if (matches) {
          card.style.animation = 'fadeInUp 0.3s ease';
        }
      });

      const visibleCards = Array.from(playerCards).filter(card => card.style.display !== 'none');
      let noResultsMsg = document.querySelector('.no-results-msg');

      if (visibleCards.length === 0) {
        if (!noResultsMsg) {
          noResultsMsg = document.createElement('div');
          noResultsMsg.className = 'no-results-msg';
          noResultsMsg.style.cssText = 'text-align: center; color: #d1d1d1; padding: 40px; font-size: 1.1rem;';
          noResultsMsg.textContent = 'No players match your filter criteria.';
          document.querySelector('.players-list').appendChild(noResultsMsg);
        }
      } else if (noResultsMsg) {
        noResultsMsg.remove();
      }
    });

    // Allow Enter key to trigger filter
    positionInput?.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') filterBtn.click();
    });
    clubInput?.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') filterBtn.click();
    });
  })();

  // ============================================
  // SMOOTH SCROLL BEHAVIOR
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ============================================
  // FADE-IN ANIMATION FOR ELEMENTS ON SCROLL
  // ============================================
  (function(){
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe news cards, info cards, and player cards on scroll
    document.querySelectorAll('.news-card, .info-card, .player-card, .announcement').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  })();

  // ============================================
  // STAT COUNTER ANIMATION (Home page)
  // ============================================
  (function(){
    const stats = document.querySelectorAll('.stat-box p');
    if (!stats.length) return;

    let animated = false;
    const animateStats = function() {
      if (animated) return;
      animated = true;

      stats.forEach(stat => {
        const text = stat.textContent;
        const numbers = text.match(/\d+/);
        
        if (numbers) {
          const target = parseInt(numbers[0]);
          const prefix = text.substring(0, text.indexOf(numbers[0]));
          const suffix = text.substring(text.indexOf(numbers[0]) + numbers[0].length);
          
          let current = 0;
          const increment = Math.ceil(target / 50);
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              current = target;
              clearInterval(timer);
            }
            stat.textContent = prefix + current + suffix;
          }, 30);
        }
      });
    };

    // Trigger animation when stats section is visible
    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
      const observer = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          animateStats();
          observer.unobserve(statsSection);
        }
      });
      observer.observe(statsSection);
    }
  })();

});
