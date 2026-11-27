// Show a "Screenshot coming" box for any screenshot that hasn't been added yet.
document.querySelectorAll(".shot img").forEach(function (img) {
  var mark = function () { img.parentElement.classList.add("missing"); };
  if (img.complete && img.naturalWidth === 0) mark();
  img.addEventListener("error", mark);
});

// Contact form: sends to /api/contact, which emails the message to me.
// My email address lives only in the hosting settings, never in this code.
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = document.getElementById("cf-status");
  var button = document.getElementById("cf-submit");

  function show(text, kind) {
    status.textContent = text;
    status.className = "form-status" + (kind ? " " + kind : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
      website: form.elements.website.value
    };
    if (!data.name || !data.message) return show("Please add your name and a message.", "error");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return show("Please enter a valid email so I can reply.", "error");

    button.disabled = true;
    show("Sending...");
    fetch(form.getAttribute("action"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, body: body }; });
      })
      .then(function (r) {
        if (r.ok) {
          form.reset();
          show("Thanks, your message was sent. I'll get back to you soon.", "ok");
        } else {
          show(r.body.error || "Something went wrong. Please try again in a minute.", "error");
        }
      })
      .catch(function () { show("Couldn't reach the server. Check your connection and try again.", "error"); })
      .then(function () { button.disabled = false; });
  });
})();
