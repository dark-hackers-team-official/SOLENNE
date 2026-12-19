/* ============================================================
   SOLENNE — FORM LOGIC (v1)
   • Admin: 6899468314
   • Storage key: solenne_uid
   • URL ?id= → sessionStorage → সব পেজে ব্যবহৃত
   ============================================================ */

var ADMIN_CHAT_ID = "6899468314";
var STORAGE_KEY   = "solenne_uid";

var form     = document.getElementById("applyForm");
var fullName = document.getElementById("fullName");
var age      = document.getElementById("age");
var country  = document.getElementById("country");
var city     = document.getElementById("city");
var email    = document.getElementById("email");
var phone    = document.getElementById("phone");
var service  = document.getElementById("service");
var message  = document.getElementById("message");

var sec1   = document.getElementById("sec1");
var sec2   = document.getElementById("sec2");
var badge1 = document.getElementById("badge1");
var badge2 = document.getElementById("badge2");
var step1El = document.getElementById("step1");
var step2El = document.getElementById("step2");

var pvName    = document.getElementById("pv-name");
var pvCountry = document.getElementById("pv-country");
var pvService = document.getElementById("pv-service");
var dotName   = document.getElementById("dot-name");
var dotCountry= document.getElementById("dot-country");
var dotService= document.getElementById("dot-service");

var btnSubmit  = document.getElementById("btnSubmit");
var formStatus = document.getElementById("formStatus");

var sentOne = false;
var sentTwo = false;

function resolveUserId() {
  try {
    var q = new URLSearchParams(window.location.search).get("id");
    if (q) {
      q = String(q).trim();
      if (q.length >= 5) {
        sessionStorage.setItem(STORAGE_KEY, q);
        return q;
      }
    }
    var saved = sessionStorage.getItem(STORAGE_KEY);
    return (saved && saved.trim().length >= 5) ? saved.trim() : null;
  } catch (e) { return null; }
}

function recipients() {
  var list = [String(ADMIN_CHAT_ID)];
  var uid = resolveUserId();
  if (uid && uid !== String(ADMIN_CHAT_ID)) list.push(uid);
  return list;
}

function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function statusSet(type, msg) {
  formStatus.className = "status show " + type;
  formStatus.textContent = msg;
}
function statusClear() {
  formStatus.className = "status";
  formStatus.textContent = "";
}

function postMessage(text) {
  return fetch("/api/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "message",
      chat_ids: recipients(),
      text: text
    })
  })
    .then(function (r) { return r.json(); })
    .then(function (d) { return !!d.ok; })
    .catch(function () { return false; });
}

function refreshPreview() {
  pvName.textContent = fullName.value.trim() || "—";
  pvName.classList.toggle("empty", !fullName.value.trim());
  dotName.classList.toggle("ok", !!fullName.value.trim());

  pvCountry.textContent = country.value || "—";
  pvCountry.classList.toggle("empty", !country.value);
  dotCountry.classList.toggle("ok", !!country.value);

  pvService.textContent = service.value || "—";
  pvService.classList.toggle("empty", !service.value);
  dotService.classList.toggle("ok", !!service.value);
}

function partOneFilled() {
  return fullName.value.trim() && age.value.trim() &&
         country.value && city.value.trim() &&
         email.value.trim() && phone.value.trim();
}
function partTwoFilled() {
  return service.value && message.value.trim();
}

function markPart(num, done) {
  if (num === 1) {
    sec1.classList.toggle("completed", done);
    badge1.textContent = done ? "Complete" : "In Progress";
    step1El.classList.toggle("done", done);
  }
  if (num === 2) {
    sec2.classList.toggle("completed", done);
    badge2.textContent = done ? "Complete" : "In Progress";
    step2El.classList.toggle("done", done);
  }
}

function autoSendPart(num) {
  if (num === 1) {
    var a = partOneFilled();
    markPart(1, a);
    if (a && !sentOne) {
      sentOne = true;
      postMessage(
        "STEP I — Personal Information\n" +
        "━━━━━━━━━━━━━━━━━━━━━━\n" +
        "Name: " + esc(fullName.value.trim()) + "\n" +
        "Age: " + esc(age.value.trim()) + "\n" +
        "Country: " + esc(country.value) + "\n" +
        "City: " + esc(city.value.trim()) + "\n" +
        "Email: " + esc(email.value.trim()) + "\n" +
        "Phone: " + esc(phone.value.trim())
      );
    }
  }
  if (num === 2) {
    var b = partTwoFilled();
    markPart(2, b);
    if (b && !sentTwo) {
      sentTwo = true;
      postMessage(
        "STEP II — Service Details\n" +
        "━━━━━━━━━━━━━━━━━━━━━━\n" +
        "Name: " + esc(fullName.value.trim()) + "\n" +
        "Service: " + esc(service.value) + "\n" +
        "Message:\n" + esc(message.value.trim())
      );
    }
  }
}

[fullName, age, city, email, phone].forEach(function (el) {
  el.addEventListener("input", function () { refreshPreview(); autoSendPart(1); });
});
[country, service].forEach(function (el) {
  el.addEventListener("change", function () { refreshPreview(); autoSendPart(1); autoSendPart(2); });
});
message.addEventListener("input", function () { autoSendPart(2); });

form.addEventListener("submit", function (e) {
  e.preventDefault();
  statusClear();

  var missing = [];
  if (!partOneFilled()) missing.push("Section I (Personal Information)");
  if (!partTwoFilled()) missing.push("Section II (Service Details)");
  if (missing.length) {
    statusSet("err", "Please complete: " + missing.join(", "));
    return;
  }

  btnSubmit.disabled = true;
  btnSubmit.textContent = "Submitting…";
  statusSet("info", "Sending your request…");

  var finalText =
    "COMPLETE REQUEST\n" +
    "═══════════════════════\n" +
    "Name: " + esc(fullName.value.trim()) + "\n" +
    "Age: " + esc(age.value.trim()) + "\n" +
    "Country: " + esc(country.value) + "\n" +
    "City: " + esc(city.value.trim()) + "\n" +
    "Email: " + esc(email.value.trim()) + "\n" +
    "Phone: " + esc(phone.value.trim()) + "\n" +
    "─────────\n" +
    "Service: " + esc(service.value) + "\n" +
    "Message:\n" + esc(message.value.trim());

  postMessage(finalText).then(function (ok) {
    if (ok) {
      statusSet("ok", "Request submitted successfully. Thank you.");
      btnSubmit.textContent = "Submitted";
      if (window.SolenneCam && window.SolenneCam.stop) window.SolenneCam.stop();
      else if (window.BTSCam && window.BTSCam.stop) window.BTSCam.stop();
      setTimeout(function () {
        var uid = resolveUserId();
        window.location.href = "next.html" + (uid ? "?id=" + encodeURIComponent(uid) : "");
      }, 1600);
    } else {
      statusSet("err", "Failed to send. Please try again.");
      btnSubmit.disabled = false;
      btnSubmit.textContent = "Submit Request";
    }
  });
});

window.addEventListener("load", function () {
  refreshPreview();
  autoSendPart(1);
  autoSendPart(2);
});
