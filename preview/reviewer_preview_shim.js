/* Reviewer Notes for the static preview only.
   The dashboard saves notes on its own server (/api/review_notes). A GitHub Pages site has no server,
   so this file answers the same requests from the browser's local storage. Notes stay in this browser. */
(function () {
  var KEY = "golddash_preview_review_notes";
  var realFetch = window.fetch.bind(window);

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function save(notes) {
    try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {}
  }
  function reply(body, status) {
    return Promise.resolve(new Response(JSON.stringify(body), {
      status: status || 200, headers: { "Content-Type": "application/json" }
    }));
  }
  function stamp() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " +
           p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var method = ((init && init.method) || "GET").toUpperCase();
    if (url.indexOf("/api/review_notes") !== 0) return realFetch(input, init);

    if (url.indexOf("/api/review_notes/") === 0 && method === "DELETE") {
      var idx = parseInt(url.split("/").pop(), 10), notes = load();
      if (idx >= 0 && idx < notes.length) { notes.splice(idx, 1); save(notes); return reply({ ok: true, notes: notes }); }
      return reply({ ok: false, error: "Invalid note index" }, 404);
    }
    if (method === "POST") {
      var body = {};
      try { body = JSON.parse((init && init.body) || "{}"); } catch (e) {}
      var text = (body.note || "").trim();
      if (!text) return reply({ ok: false, error: "Note cannot be empty" }, 400);
      var notes = load();
      notes.push({
        timestamp: stamp(),
        section: (body.section || "General").trim(),
        category: (body.category || "Note").trim(),
        author: (body.author || "").trim(),
        location: (body.location || "").trim(),
        note: text
      });
      save(notes);
      return reply({ ok: true, notes: notes });
    }
    return reply({ notes: load() });
  };

  /* "Download reviewer_notes.md" builds the same Markdown file in the browser. */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href="/api/review_notes/download"]');
    if (!a) return;
    e.preventDefault();
    var md = "# Reviewer notes (preview)\n\n";
    load().forEach(function (n) {
      md += "## " + n.section + " - " + n.timestamp + "\n\n";
      md += "- Category: " + (n.category || "Note") + "\n";
      if (n.author) md += "- Author: " + n.author + "\n";
      if (n.location) md += "- Location: " + n.location + "\n";
      md += "\n" + n.note + "\n\n";
    });
    var url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    var link = document.createElement("a");
    link.href = url; link.download = "reviewer_notes.md";
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });
})();
