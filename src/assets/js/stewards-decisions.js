(function () {
  var shareButtons = document.querySelectorAll("[data-share-url]");
  for (var i = 0; i < shareButtons.length; i += 1) {
    shareButtons[i].hidden = false;
    shareButtons[i].addEventListener("click", onShare);
  }

  var form = document.querySelector("[data-stewards-filters]");
  if (!form) return;
  form.hidden = false;

  var query = form.querySelector("[data-stewards-q]");
  var season = form.querySelector("[data-stewards-season]");
  var race = form.querySelector("[data-stewards-race]");
  var category = form.querySelector("[data-stewards-category]");
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-stewards-card]"));
  var empty = document.querySelector("[data-stewards-empty]");
  var count = form.querySelector("[data-stewards-count]");

  function apply() {
    var q = (query.value || "").trim().toLowerCase();
    var seasonValue = season.value;
    var raceValue = race.value;
    var categoryValue = category.value;
    var shown = 0;
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var haystack = card.getAttribute("data-search") || "";
      var match =
        (!q || haystack.indexOf(q) !== -1) &&
        (!seasonValue || card.getAttribute("data-season") === seasonValue) &&
        (!raceValue || card.getAttribute("data-race") === raceValue) &&
        (!categoryValue || card.getAttribute("data-category") === categoryValue);
      card.hidden = !match;
      if (match) shown += 1;
    }
    if (empty) empty.hidden = shown > 0;
    if (count) {
      count.textContent = shown === 1 ? "Showing 1 decision" : "Showing " + shown + " decisions";
    }
    var params = new URLSearchParams();
    if (q) params.set("q", query.value.trim());
    if (seasonValue) params.set("season", seasonValue);
    if (raceValue) params.set("race", raceValue);
    if (categoryValue) params.set("category", categoryValue);
    var next = params.toString();
    var url = next ? window.location.pathname + "?" + next : window.location.pathname;
    window.history.replaceState({}, "", url);
  }

  function restore() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("q")) query.value = params.get("q");
    if (params.get("season")) season.value = params.get("season");
    if (params.get("race")) race.value = params.get("race");
    if (params.get("category")) category.value = params.get("category");
    apply();
  }

  query.addEventListener("input", apply);
  season.addEventListener("change", apply);
  race.addEventListener("change", apply);
  category.addEventListener("change", apply);
  restore();

  function onShare(event) {
    var button = event.currentTarget;
    var path = button.getAttribute("data-share-url") || window.location.pathname;
    var title = button.getAttribute("data-share-title") || document.title;
    var absolute = new URL(path, window.location.origin).href;
    var done = function () {
      button.textContent = "Link copied";
      window.setTimeout(function () {
        button.textContent = "Copy share link";
      }, 2000);
    };
    if (navigator.share) {
      navigator.share({ title: title, url: absolute }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(absolute).then(done).catch(function () {
        window.prompt("Copy this link", absolute);
      });
      return;
    }
    window.prompt("Copy this link", absolute);
  }
})();
