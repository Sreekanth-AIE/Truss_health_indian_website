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

  /* Contact page: office cards open the inquiry form */
  var contactModal = document.getElementById('contactModal');
  if (contactModal) {
    var contactForm = document.getElementById('contactForm');
    var contactNotice = document.getElementById('contactSuccessAlert');

    document.querySelectorAll('.office .card-trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var officeName = trigger.closest('.office').getAttribute('data-office');
        document.getElementById('contactModalTitle').textContent = 'Contact ' + trigger.textContent;
        document.getElementById('contactModalDesc').textContent = 'Send an inquiry directly to our team at ' + officeName + '.';
        document.getElementById('contactTarget').value = officeName;
        contactNotice.hidden = true;
        contactModal.showModal();
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('contactName').value;
      var email = document.getElementById('contactEmail').value;
      var phone = document.getElementById('contactPhone').value;
      var target = document.getElementById('contactTarget').value;
      var msg = document.getElementById('contactMessage').value;

      window.location.href = mailto(
        'Inquiry for ' + target + ' - ' + name,
        'Full Name: ' + name + '\nEmail: ' + email + '\nPhone: ' + (phone || 'N/A') + '\nTarget Office: ' + target + '\n\nInquiry / Message:\n' + msg
      );

      contactNotice.hidden = false;
      showToast('Launching email application...');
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
