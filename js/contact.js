/* Contact page extras. The form scripts at the bottom of contact.html do the real work and
   stay as they are; this file only watches what they show. */
(function () {
  'use strict';
  var status = document.getElementById('formStatus');
  var send = document.getElementById('sendBtn');
  var PHONE = '(352) 212-5603';

  /* Make the phone number in the error message a tap-to-call link */
  new MutationObserver(function () {
    var text = status.textContent, at = text.indexOf(PHONE);
    if (at < 0 || status.querySelector('a')) return;
    var link = document.createElement('a');
    link.href = 'tel:3522125603';
    link.textContent = PHONE;
    status.replaceChildren(text.slice(0, at), link, text.slice(at + PHONE.length));
  }).observe(status, { childList: true, characterData: true, subtree: true });

  /* Show the spinner while the form is sending */
  new MutationObserver(function () {
    var busy = send.textContent.indexOf('SENDING') === 0;
    if (busy) send.setAttribute('aria-busy', 'true');
    else send.removeAttribute('aria-busy');
  }).observe(send, { childList: true, characterData: true, subtree: true });
})();
