// Demo only. This page cannot read another site's TLS handshake.
// It shows a simulated result so you can see what a real check looks like.

var form = document.getElementById("check-form");
var input = document.getElementById("domain");
var result = document.getElementById("result");
var resultDomain = document.getElementById("result-domain");
var resultGroup = document.getElementById("result-group");
var resultNote = document.getElementById("result-note");

function cleanDomain(value) {
  var domain = value.trim().toLowerCase();
  domain = domain.replace(/^https?:\/\//, "");
  domain = domain.replace(/^www\./, "");
  domain = domain.split("/")[0];
  domain = domain.split("?")[0];
  domain = domain.split("#")[0];
  domain = domain.split(":")[0];
  return domain;
}

function showResult(domain) {
  var pqc = domain === "cloudflare.com" || domain.endsWith(".cloudflare.com");
  result.hidden = false;
  resultDomain.textContent = "Domain: " + domain;
  if (pqc) {
    resultGroup.textContent = "Key exchange: X25519MLKEM768 (hybrid post-quantum)";
    resultNote.textContent = "Simulated result. cloudflare.com is shown as post-quantum here because Cloudflare's own docs say all proxied sites support X25519MLKEM768. This page did not measure it. To check for real, run the openssl command below.";
  } else {
    resultGroup.textContent = "Key exchange: X25519 (classical only)";
    resultNote.textContent = "Simulated result. This domain is shown as classical only. This page did not measure it. To check for real, run the openssl command below.";
  }
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  var domain = cleanDomain(input.value);
  if (!domain) {
    result.hidden = false;
    resultDomain.textContent = "Type a domain first.";
    resultGroup.textContent = "";
    resultNote.textContent = "";
    return;
  }
  showResult(domain);
});

var samples = document.querySelectorAll(".sample");
for (var i = 0; i < samples.length; i++) {
  samples[i].addEventListener("click", function (event) {
    var domain = event.target.getAttribute("data-domain");
    input.value = domain;
    showResult(domain);
  });
}
