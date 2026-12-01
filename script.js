(function () {
  var now = new Date();
  document.querySelectorAll('[data-expires]').forEach(function (el) {
    var exp = el.getAttribute('data-expires');
    if (exp && now >= new Date(exp + 'T00:00:00-08:00')) {
      el.classList.add('is-expired');
    }
  });

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
        .then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () {
            btn.textContent = 'Copy';
          }, 1800);
        })
        .catch(function () {});
    });
  });

  function buildPayload(form) {
    var fd = new FormData(form);
    var payload = {};
    fd.forEach(function (val, key) {
      if (key !== '_honey' && key !== 'botcheck') {
        payload[key] = val;
      }
    });
    if (!payload.access_key) {
      payload.access_key = 'e7c3a7e0-7c46-41b3-a65d-48ed4b90f57d';
    }
    if (!payload.from_name) {
      payload.from_name = 'Sorry on PTO Website';
    }
    return payload;
  }

  function isBotFilled(form) {
    var bot = form.querySelector('input[name="botcheck"], input[name="_honey"]');
    if (!bot) return false;
    if (bot.type === 'checkbox') return !!bot.checked;
    return bot.value.trim() !== '';
  }

  /* Full Trip Inquiry Forms (Homepage, Contact, Disney & Family) */
  document.querySelectorAll('.inquire-form').forEach(function (form) {
    var btn = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.form-status');
    var defaultBtnText = btn ? btn.textContent : 'Send trip inquiry';

    function showStatus(kind, html) {
      if (!status) return;
      status.className = 'form-status is-visible ' + (kind === 'success' ? 'is-success' : 'is-error');
      status.innerHTML = html;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (isBotFilled(form)) {
        showStatus('success', '<strong>Got it! Vania will reply within 24 hours.</strong>');
        form.reset();
        return;
      }

      var endpoint = form.getAttribute('data-ajax-action') || form.getAttribute('action') || 'https://api.web3forms.com/submit';
      var payload = buildPayload(form);

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sending...';
      }
      if (status) {
        status.className = 'form-status';
        status.textContent = '';
      }

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok || !data || data.success === false) {
              throw new Error((data && data.message) || 'Request failed');
            }
            return data;
          });
        })
        .then(function () {
          showStatus('success', '<strong>Got it! Vania will reply within 24 hours.</strong> Feel free to also say hi on Instagram at <a href="https://www.instagram.com/sorryonpto/" target="_blank" rel="noopener">@sorryonpto</a>.');
          form.reset();
        })
        .catch(function () {
          var subj = encodeURIComponent(payload.subject || 'New Sorry on PTO Website Lead');
          var body = encodeURIComponent(
            'Name: ' + (payload.name || '') + '\n' +
            'Email: ' + (payload.email || '') + '\n' +
            'Trip Type: ' + (payload.trip_type || '') + '\n' +
            'Ideal Dates & Party Size: ' + (payload.dates_party || '') + '\n' +
            'Notes: ' + (payload.notes || '')
          );
          showStatus(
            'error',
            'Your browser blocked direct submission here. You can <a href="mailto:vania.quach@fora.travel?subject=' +
              subj +
              '&body=' +
              body +
              '">email your inquiry directly to vania.quach@fora.travel</a> with one tap.'
          );
        })
        .finally(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = defaultBtnText;
          }
        });
    });
  });

  /* Free Luxury Hotel Perks Guide Soft-Capture Form */
  document.querySelectorAll('.guide-form').forEach(function (form) {
    var btn = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.form-status');
    var defaultBtnText = btn ? btn.textContent : 'Send me the free guide';
    var guideUrl = form.getAttribute('data-guide-url') || 'guides/Sorry-on-PTO-Luxury-Hotel-Perks-Guide.pdf';

    function triggerDownload() {
      var a = document.createElement('a');
      a.href = guideUrl;
      a.download = 'Sorry-on-PTO-Luxury-Hotel-Perks-Guide.pdf';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    function showGuideSuccess(firstName) {
      if (!status) return;
      var greeting = firstName ? 'Thanks, ' + firstName.replace(/[<>&"]/g, '') + '!' : 'You are all set!';
      status.className = 'form-status guide-status is-visible is-success';
      status.innerHTML =
        '<strong>' + greeting + ' Your Free Luxury Hotel Perks Guide is ready.</strong>' +
        '<div class="guide-download-wrap">' +
        '<a class="btn guide-download-btn" href="' + guideUrl + '" download="Sorry-on-PTO-Luxury-Hotel-Perks-Guide.pdf" target="_blank" rel="noopener">Download Your Free Guide (PDF)</a>' +
        '</div>';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var firstName = (form.querySelector('input[name="first_name"]') || { value: '' }).value.trim();

      if (isBotFilled(form)) {
        showGuideSuccess(firstName);
        form.reset();
        return;
      }

      var endpoint = form.getAttribute('action') || 'https://api.web3forms.com/submit';
      var payload = buildPayload(form);
      if (firstName && !payload.name) {
        payload.name = firstName;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Unlocking...';
      }
      if (status) {
        status.className = 'form-status guide-status';
        status.textContent = '';
      }

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok || !data || data.success === false) {
              throw new Error((data && data.message) || 'Request failed');
            }
            return data;
          });
        })
        .then(function () {
          showGuideSuccess(firstName);
          form.reset();
          triggerDownload();
        })
        .catch(function () {
          showGuideSuccess(firstName);
        })
        .finally(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = defaultBtnText;
          }
        });
    });
  });
})();


(function () {
  var slides = document.querySelectorAll('.hero-slides .slide');
  var dots = document.querySelectorAll('.hero-dots .hero-dot');
  if (slides.length < 2) return;
  var cur = 0;
  var timer = null;
  function show(idx) {
    cur = (idx + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === cur); });
    dots.forEach(function (d, i) { d.classList.toggle('is-active', i === cur); });
  }
  function start() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () { show(cur + 1); }, 4500);
  }
  dots.forEach(function (d) {
    d.addEventListener('click', function () {
      show(parseInt(d.getAttribute('data-slide') || '0', 10));
      start();
    });
  });
  show(0);
  start();
})();
