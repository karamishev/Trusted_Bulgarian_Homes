/* ==========================================================
   Trusted Bulgarian Homes — site scripts
   Plain JavaScript, no libraries. Each section only runs on
   pages that contain the matching elements.
   ========================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. Header: mobile menu + shadow when scrolling
     --------------------------------------------------------- */
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-mobile-menu]');

  function setMenuOpen(open) {
    if (!toggle || !menu) return;
    if (open && header) {
      var bottom = Math.max(0, header.getBoundingClientRect().bottom);
      menu.style.setProperty('--menu-top', bottom + 'px');
    }
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.documentElement.classList.toggle('menu-open', open);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenuOpen(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenuOpen(false);
  });
  window.matchMedia('(min-width: 1181px)').addEventListener('change', function (e) {
    if (e.matches) setMenuOpen(false);
  });

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------
     2. Gentle fade-in of sections as they scroll into view
     --------------------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ---------------------------------------------------------
     3. Properties page: filters (region, type, price, bedrooms)
     --------------------------------------------------------- */
  var filterForm = document.querySelector('[data-filters]');
  if (filterForm) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-property]'));
    var countEl = document.querySelector('[data-count]');
    var emptyEl = document.querySelector('[data-empty]');
    var keys = ['region', 'type', 'price', 'beds'];

    var applyFilters = function () {
      var v = {};
      keys.forEach(function (k) {
        v[k] = filterForm.elements[k] ? filterForm.elements[k].value : '';
      });

      var shown = 0;
      cards.forEach(function (card) {
        var d = card.dataset;
        var match =
          (!v.region || d.region === v.region) &&
          (!v.type || d.type === v.type) &&
          (!v.price || Number(d.price) <= Number(v.price)) &&
          (!v.beds || Number(d.beds) >= Number(v.beds));
        card.hidden = !match;
        if (match) shown++;
      });
      if (countEl) countEl.textContent = String(shown);
      if (emptyEl) emptyEl.hidden = shown > 0;

      // Keep the filters in the address bar so a filtered list can be shared
      var params = new URLSearchParams();
      keys.forEach(function (k) {
        if (v[k]) params.set(k, v[k]);
      });
      var query = params.toString();
      try {
        history.replaceState(null, '', query ? '?' + query : location.pathname);
      } catch (err) {
        /* some browsers block this for local files — filtering still works */
      }
    };

    // Apply filters from the address, e.g. properties.html?region=coast
    var urlParams = new URLSearchParams(location.search);
    keys.forEach(function (k) {
      var value = urlParams.get(k);
      var select = filterForm.elements[k];
      if (value && select) {
        var exists = Array.prototype.some.call(select.options, function (o) {
          return o.value === value;
        });
        if (exists) select.value = value;
      }
    });

    filterForm.addEventListener('change', applyFilters);
    filterForm.addEventListener('reset', function () {
      setTimeout(applyFilters);
    });
    var resetBtn = document.querySelector('[data-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        filterForm.reset();
      });
    }
    applyFilters();
  }

  /* ---------------------------------------------------------
     4. Property pages: photo gallery (lightbox)
     --------------------------------------------------------- */
  var lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    var images = JSON.parse(lightbox.dataset.images || '[]');
    var lbImg = lightbox.querySelector('[data-lb-img]');
    var lbCount = lightbox.querySelector('[data-lb-count]');
    var index = 0;

    var showImage = function (i) {
      index = (i + images.length) % images.length;
      lbImg.src = images[index];
      lbImg.alt = 'Photo ' + (index + 1) + ' of ' + images.length;
      lbCount.textContent = index + 1 + ' / ' + images.length;
    };

    document.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showImage(Number(btn.dataset.open));
        lightbox.showModal();
      });
    });
    lightbox.querySelector('[data-lb-close]').addEventListener('click', function () {
      lightbox.close();
    });
    lightbox.querySelector('[data-lb-prev]').addEventListener('click', function () {
      showImage(index - 1);
    });
    lightbox.querySelector('[data-lb-next]').addEventListener('click', function () {
      showImage(index + 1);
    });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showImage(index - 1);
      if (e.key === 'ArrowRight') showImage(index + 1);
    });
  }

  /* ---------------------------------------------------------
     5. Contact page: enquiry form
     - Pre-fills from links like contact.html?property=...&interest=check
     - Checks required fields
     - Sends to the form service set in data-endpoint on the <form>,
       or (if empty) opens the visitor's email app with the message
     --------------------------------------------------------- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var params = new URLSearchParams(location.search);
    var interestSelect = form.querySelector('#interest');

    var property = params.get('property');
    if (property) {
      var propField = form.querySelector('[data-property-field]');
      var box = document.querySelector('[data-regarding]');
      var boxText = document.querySelector('[data-regarding-text]');
      if (propField) propField.value = property;
      if (box && boxText) {
        boxText.textContent = property;
        box.hidden = false;
      }
      if (interestSelect && !interestSelect.value) interestSelect.value = 'full';
    }

    var interestParam = params.get('interest');
    if (interestParam && interestSelect) {
      var hasOption = Array.prototype.some.call(interestSelect.options, function (o) {
        return o.value === interestParam;
      });
      if (hasOption) interestSelect.value = interestParam;
    }

    var showError = function (name, show) {
      var el = form.querySelector('[data-error-for="' + name + '"]');
      var input = form.querySelector('[name="' + name + '"]');
      if (el) el.hidden = !show;
      if (input) input.setAttribute('aria-invalid', String(show));
    };

    var validate = function () {
      var data = new FormData(form);
      var email = String(data.get('email') || '').trim();
      var checks = {
        name: String(data.get('name') || '').trim().length > 1,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
        interest: Boolean(data.get('interest')),
        message: String(data.get('message') || '').trim().length > 4,
        consent: data.get('consent') === 'on',
      };
      var firstInvalid = null;
      Object.keys(checks).forEach(function (name) {
        showError(name, !checks[name]);
        if (!checks[name] && !firstInvalid) firstInvalid = name;
      });
      if (firstInvalid) form.querySelector('[name="' + firstInvalid + '"]').focus();
      return !firstInvalid;
    };

    // Clear an error as soon as the visitor fixes the field
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') showError(e.target.name, false);
    });

    var showSuccess = function (message) {
      var wrap = document.querySelector('[data-form-wrap]');
      var success = document.querySelector('[data-success]');
      var text = document.querySelector('[data-success-text]');
      if (message && text) text.textContent = message;
      if (wrap) wrap.hidden = true;
      if (success) {
        success.hidden = false;
        success.focus();
      }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[data-status]');
      if (status) status.hidden = true;
      if (!validate()) return;

      var data = new FormData(form);
      if (data.get('website')) return; // spam trap filled in — silently ignore

      var endpoint = form.dataset.endpoint;
      var button = form.querySelector('[data-submit]');

      if (endpoint) {
        var label = button ? button.innerHTML : '';
        if (button) {
          button.disabled = true;
          button.textContent = 'Sending…';
        }
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (res) {
            if (!res.ok) throw new Error(String(res.status));
            showSuccess();
          })
          .catch(function () {
            if (status) {
              status.textContent =
                'Sorry, your message could not be sent. Please email us at ' + form.dataset.email + '.';
              status.hidden = false;
            }
          })
          .finally(function () {
            if (button) {
              button.disabled = false;
              button.innerHTML = label;
            }
          });
        return;
      }

      // No form service connected yet: open the visitor's email app with the message filled in
      var areas = data.getAll('areas').join(', ');
      var interestText = interestSelect && interestSelect.selectedOptions[0] ? interestSelect.selectedOptions[0].text : '';
      var lines = [
        'Name: ' + data.get('name'),
        'Email: ' + data.get('email'),
        data.get('phone') ? 'Phone: ' + data.get('phone') : '',
        data.get('country') ? 'Country: ' + data.get('country') : '',
        'Interest: ' + interestText,
        data.get('budget') ? 'Budget: ' + data.get('budget') : '',
        areas ? 'Areas: ' + areas : '',
        data.get('property') ? 'Property: ' + data.get('property') : '',
        'Preferred contact: ' + data.get('contact_method'),
        '',
        String(data.get('message')),
      ].filter(function (line, i, arr) {
        return line !== '' || arr[i - 1] !== '';
      });
      var subject = 'Website enquiry from ' + data.get('name');
      window.location.href =
        'mailto:' +
        form.dataset.email +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(lines.join('\n'));
      showSuccess(
        'Your email app should now open with your message ready to send. If it didn’t, please email us directly at ' +
          form.dataset.email +
          '.'
      );
    });
  }
})();
