document.addEventListener('DOMContentLoaded', () => {
  initQuoteModal();
  initInquiryForm();
  initQuantityCounters();
});

/* ==========================================================================
   GET QUOTE MODAL CONTROLLER
   ========================================================================== */
function getQuoteModalMarkup() {
  return `
    <div class="quote-modal-overlay" id="quote-modal-overlay" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="quote-modal-title">
      <div class="quote-modal-card" id="quote-modal-card" data-lenis-prevent>
        <button type="button" class="quote-modal-close" id="quote-modal-close" aria-label="Close quotation modal">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div class="quote-modal-header">
          <h2 class="quote-modal-title" id="quote-modal-title">Request a Quotation</h2>
          <p class="quote-modal-subtitle">Transparent pricing with prompt response from our team.</p>
        </div>

        <form class="janta-inquiry-form quote-modal-form" id="quote-modal-form" novalidate>
          <div class="quote-modal-grid">
            <div class="quote-modal-row">
              <div class="form-group quote-form-group">
                <label class="quote-form-label" for="modal-quote-name">FULL NAME <span class="req-mark">*</span></label>
                <input type="text" id="modal-quote-name" name="name" class="form-control quote-form-control"
                  placeholder="Your name" required autocomplete="name">
              </div>

              <div class="form-group quote-form-group">
                <label class="quote-form-label" for="modal-quote-phone">PHONE NUMBER <span class="req-mark">*</span></label>
                <input type="tel" id="modal-quote-phone" name="phone" class="form-control quote-form-control"
                  placeholder="+91 98XXX XXXXX" required autocomplete="tel">
              </div>
            </div>

            <div class="quote-modal-row">
              <div class="form-group quote-form-group">
                <label class="quote-form-label" for="modal-quote-email">EMAIL ADDRESS</label>
                <input type="email" id="modal-quote-email" name="email" class="form-control quote-form-control"
                  placeholder="name@company.com" autocomplete="email">
              </div>

              <div class="form-group quote-form-group">
                <label class="quote-form-label" for="modal-quote-company">COMPANY / PROJECT</label>
                <input type="text" id="modal-quote-company" name="company" class="form-control quote-form-control"
                  placeholder="Firm or site name" autocomplete="organization">
              </div>
            </div>

            <div class="quote-modal-row">
              <div class="form-group quote-form-group">
                <label class="quote-form-label" for="modal-quote-category">PRODUCT CATEGORY <span class="req-mark">*</span></label>
                <div class="quote-select-wrap">
                  <select id="modal-quote-category" name="product" class="form-control quote-form-control" required>
                    <option value="" disabled selected>Select category...</option>
                    <option value="TMT Bars">TMT Bars</option>
                    <option value="MS Pipes">MS Pipes</option>
                    <option value="Pipes & Tubes">Pipes &amp; Tubes</option>
                    <option value="Structural Sections">Structural Sections</option>
                    <option value="Angles">Angles</option>
                    <option value="Channels">Channels</option>
                    <option value="Beams">Beams</option>
                    <option value="Sheets & Plates">Sheets &amp; Plates</option>
                    <option value="GI Sheets">GI Sheets</option>
                    <option value="Color Coated Sheets">Color Coated Sheets</option>
                    <option value="E250 / E350 Plates">E250 / E350 Plates</option>
                    <option value="Fusion Bonded Epoxy Coated TMT Bars">Fusion Bonded Epoxy Coated TMT Bars</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div class="form-group quote-form-group">
                <label class="quote-form-label" for="modal-quote-location">DELIVERY LOCATION</label>
                <input type="text" id="modal-quote-location" name="city" class="form-control quote-form-control"
                  placeholder="City / Site area">
              </div>
            </div>

            <div class="form-group quote-form-group quote-modal-full">
              <label class="quote-form-label" for="modal-quote-details">REQUIREMENT DETAILS</label>
              <textarea id="modal-quote-details" name="message"
                class="form-control quote-form-control quote-form-textarea"
                placeholder="Preferred brand, sizes, or delivery timeline"></textarea>
            </div>

            <div class="quote-modal-submit-wrap">
              <button type="submit" class="quote-modal-submit-btn form-submit-btn">
                Submit Quotation Request
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;
}

function initQuoteModal() {
  if (!document.getElementById('quote-modal-overlay')) {
    document.body.insertAdjacentHTML('beforeend', getQuoteModalMarkup());
  }

  const overlay = document.getElementById('quote-modal-overlay');
  const modalCard = document.getElementById('quote-modal-card');
  const closeBtn = document.getElementById('quote-modal-close');
  const form = document.getElementById('quote-modal-form');

  if (!overlay || !modalCard) return;

  let lastTriggerEl = null;

  const clearFormErrors = (targetForm) => {
    if (!targetForm) return;
    targetForm.querySelectorAll('.form-group.has-error').forEach((group) => {
      group.classList.remove('has-error');
      const errorMsg = group.querySelector('.form-error-msg');
      if (errorMsg) errorMsg.remove();
    });
  };

  const resetModalState = () => {
    const statusBox = modalCard.querySelector('.quote-modal-status');
    if (statusBox) statusBox.remove();
    const header = modalCard.querySelector('.quote-modal-header');
    if (header) header.style.display = '';
    if (form) {
      form.style.display = '';
      clearFormErrors(form);
    }
  };

  const openQuoteModal = (triggerEl) => {
    lastTriggerEl = triggerEl || document.activeElement;
    resetModalState();

    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }

    const firstInput = document.getElementById('modal-quote-name');
    if (firstInput) {
      setTimeout(() => {
        firstInput.focus({ preventScroll: true });
      }, 120);
    }
  };

  const closeQuoteModal = () => {
    if (!overlay.classList.contains('active')) return;

    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (window.lenis && typeof window.lenis.start === 'function') {
      window.lenis.start();
    }

    setTimeout(() => {
      if (!overlay.classList.contains('active')) {
        resetModalState();
      }
    }, 300);

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
  };

  // Delegate clicks from navbar Get Quote button (desktop + mobile drawer)
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.nav-btn-quote, .js-open-quote-modal');
    if (!trigger) return;
    e.preventDefault();
    openQuoteModal(trigger);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeQuoteModal);
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeQuoteModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeQuoteModal();
    }
  });

  window.closeQuoteModal = closeQuoteModal;
}

/* ==========================================================================
   INQUIRY FORM CONTROLLER
   ========================================================================== */
function initInquiryForm() {
  const forms = document.querySelectorAll('.janta-inquiry-form');

  if (forms.length === 0) return;

  forms.forEach(form => {
    if (form.dataset.quoteBound === 'true') return;
    form.dataset.quoteBound = 'true';

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (validateForm(form)) {
        // Submit Animation
        const submitBtn = form.querySelector('.form-submit-btn');
        const origBtnText = submitBtn.innerHTML;

        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <svg class="spinner" width="20" height="20" viewBox="0 0 50 50" style="animation: spin 1s linear infinite; margin-right: 0.5rem; display: inline;">
            <circle class="path" cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-miterlimit="10"></circle>
          </svg>
          Processing Request...
        `;

        // Simulate secure database logging & success presentation
        setTimeout(() => {
          // Reset button
          submitBtn.disabled = false;
          submitBtn.innerHTML = origBtnText;

          // Show inline success message in the card
          const quoteCard = form.closest('.premium-quote-card');
          const modalCard = form.closest('.quote-modal-card');

          if (quoteCard) {
            quoteCard.innerHTML = `
              <div class="inline-success-card" style="text-align: center; padding: 3rem 1.5rem; animation: fadeIn 0.6s ease forwards;">
                <div style="font-size: 4rem; color: #C62828; margin-bottom: 1.5rem; line-height: 1;">✓</div>
                <h3 style="font-family: 'Times New Roman', serif; font-size: 2.2rem; color: #111827; margin-bottom: 1rem; font-weight: 700;">Request Logged Successfully</h3>
                <p style="font-family: 'Inter', sans-serif; font-size: 1.05rem; line-height: 1.6; color: #4B5563; max-width: 500px; margin: 0 auto 2.5rem auto;">
                  Thank you for submitting. Our structural estimators will process the tonnage discount calculations and draft your catalog quotes within 2 hours.
                </p>
                <a href="index.html" class="btn btn-primary btn-magnetic" style="display: inline-flex; align-items: center; justify-content: center; padding: 0.8rem 2.5rem; border-radius: 999px; text-decoration: none;">
                  <span>Go to Homepage</span>
                </a>
              </div>
            `;
            if (window.lenis) {
              window.lenis.scrollTo(quoteCard, { offset: -120 });
            }
          } else if (modalCard) {
            const header = modalCard.querySelector('.quote-modal-header');
            if (header) header.style.display = 'none';
            form.style.display = 'none';

            const oldStatus = modalCard.querySelector('.quote-modal-status');
            if (oldStatus) oldStatus.remove();

            const statusEl = document.createElement('div');
            statusEl.className = 'quote-modal-status';
            statusEl.innerHTML = `
              <div class="quote-modal-status-icon" aria-hidden="true">✓</div>
              <h3 class="quote-modal-status-title">Request Logged Successfully</h3>
              <p class="quote-modal-status-text">
                Thank you for submitting. Our structural estimators will process the tonnage discount calculations and draft your catalog quotes within 2 hours.
              </p>
              <button type="button" class="quote-modal-submit-btn js-quote-status-done" style="max-width: 220px; margin: 0 auto;">
                Close
              </button>
            `;
            modalCard.appendChild(statusEl);

            const doneBtn = statusEl.querySelector('.js-quote-status-done');
            if (doneBtn && typeof window.closeQuoteModal === 'function') {
              doneBtn.addEventListener('click', window.closeQuoteModal);
            }
          }
          form.reset();
        }, 1500);
      }
    });

    // Clear errors on input/change
    const inputs = form.querySelectorAll('.form-control');
    inputs.forEach(input => {
      const clearError = () => {
        const group = input.closest('.form-group');
        if (group && group.classList.contains('has-error')) {
          group.classList.remove('has-error');
          const errorMsg = group.querySelector('.form-error-msg');
          if (errorMsg) errorMsg.remove();
        }
      };
      input.addEventListener('input', clearError);
      input.addEventListener('change', clearError);
    });
  });

  const successClose = document.getElementById('quote-success-close');
  const successOverlay = document.getElementById('quote-success-overlay');
  if (successClose && successOverlay) {
    successClose.addEventListener('click', () => {
      successOverlay.classList.remove('active');
      document.body.style.overflow = 'auto';
    });
  }
}

/* Form inputs validator */
function validateForm(form) {
  let isValid = true;
  const fields = form.querySelectorAll('.form-control');

  fields.forEach(field => {
    const value = field.value.trim();
    const group = field.closest('.form-group');
    const isRequired = field.hasAttribute('required');

    // Clear previous error
    if (group) {
      group.classList.remove('has-error');
      const oldMsg = group.querySelector('.form-error-msg');
      if (oldMsg) oldMsg.remove();
    }

    if (isRequired && value === '') {
      setError(field, 'This field is required');
      isValid = false;
    } else if (value !== '' && field.type === 'email') {
      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailPattern.test(value)) {
        setError(field, 'Please enter a valid email address');
        isValid = false;
      }
    } else if (value !== '' && field.name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '');
      const phonePattern = /^\+?[0-9\s()-]{10,18}$/;
      if (!phonePattern.test(value) || digitsOnly.length < 10 || digitsOnly.length > 15) {
        setError(field, 'Please enter a valid 10-digit phone number');
        isValid = false;
      }
    }
  });

  return isValid;
}

function setError(field, message) {
  const group = field.closest('.form-group');
  if (!group) return;

  group.classList.add('has-error');

  const errorSpan = document.createElement('span');
  errorSpan.className = 'form-error-msg';
  errorSpan.textContent = message;

  group.appendChild(errorSpan);
}

/* ==========================================================================
   QUANTITY UNIT SELECTOR & CALCULATOR
   ========================================================================== */
function initQuantityCounters() {
  const qtyWrappers = document.querySelectorAll('.quantity-selector-wrap');
  if (qtyWrappers.length === 0) return;

  qtyWrappers.forEach(wrap => {
    const input = wrap.querySelector('.quantity-input');
    const plusBtn = wrap.querySelector('.qty-btn-plus');
    const minusBtn = wrap.querySelector('.qty-btn-minus');

    if (!input || !plusBtn || !minusBtn) return;

    plusBtn.addEventListener('click', () => {
      let val = parseFloat(input.value) || 0;
      val = val + 1;
      input.value = val;
      input.dispatchEvent(new Event('change'));
    });

    minusBtn.addEventListener('click', () => {
      let val = parseFloat(input.value) || 0;
      if (val > 1) {
        val = val - 1;
        input.value = val;
        input.dispatchEvent(new Event('change'));
      }
    });
  });
}

// Add simple CSS spinner styles dynamically if not existing
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);
