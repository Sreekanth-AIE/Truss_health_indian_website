(function () {
  var EMAIL = 'info@trusshealth.ai';

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var navLinks = document.getElementById('nav-links');

  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', function () {
    setMenu(!navLinks.classList.contains('open'));
  });

  document.addEventListener('click', function (e) {
    if (navLinks.classList.contains('open') && !e.target.closest('.nav-in')) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Footer: © 2026 becomes © 2026–2027 next year, and so on ---------- */
  var copyrightYears = document.querySelector('.copyright-years');
  var thisYear = new Date().getFullYear();
  if (thisYear > 2026) copyrightYears.textContent = '2026–' + thisYear;

  /* ---------- Cookies: Google Analytics runs only after the visitor accepts ----------
     The tag is Google's Tag Manager code; what it measures is set at tagmanager.google.com.
     It loads only on trusshealth.ai, so test copies of the site don't count as visits. */
  var TAG_ID = 'GTM-WFCFF57C';
  var ANSWER_KEY = 'truss-cookies';
  var cookieBox;
  var analyticsOn = false;

  function savedAnswer() {
    try { return localStorage.getItem(ANSWER_KEY); } catch (e) { return null; }
  }

  function startAnalytics() {
    if (analyticsOn || !/(^|\.)trusshealth\.ai$/.test(location.hostname)) return;
    analyticsOn = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + TAG_ID;
    document.head.appendChild(tag);
  }

  function deleteAnalyticsCookies() {
    document.cookie.split('; ').forEach(function (cookie) {
      var name = cookie.split('=')[0];
      if (/^_ga/.test(name)) document.cookie = name + '=; Max-Age=0; Path=/; Domain=trusshealth.ai';
    });
  }

  function answerCookies(answer) {
    try { localStorage.setItem(ANSWER_KEY, answer); } catch (e) { /* asked again on the next page */ }
    cookieBox.remove();
    cookieBox = null;
    if (answer === 'yes') startAnalytics();
    else if (analyticsOn) location.reload(); /* the only way to stop a running tag */
  }

  function askCookies() {
    if (cookieBox) return;
    cookieBox = document.createElement('section');
    cookieBox.className = 'cookie-box';
    cookieBox.tabIndex = -1;
    cookieBox.setAttribute('aria-label', 'Cookies');
    cookieBox.innerHTML = '<p><strong>This website uses cookies</strong> We use Google Analytics cookies ' +
      'to understand how people use our website. <a>Privacy policy</a></p>' +
      '<div class="cookie-answers"><button type="button" class="btn btn-ghost" value="no">Reject cookies</button>' +
      '<button type="button" class="btn btn-ghost" value="yes">Accept cookies</button></div>';
    cookieBox.querySelector('a').href = document.querySelector('.foot-meta a[href$="privacy"]').href;
    cookieBox.querySelectorAll('button').forEach(function (button) {
      button.addEventListener('click', function () { answerCookies(button.value); });
    });
    document.body.prepend(cookieBox);
  }

  document.querySelectorAll('.cookie-settings button, .policy-cookies').forEach(function (button) {
    button.addEventListener('click', function () {
      askCookies();
      cookieBox.focus();
    });
  });

  if (savedAnswer() === 'yes') startAnalytics();
  else if (savedAnswer() === 'no') deleteAnalyticsCookies();
  else askCookies();

  /* ---------- Scroll-in animations ---------- */
  function onVisible(elements, threshold, callback) {
    if (!('IntersectionObserver' in window)) {
      elements.forEach(callback);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          callback(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: threshold });
    elements.forEach(function (el) { io.observe(el); });
  }

  onVisible(document.querySelectorAll('.reveal'), 0.14, function (el) {
    el.classList.add('is-visible');
  });

  onVisible(document.querySelectorAll('.chart'), 0.3, function (el) {
    el.classList.add('is-drawn');
  });

  /* ---------- About: in-page navigation ---------- */
  var jump = document.querySelector('.jump');

  if (jump) {
    var siteNav = document.querySelector('.site-nav');
    var jumpLinks = jump.querySelectorAll('a[href^="#"]');
    var targets = [];

    // The bar sits under the sticky header, whose height changes with the screen
    var setNavHeight = function () {
      document.documentElement.style.setProperty('--nav-h', siteNav.offsetHeight + 'px');
    };
    setNavHeight();
    window.addEventListener('resize', setNavHeight);

    jumpLinks.forEach(function (link) {
      var target = document.querySelector(link.getAttribute('href'));
      if (target) targets.push({ link: link, el: target });
    });

    // The current section is the last one whose top has passed the bars
    var markCurrent = function () {
      var line = siteNav.offsetHeight + jump.offsetHeight + 80;
      var current = targets[0];
      targets.forEach(function (t) {
        if (t.el.getBoundingClientRect().top <= line) current = t;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = targets[targets.length - 1];
      }
      targets.forEach(function (t) {
        if (t === current) t.link.setAttribute('aria-current', 'true');
        else t.link.removeAttribute('aria-current');
      });
    };

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        markCurrent();
        ticking = false;
      });
    }, { passive: true });
    markCurrent();
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  /* ---------- Dialogs ---------- */
  document.querySelectorAll('dialog.modal').forEach(function (dialog) {
    dialog.querySelector('.modal-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  });

  function mailto(subject, body) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  /* ---------- Rotating boxes (office cards, news) ----------
     Hovering with a mouse, holding a finger on it, keyboard focus or scrolling it off screen pauses the box. */
  function pauseWhileInUse(box) {
    var holds = {};

    function hold(reason, on) {
      holds[reason] = on;
      box.classList.toggle('is-paused', Object.keys(holds).some(function (k) { return holds[k]; }));
    }

    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold('mouse', true); });
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold('mouse', false); });
    box.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') hold('finger', true); });
    ['pointerup', 'pointercancel'].forEach(function (type) {
      document.addEventListener(type, function (e) { if (e.pointerType !== 'mouse') hold('finger', false); });
    });
    box.addEventListener('focusin', function (e) { hold('focus', e.target.matches(':focus-visible')); });
    box.addEventListener('focusout', function () { hold('focus', false); });

    if ('IntersectionObserver' in window) {
      hold('offscreen', true);
      new IntersectionObserver(function (entries) {
        hold('offscreen', !entries[0].isIntersecting);
      }, { threshold: 0.4 }).observe(box);
    }
  }

  /* Follows a finger, and the mouse too if withMouse is on, as it drags a box sideways.
     onMove gets the distance so far; onEnd gets 1 (next), -1 (previous) or 0 (let go too early). */
  function dragSideways(box, withMouse, onMove, onEnd) {
    var start = null;
    var last = null;
    var speed = 0;
    var dragging = false;
    var justDragged = false;

    box.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || (e.pointerType === 'mouse' && (!withMouse || e.button !== 0))) return;
      start = last = { x: e.clientX, time: e.timeStamp };
      speed = 0;
    });
    box.addEventListener('pointermove', function (e) {
      if (!start || !e.isPrimary) return;
      var moved = e.clientX - start.x;
      if (!dragging) {
        if (Math.abs(moved) < 8) return;
        dragging = true;
        box.setPointerCapture(e.pointerId);
        box.classList.add('is-dragging');
      }
      if (e.timeStamp > last.time) speed = (e.clientX - last.x) / (e.timeStamp - last.time);
      last = { x: e.clientX, time: e.timeStamp };
      onMove(moved);
    });
    ['pointerup', 'pointercancel'].forEach(function (type) {
      box.addEventListener(type, function (e) {
        if (!start || !e.isPrimary) return;
        var moved = last.x - start.x;
        start = null;
        if (!dragging) return;
        dragging = false;
        justDragged = true;
        setTimeout(function () { justDragged = false; }, 0);
        box.classList.remove('is-dragging');
        var flicked = Math.abs(speed) > 0.35 && speed * moved > 0;
        var far = Math.abs(moved) > box.offsetWidth * 0.2;
        onEnd(type === 'pointerup' && (flicked || far) ? (moved < 0 ? 1 : -1) : 0);
      });
    });
    /* A drag must not open the link under it */
    box.addEventListener('click', function (e) {
      if (!justDragged) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ---------- Contact: office cards rotate as a deck ----------
     Each card comes to the front in turn; the active tab's bar shows the time left. */
  var deck = document.querySelector('.office-deck');
  if (deck && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    var deckCards = Array.prototype.slice.call(deck.querySelectorAll('.office'));
    var deckTabs = Array.prototype.slice.call(deck.querySelectorAll('.deck-tabs button'));
    var frontCard = 0;

    function showCard(index) {
      frontCard = (index + deckCards.length) % deckCards.length;
      deckCards.forEach(function (card, i) {
        var pos = (i - frontCard + deckCards.length) % deckCards.length;
        card.setAttribute('data-pos', pos);
        card.inert = pos !== 0;
      });
      deckTabs.forEach(function (tab) { tab.removeAttribute('aria-current'); });
      void deckTabs[frontCard].offsetWidth; /* restart the tab's timer bar */
      deckTabs[frontCard].setAttribute('aria-current', 'true');
    }

    deckTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { showCard(i); });
      tab.addEventListener('animationend', function () {
        if (tab.getAttribute('aria-current') === 'true') showCard(frontCard + 1);
      });
    });

    deck.classList.add('is-deck');
    deck.querySelector('.deck-tabs').hidden = false;
    showCard(0);
    pauseWhileInUse(deck);

    /* Touch only: with a mouse, people need to select and copy the address */
    var officeBox = deck.querySelector('.offices');
    dragSideways(officeBox, false, function (moved) {
      officeBox.style.setProperty('--drag', moved + 'px');
    }, function (step) {
      officeBox.style.removeProperty('--drag');
      if (step) showCard(frontCard + step);
    });
  }

  /* ---------- News: every story in turn at the top ----------
     Built from the list on the page, so a new story only has to be added there.
     Seen stories stack up at the left. Swipe or drag, click the stack, or use the arrow keys;
     otherwise the next story comes in when the line at the bottom is full. */
  var newsYears = document.querySelector('.news-years');
  if (newsYears) {
    var carousel = document.createElement('section');
    carousel.className = 'carousel';
    carousel.setAttribute('aria-roledescription', 'carousel');
    carousel.setAttribute('aria-label', 'Latest news');
    carousel.innerHTML = '<div class="slides"></div><div class="carousel-dots" aria-hidden="true"></div>';
    var slideBox = carousel.querySelector('.slides');
    var dotBox = carousel.querySelector('.carousel-dots');
    var currentSlide = 0;

    var slides = Array.prototype.map.call(newsYears.querySelectorAll('.story'), function (story) {
      var slide = story.cloneNode(true);
      var photo = slide.querySelector('img');
      slide.className = 'slide';
      photo.setAttribute('data-src', photo.getAttribute('src')); /* loaded when its turn is near */
      photo.removeAttribute('src');
      photo.removeAttribute('loading');
      slideBox.appendChild(slide);
      dotBox.appendChild(document.createElement('span'));
      return slide;
    });
    var dots = Array.prototype.slice.call(dotBox.children);

    /* Puts every card in its place; shift is how far a drag has moved them, in cards */
    function placeSlides(shift) {
      var count = slides.length;
      slides.forEach(function (slide, i) {
        var d = i - currentSlide + shift;
        d -= Math.round(d / count) * count; /* the last story sits before the first */
        slide.style.setProperty('--d', d);
        slide.style.zIndex = Math.round(d) + count; /* newer cards lie on top */
        slide.style.opacity = Math.max(0, Math.min(1, 1 + 0.35 * d)); /* deeper in the stack, fainter */
        slide.style.visibility = d > -2.8 && d <= 1 ? 'visible' : 'hidden';
      });
    }

    function showSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      placeSlides(0);
      slides.forEach(function (slide, i) { slide.inert = i !== currentSlide; });
      dots.forEach(function (dot, i) { dot.classList.toggle('is-current', i === currentSlide); });
      [-2, -1, 0, 1].forEach(function (near) {
        var photo = slides[(currentSlide + near + slides.length) % slides.length].querySelector('img');
        if (!photo.hasAttribute('src')) photo.src = photo.getAttribute('data-src');
      });
    }

    dotBox.addEventListener('animationend', function () { showSlide(currentSlide + 1); });

    dragSideways(slideBox, true, function (moved) {
      placeSlides(moved / window.innerWidth);
    }, function (step) {
      if (step) showSlide(currentSlide + step);
      else placeSlides(0);
    });

    /* Only the front card takes clicks itself, so a click on the box is a click on the stack */
    slideBox.addEventListener('click', function (e) {
      if (e.target === slideBox) showSlide(currentSlide - 1);
    });

    carousel.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      showSlide(currentSlide + (e.key === 'ArrowRight' ? 1 : -1));
      slides[currentSlide].querySelector('a').focus({ preventScroll: true });
    });

    newsYears.before(carousel);
    showSlide(0);
    pauseWhileInUse(carousel);
  }

  /* ---------- Contact form ---------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    var sentNotice = document.getElementById('contactSent');
    var formError = document.getElementById('contactFormError');
    var submitBtn = contactForm.querySelector('button[type="submit"]');
    var messageBox = document.getElementById('contactMessage');
    var messageCount = document.getElementById('contactMessageCount');
    var EMAIL_TYPOS = {
      'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com',
      'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmaill.com': 'gmail.com',
      'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.co': 'yahoo.com',
      'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com',
      'rediffmail.co': 'rediffmail.com', 'redifmail.com': 'rediffmail.com'
    };

    /* Each check returns an error message, or '' when the value is fine */
    var checks = {
      contactName: function (v) {
        if (!v) return 'Please enter your name.';
        if (v.length < 2) return 'Please enter your full name.';
        if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(v)) return 'Use letters only — no numbers, emails or symbols.';
        return '';
      },
      contactEmail: function (v) {
        if (!v) return 'Please enter your email address.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return 'Enter an email like name@hospital.org.';
        var domain = v.split('@')[1].toLowerCase();
        if (EMAIL_TYPOS[domain]) return 'Did you mean ' + v.split('@')[0] + '@' + EMAIL_TYPOS[domain] + '?';
        return '';
      },
      contactPhone: function (v) {
        if (!v) return '';
        if (!/^\+?[\d\s().-]+$/.test(v)) return 'Use digits only, with an optional + and country code.';
        var digits = v.replace(/\D/g, '').length;
        if (digits < 7 || digits > 15) return 'Phone numbers have 7 to 15 digits.';
        return '';
      },
      contactCompany: function (v) {
        if (v && v.length < 2) return 'Please enter the full organization name.';
        return '';
      },
      contactMessage: function (v) {
        if (!v) return 'Please write your message.';
        if (v.length < 10) return 'Please add a little more detail (at least 10 characters).';
        return '';
      }
    };

    function checkField(input) {
      input.value = input.tagName === 'TEXTAREA' ? input.value.replace(/^\s+|\s+$/g, '') : input.value.trim().replace(/\s+/g, ' ');
      var error = checks[input.id](input.value);
      input.setAttribute('aria-invalid', String(!!error));
      document.getElementById(input.id + 'Error').textContent = error;
      return !error;
    }

    Object.keys(checks).forEach(function (id) {
      var input = document.getElementById(id);
      /* Check when the visitor leaves a field; once wrong, re-check while they fix it */
      input.addEventListener('blur', function () { if (input.value) checkField(input); });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          var error = checks[id](input.value.trim());
          if (!error) checkField(input);
        }
      });
    });

    messageBox.addEventListener('input', function () {
      messageCount.textContent = messageBox.value.length + ' / 1000';
    });

    /* "Talk to us" links land here: put the cursor in the first field */
    if (location.hash === '#message') {
      document.getElementById('contactName').focus({ preventScroll: true });
    }

    function setSending(sending) {
      submitBtn.disabled = sending;
      submitBtn.firstChild.textContent = sending ? 'Sending… ' : 'Send Message ';
    }

    function showSent() {
      contactForm.reset();
      messageCount.textContent = '0 / 1000';
      sentNotice.hidden = false;
      sentNotice.focus();
    }

    /* MailerLite takes the form as a POST and answers with JSON */
    function sendToMailerLite(data, done) {
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 15000);
      fetch(contactForm.action, { method: 'POST', body: data, signal: controller.signal })
        .then(function (response) { return response.json(); })
        .then(function (result) { done(result); })
        .catch(function () { done(null); })
        .finally(function () { clearTimeout(timer); });
    }

    contactForm.noValidate = true;
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      formError.textContent = '';
      sentNotice.hidden = true;

      var firstBad = null;
      Object.keys(checks).forEach(function (id) {
        var input = document.getElementById(id);
        if (!checkField(input) && !firstBad) firstBad = input;
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }

      /* Bots fill the hidden trap field; people never see it */
      if (document.getElementById('contactWebsite').value) {
        showSent();
        return;
      }

      var data = new FormData(contactForm);
      data.delete('website');
      setSending(true);
      sendToMailerLite(data, function (result) {
        setSending(false);
        if (result && result.success) {
          showSent();
          return;
        }
        if (result && result.errors && result.errors.fields) {
          Object.keys(result.errors.fields).forEach(function (field) {
            var input = contactForm.querySelector('[name="fields[' + field + ']"]');
            if (input) {
              input.setAttribute('aria-invalid', 'true');
              document.getElementById(input.id + 'Error').textContent = 'Please check this field.';
            }
          });
        }
        formError.textContent = 'Sorry, your message could not be sent. Please check the form and try again.';
      });
    });
  }

  /* Careers page: job rows open the application dialog */
  var careersModal = document.getElementById('careersModal');
  if (careersModal) {
    var mailBtn = document.getElementById('careersEmailBtn');

    document.querySelectorAll('.job .card-trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var jobTitle = trigger.textContent;
        var jobLoc = trigger.closest('.job').querySelector('.loc').textContent;

        document.getElementById('careersModalTitle').textContent = 'Apply for ' + jobTitle;
        mailBtn.href = mailto(
          'Application for ' + jobTitle + ' (' + jobLoc + ')',
          'Dear Truss Health Hiring Team,\n\nI would like to submit my application for the ' + jobTitle + ' position in ' + jobLoc + '.\n\nPlease find my attached resume / CV.\n\nBest regards,\n'
        );
        careersModal.showModal();
      });
    });

    document.getElementById('careersCopyBtn').addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () {
          showToast('Copied: ' + EMAIL);
        }, function () {
          showToast('Email: ' + EMAIL);
        });
      } else {
        showToast('Email: ' + EMAIL);
      }
    });
  }
})();
