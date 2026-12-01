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

      var honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value.trim() !== '') {
        showStatus('success', 'Got it! Vania will reply within 24 hours.');
        form.reset();
        return;
      }

      var endpoint = form.getAttribute('data-ajax-action') || 'https://formsubmit.co/ajax/vania.quach@fora.travel';
      var fd = new FormData(form);
      var payload = {};
      fd.forEach(function (val, key) {
        if (key !== '_honey') {
          payload[key] = val;
        }
      });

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
          if (!res.ok) throw new Error('Request failed');
          return res.json();
        })
        .then(function () {
          showStatus('success', '<strong>Got it! Vania will reply within 24 hours.</strong> Feel free to also say hi on Instagram at <a href="https://www.instagram.com/sorryonpto/">@sorryonpto</a>.');
          form.reset();
        })
        .catch(function () {
          var subj = encodeURIComponent('New Sorry on PTO Website Lead');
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
})();
