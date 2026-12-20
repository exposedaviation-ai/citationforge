(() => {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerState(isOpen) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerState(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Navigation Highlighting on Scroll
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Hero Blueprint Interactive Tabs
     ------------------------------------------------------------------------ */
  const blueprintTabs = Array.from(document.querySelectorAll('[data-blueprint-tab]'));
  const blueprintPanels = {
    entity: document.getElementById('panel-entity'),
    evidence: document.getElementById('panel-evidence'),
    access: document.getElementById('panel-access'),
  };

  function activateBlueprintTab(tabKey) {
    blueprintTabs.forEach((tab) => {
      const isSelected = tab.dataset.blueprintTab === tabKey;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    Object.entries(blueprintPanels).forEach(([key, panel]) => {
      if (!panel) return;
      const isActive = key === tabKey;
      panel.hidden = !isActive;
      panel.classList.toggle('is-active', isActive);
    });
  }

  blueprintTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activateBlueprintTab(tab.dataset.blueprintTab);
    });

    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + blueprintTabs.length) % blueprintTabs.length;
      const nextTab = blueprintTabs[nextIndex];
      activateBlueprintTab(nextTab.dataset.blueprintTab);
      nextTab.focus();
    });
  });

  /* ------------------------------------------------------------------------
     5. Package Selection Pre-Fill
     ------------------------------------------------------------------------ */
  const packageSelect = document.getElementById('package-select');
  const enquiryForm = document.getElementById('enquiry-form');
  const enquiryOutput = document.getElementById('enquiry-output');

  function ensureFormVisible() {
    if (enquiryForm && enquiryOutput) {
      enquiryForm.hidden = false;
      enquiryOutput.hidden = true;
    }
  }

  document.querySelectorAll('.select-package-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenPackage = btn.dataset.package;
      ensureFormVisible();
      if (packageSelect && chosenPackage) {
        packageSelect.value = chosenPackage;
      }
      const nameInput = document.getElementById('full-name');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 350);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Sample Work Filtering
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((btn) => btn.classList.toggle('is-active', btn === button));

      projectCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Sample Architecture Brief Modal
     ------------------------------------------------------------------------ */
  const SAMPLE_BRIEFS = {
    meridian: {
      badge: 'Sample Work — B2B FinTech SaaS',
      title: 'Meridian Ledger: Compliance & Comparison Architecture',
      packageAlignment: 'Modeled on AI Visibility Growth ($499)',
      challenge:
        'In this demonstration scenario, a multi-region treasury SaaS platform hides core capabilities behind generic marketing headlines and scattered support docs, making it difficult for retrieval systems to verify integrations or compliance posture.',
      interventions: [
        'Introduced a direct-answer summary block specifying target company size, supported currencies, and deployment model.',
        'Built a structured HTML comparison matrix contrasting treasury modules without ambiguous marketing jargon.',
        'Added SoftwareApplication and FAQPage JSON-LD connecting product specifications to public documentation URLs.',
        'Mapped buyer-evaluation questions (e.g., audit logs, ERP connectors, SOC 2 alignment scope) into dedicated FAQ entries.'
      ],
      note: 'This is a fictional sample demonstration illustrating structural methodology—not a real client engagement or performance claim.'
    },
    vespera: {
      badge: 'Sample Work — Cross-Border Advisory',
      title: 'Vespera Advisory: Entity & Practice Disambiguation',
      packageAlignment: 'Modeled on AI Visibility Audit ($149) + Growth ($499)',
      challenge:
        'In this demonstration scenario, an international consultancy uses nearly identical copy across three regional practice pages, causing search engines to confuse which jurisdictions each service covers.',
      interventions: [
        'Separated overlapping practice pages with explicit regional scope headers, service boundaries, and jurisdictional terminology.',
        'Connected Organization, ProfessionalService, and Person schemas to clarify partner credentials and authorship.',
        'Structured concise engagement-timeline and intake expectations so prospective clients and answer engines parse scope accurately.',
        'Cleaned up internal anchor text and canonical tags across regional landing pages.'
      ],
      note: 'This is a fictional sample demonstration illustrating structural methodology—not a real client engagement or performance claim.'
    },
    kestrel: {
      badge: 'Sample Work — Technical Hardware',
      title: 'Kestrel Acoustic: Spec-to-Schema Documentation',
      packageAlignment: 'Modeled on AI Visibility Partner ($750/month)',
      challenge:
        'In this demonstration scenario, specialized acoustic testing equipment specifications are locked inside downloadable PDF datasheets, leaving the public web pages thin on measurable technical details.',
      interventions: [
        'Converted critical datasheet parameters (frequency range, tolerances, mounting standards) into clean semantic HTML tables.',
        'Implemented Product and TechArticle JSON-LD linking hardware models to installation guides and compatibility notes.',
        'Added structured Q&A blocks addressing common procurement and calibration questions.',
        'Maintained downloadable PDFs as secondary assets while making HTML pages the primary canonical source.'
      ],
      note: 'This is a fictional sample demonstration illustrating structural methodology—not a real client engagement or performance claim.'
    }
  };

  const sampleModal = document.getElementById('sample-modal');
  const modalBadge = document.getElementById('modal-badge');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalEnquireBtn = document.getElementById('modal-enquire-btn');
  let lastFocusedTrigger = null;

  function renderModalBlock(headingText, content, isList = false) {
    const block = document.createElement('div');
    block.className = 'modal-block';

    const heading = document.createElement('h4');
    heading.textContent = headingText;
    block.appendChild(heading);

    if (isList && Array.isArray(content)) {
      const list = document.createElement('ul');
      content.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
      block.appendChild(list);
    } else {
      const para = document.createElement('p');
      para.textContent = content;
      block.appendChild(para);
    }

    return block;
  }

  function openSampleModal(sampleKey, triggerEl) {
    const data = SAMPLE_BRIEFS[sampleKey];
    if (!data || !sampleModal || !modalBody || !modalTitle || !modalBadge) return;

    lastFocusedTrigger = triggerEl || null;
    modalBadge.textContent = data.badge;
    modalTitle.textContent = data.title;
    modalBody.replaceChildren(
      renderModalBlock('Scenario & Structural Gap', data.challenge),
      renderModalBlock('Architectural Interventions', data.interventions, true),
      renderModalBlock('Reference Package Alignment', data.packageAlignment),
      renderModalBlock('Transparency Note', data.note)
    );

    sampleModal.hidden = false;
    document.body.classList.add('modal-open');
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeSampleModal() {
    if (!sampleModal || sampleModal.hidden) return;
    sampleModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  document.querySelectorAll('.inspect-sample-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openSampleModal(btn.dataset.sample, btn);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeSampleModal);
  }

  if (modalEnquireBtn) {
    modalEnquireBtn.addEventListener('click', () => {
      closeSampleModal();
      ensureFormVisible();
    });
  }

  if (sampleModal) {
    sampleModal.addEventListener('click', (event) => {
      if (event.target === sampleModal) {
        closeSampleModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !sampleModal.hidden) {
        closeSampleModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. FAQ Accordion & Category Filter
     ------------------------------------------------------------------------ */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));
  const faqFilterBtns = Array.from(document.querySelectorAll('[data-faq-filter]'));
  const faqItems = Array.from(document.querySelectorAll('[data-faq-cat]'));
  const faqGroups = Array.from(document.querySelectorAll('[data-faq-group]'));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });

  faqFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.faqFilter;
      faqFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

      faqItems.forEach((item) => {
        item.hidden = filter !== 'all' && item.dataset.faqCat !== filter;
      });
      faqGroups.forEach((heading) => {
        heading.hidden = filter !== 'all' && heading.dataset.faqGroup !== filter;
      });
    });
  });

  /* ------------------------------------------------------------------------
     9. Contact Form Validation & Local Enquiry Brief Builder
     ------------------------------------------------------------------------ */
  const fullNameInput = document.getElementById('full-name');
  const workEmailInput = document.getElementById('work-email');
  const websiteUrlInput = document.getElementById('website-url');
  const primaryMarketInput = document.getElementById('primary-market');
  const projectNotesInput = document.getElementById('project-notes');

  const errorFullName = document.getElementById('error-full-name');
  const errorWorkEmail = document.getElementById('error-work-email');
  const errorWebsiteUrl = document.getElementById('error-website-url');
  const errorProjectNotes = document.getElementById('error-project-notes');

  const briefPreview = document.getElementById('brief-preview');
  const copyBriefBtn = document.getElementById('copy-brief-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  const resetFormBtn = document.getElementById('reset-form-btn');

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    inputEl.classList.toggle('has-error', Boolean(message));
    inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    errorEl.textContent = message;
  }

  function normalizeUrl(rawValue) {
    const trimmed = rawValue.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  }

  function isValidHttpUrl(value) {
    try {
      const parsed = new URL(normalizeUrl(value));
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
    } catch {
      return false;
    }
  }

  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      let hasErrors = false;
      const nameVal = fullNameInput ? fullNameInput.value.trim() : '';
      const emailVal = workEmailInput ? workEmailInput.value.trim() : '';
      const urlVal = websiteUrlInput ? websiteUrlInput.value.trim() : '';
      const marketVal = primaryMarketInput ? primaryMarketInput.value.trim() : '';
      const notesVal = projectNotesInput ? projectNotesInput.value.trim() : '';
      const packageVal = packageSelect ? packageSelect.value : 'Not specified';

      if (nameVal.length < 2) {
        setFieldError(fullNameInput, errorFullName, 'Please enter your full name.');
        hasErrors = true;
      } else setFieldError(fullNameInput, errorFullName, '');

      if (!isValidEmail(emailVal)) {
        setFieldError(workEmailInput, errorWorkEmail, 'Please enter a valid work email address.');
        hasErrors = true;
      } else setFieldError(workEmailInput, errorWorkEmail, '');

      if (!isValidHttpUrl(urlVal)) {
        setFieldError(websiteUrlInput, errorWebsiteUrl, 'Please enter a valid website domain or URL (e.g. https://example.com).');
        hasErrors = true;
      } else setFieldError(websiteUrlInput, errorWebsiteUrl, '');

      if (notesVal.length < 12) {
        setFieldError(projectNotesInput, errorProjectNotes, 'Please share a brief summary of your goals (at least 12 characters).');
        hasErrors = true;
      } else setFieldError(projectNotesInput, errorProjectNotes, '');

      if (hasErrors) {
        const firstInvalid = enquiryForm.querySelector('.has-error');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const submitButton = enquiryForm.querySelector('button[type="submit"]');
      const originalButtonText = submitButton ? submitButton.textContent : '';
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting securely…';
      }
      if (copyFeedback) copyFeedback.textContent = '';

      try {
        const response = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: nameVal,
            workEmail: emailVal,
            websiteUrl: normalizeUrl(urlVal),
            package: packageVal,
            primaryMarket: marketVal,
            projectNotes: notesVal,
            companyFax: document.getElementById('company-fax')?.value || ''
          })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'We could not submit your enquiry. Please try again.');

        if (briefPreview && enquiryOutput) {
          briefPreview.textContent = [
            'CiteAnvil — ENQUIRY RECEIVED',
            '========================================',
            result.message || 'Thank you. Your enquiry has been received.',
            result.reference ? `Reference: ${result.reference}` : '',
            '',
            'We have securely recorded your enquiry.'
          ].filter(Boolean).join('\\n');
          enquiryForm.hidden = true;
          enquiryOutput.hidden = false;
          const badge = enquiryOutput.querySelector('.output-badge');
          if (badge) badge.textContent = 'Submitted Securely';
          const heading = enquiryOutput.querySelector('h3');
          if (heading) heading.textContent = 'Your Enquiry Has Been Received';
          const note = enquiryOutput.querySelector('.output-note');
          if (note) note.textContent = 'Your details have been saved securely. You can keep the reference below for your records.';
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Submission failed. Please try again.';
        window.alert(message);
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalButtonText;
        }
      }
    });
  }

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      ensureFormVisible();
      if (fullNameInput) fullNameInput.focus();
    });
  }

  if (copyBriefBtn && briefPreview) {
    copyBriefBtn.addEventListener('click', async () => {
      const text = briefPreview.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        if (copyFeedback) copyFeedback.textContent = 'Enquiry brief copied to clipboard.';
      } catch {
        // Fallback for restricted clipboard contexts
        const range = document.createRange();
        range.selectNodeContents(briefPreview);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        if (copyFeedback) copyFeedback.textContent = 'Brief selected — press Ctrl+C / Cmd+C to copy.';
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Subtle Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }
})();
