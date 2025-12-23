document.addEventListener('DOMContentLoaded', () => {
  console.log('Job Dashboard JS and animations loaded successfully');

  const body = document.body;

  /* ----------------------------------
   * NAVBAR: MOBILE TOGGLE
   * ---------------------------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  const closeNav = () => {
    if (!navToggle || !navLinks) return;
    navToggle.classList.remove('nav-toggle-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('nav-links-open');
    body.classList.remove('no-scroll');
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.classList.toggle('nav-toggle-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navLinks.classList.toggle('nav-links-open', isOpen);

      if (isOpen) {
        body.classList.add('no-scroll');
      } else {
        body.classList.remove('no-scroll');
      }
    });

    // Close mobile nav when a link is clicked
    navLinks.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.tagName.toLowerCase() === 'a') {
        closeNav();
      }
    });
  }

  /* ----------------------------------
   * SMOOTH SCROLL FOR INTERNAL LINKS
   * ---------------------------------- */
  const internalLinks = document.querySelectorAll('a[href^="#"]');

  internalLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || !href.startsWith('#')) return;

      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      event.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ----------------------------------
   * FOOTER YEAR
   * ---------------------------------- */
  const yearSpans = document.querySelectorAll('#current-year');
  const currentYear = new Date().getFullYear();
  yearSpans.forEach((span) => {
    span.textContent = String(currentYear);
  });

  /* ----------------------------------
   * SECTION REVEAL ANIMATIONS
   * ---------------------------------- */
  const animatedSections = document.querySelectorAll(
    '.hero, .features, .contact, .jobs-intro, .jobs-controls, .jobs-list-section'
  );

  animatedSections.forEach((section) => {
    const el = section;
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = 'opacity 420ms ease-out, transform 420ms ease-out';
  });

  const sectionObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target;
          target.style.opacity = '1';
          target.style.transform = 'translateY(0)';
          observer.unobserve(target);
        }
      });
    },
    {
      threshold: 0.18,
    }
  );

  animatedSections.forEach((section) => sectionObserver.observe(section));

  /* ----------------------------------
   * JOBS PAGE: SEARCH + FILTERS + DYNAMIC IMAGES
   * ---------------------------------- */
  const searchInput = document.getElementById('job-search');
  const locationFilter = document.getElementById('location-filter');
  const typeFilter = document.getElementById('type-filter');
  const clearFiltersBtn = document.getElementById('clear-filters');
  const jobCards = Array.from(document.querySelectorAll('.job-card'));
  const jobsCountEl = document.querySelector('.jobs-count');

  const isJobsPage =
    searchInput || locationFilter || typeFilter || jobCards.length > 0 || jobsCountEl;

  // Map companies / roles to their logo assets
  const highlightedRoleImageMap = {
    'techpulse labs': 'assets/images/company-techpulse.svg',
    techpulse: 'assets/images/company-techpulse.svg',
    finpath: 'assets/images/company-finpath.svg',
    'stealth fintech': 'assets/images/company-finpath.svg',
    healthplus: 'assets/images/company-healthplus.svg',
  };

  const getLogoForJobCard = (card) => {
    const companyEl = card.querySelector('.company');
    const titleEl = card.querySelector('.job-title');

    const companyNameRaw = companyEl ? companyEl.textContent.trim().toLowerCase() : '';
    const titleRaw = titleEl ? titleEl.textContent.trim().toLowerCase() : '';

    // Prefer company-based mapping
    if (companyNameRaw in highlightedRoleImageMap) {
      return {
        src: highlightedRoleImageMap[companyNameRaw],
        alt: `${companyEl.textContent.trim()} logo`,
      };
    }

    // Fallbacks based on title keywords
    if (titleRaw.includes('frontend') || titleRaw.includes('ui')) {
      return {
        src: 'assets/images/company-techpulse.svg',
        alt: `${titleEl.textContent.trim()} role`,
      };
    }

    if (titleRaw.includes('manager') || titleRaw.includes('lead')) {
      return {
        src: 'assets/images/company-finpath.svg',
        alt: `${titleEl.textContent.trim()} role`,
      };
    }

    return {
      src: 'assets/images/company-generic.svg',
      alt: companyEl && companyEl.textContent.trim()
        ? `${companyEl.textContent.trim()} company`
        : 'Company logo',
    };
  };

  const attachHighlightedRoleImages = () => {
    if (!isJobsPage || jobCards.length === 0) return;

    jobCards.forEach((card) => {
      const header = card.querySelector('.job-card-header');
      if (!header) return;

      let logoImg = header.querySelector('img.job-logo');
      const { src, alt } = getLogoForJobCard(card);

      // If no image exists in the header, insert one as the first child
      if (!logoImg) {
        logoImg = document.createElement('img');
        logoImg.className = 'job-logo';
        header.insertBefore(logoImg, header.firstChild);
      }

      logoImg.src = src;
      logoImg.alt = alt;
    });

    console.log('Highlighted Roles images loaded successfully');
  };

  const updateJobsCount = (visibleCount) => {
    if (!jobsCountEl) return;
    const total = jobCards.length;
    if (visibleCount === 0) {
      jobsCountEl.textContent = 'No roles match your filters.';
    } else if (visibleCount === total) {
      jobsCountEl.textContent = `${total} roles · showing all`;
    } else {
      jobsCountEl.textContent = `${visibleCount} of ${total} roles shown`;
    }
  };

  const applyJobFilters = () => {
    if (!isJobsPage) return;

    const searchTerm = (searchInput && searchInput.value.trim().toLowerCase()) || '';
    const selectedLocation =
      (locationFilter && locationFilter.value) && locationFilter.value !== 'all'
        ? locationFilter.value
        : 'all';
    const selectedType =
      (typeFilter && typeFilter.value) && typeFilter.value !== 'all'
        ? typeFilter.value
        : 'all';

    let visibleCount = 0;

    jobCards.forEach((card) => {
      const titleEl = card.querySelector('.job-title');
      const companyEl = card.querySelector('.company');

      const titleText = titleEl ? titleEl.textContent.toLowerCase() : '';
      const companyText = companyEl ? companyEl.textContent.toLowerCase() : '';

      const matchesSearch =
        !searchTerm || titleText.includes(searchTerm) || companyText.includes(searchTerm);

      const cardLocation = card.getAttribute('data-location') || '';
      const cardType = card.getAttribute('data-type') || '';

      const matchesLocation =
        selectedLocation === 'all' || cardLocation === selectedLocation;
      const matchesType = selectedType === 'all' || cardType === selectedType;

      const isVisible = matchesSearch && matchesLocation && matchesType;

      if (isVisible) {
        card.classList.remove('is-hidden');
        visibleCount += 1;
      } else {
        card.classList.add('is-hidden');
      }
    });

    updateJobsCount(visibleCount);
  };

  if (isJobsPage) {
    // Attach dynamic company / role imagery
    attachHighlightedRoleImages();

    // Subtle entrance animation for job cards
    jobCards.forEach((card, index) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      card.style.transition =
        (card.style.transition || '') +
        (card.style.transition ? ', ' : '') +
        'opacity 260ms ease-out, transform 260ms ease-out';

      const delay = 80 + index * 60;
      window.setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, delay);
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        applyJobFilters();
      });
    }

    if (locationFilter) {
      locationFilter.addEventListener('change', () => {
        applyJobFilters();
      });
    }

    if (typeFilter) {
      typeFilter.addEventListener('change', () => {
        applyJobFilters();
      });
    }

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', (event) => {
        event.preventDefault();
        if (searchInput) searchInput.value = '';
        if (locationFilter) locationFilter.value = 'all';
        if (typeFilter) typeFilter.value = 'all';
        applyJobFilters();
      });
    }

    applyJobFilters();
  }

  /* ----------------------------------
   * JOB CARD HOVER ENHANCEMENTS (JS-DRIVEN)
   * ---------------------------------- */
  jobCards.forEach((card) => {
    const existingTransition = card.style.transition || '';
    const extraTransition = 'box-shadow 180ms ease-out, transform 180ms ease-out';
    card.style.transition = existingTransition
      ? `${existingTransition}, ${extraTransition}`
      : extraTransition;

    card.addEventListener('pointerenter', () => {
      card.style.transform = 'translateY(-4px) scale(1.01)';
      card.style.boxShadow = '0 24px 50px rgba(15, 23, 42, 0.98)';
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = 'translateY(0) scale(1)';
      card.style.boxShadow = '';
    });
  });

  /* ----------------------------------
   * JOB DETAILS MODAL
   * ---------------------------------- */
  const modalOverlay = document.getElementById('job-modal-overlay');
  const modalCloseBtn = document.getElementById('job-modal-close');
  const modalTitle = document.getElementById('job-modal-title');
  const modalCompany = document.getElementById('job-modal-company');
  const modalLocation = document.getElementById('job-modal-location');
  const modalDescription = document.getElementById('job-modal-description');

  let lastFocusedElement = null;

  const openJobModalFromCard = (card) => {
    if (!modalOverlay || !modalTitle || !modalCompany || !modalLocation || !modalDescription) {
      return;
    }

    const titleEl = card.querySelector('.job-title');
    const companyEl = card.querySelector('.company');
    const locationEl = card.querySelector('.job-location');

    const title = titleEl ? titleEl.textContent.trim() : 'Job details';
    const company = companyEl ? companyEl.textContent.trim() : '';
    const location = locationEl
      ? locationEl.textContent.trim()
      : card.getAttribute('data-location') || '';
    const description = card.getAttribute('data-description') || '';

    modalTitle.textContent = title;
    modalCompany.textContent = company;
    modalLocation.textContent = location;
    modalDescription.textContent = description;

    lastFocusedElement = document.activeElement;

    modalOverlay.classList.add('modal-open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    body.classList.add('no-scroll');

    // Focus close button for accessibility
    if (modalCloseBtn) {
      modalCloseBtn.focus();
    }
  };

  const closeJobModal = () => {
    if (!modalOverlay) return;

    modalOverlay.classList.remove('modal-open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    body.classList.remove('no-scroll');

    if (lastFocusedElement && lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  };

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (event) => {
      if (event.target === modalOverlay) {
        closeJobModal();
      }
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => {
      closeJobModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'Esc') {
      closeJobModal();
    }
  });

  // Attach open handlers to job detail buttons
  jobCards.forEach((card) => {
    const detailsBtn = card.querySelector('.job-details-btn');
    if (!detailsBtn) return;

    detailsBtn.addEventListener('click', () => {
      openJobModalFromCard(card);
    });
  });
});
