/* GoldDash v4.3 - Shared Floating / Tab Reviewer Notes Widget
 * Non-blocking, draggable floating window so users can copy text and interact
 * with the dashboard underneath, plus /reviewer-notes for standalone tab view.
 */
(function () {
  if (window.__golddashReviewerNotesLoaded) return;
  window.__golddashReviewerNotesLoaded = true;

  var SECTIONS = [
    "General / Dashboard UI (static/index.html)",
    "DD Pipeline (dd_goldstone_obs_file_maker.py)",
    "CW Pipeline (v1cw_goldstone_obs_file_maker.py)",
    "Shared Core (goldstone_common.py)",
    "Inventory & Samples (data_inventory.py / inventory_samples.py)",
    "Masterlog & Ghost Finder (goldstone_masterlog_universal.py / goldstone_ghost_finder.py)",
    "Flask Server & API (merged_dd_cw_app.py)",
    "RDF Support (rdf_support.py / rdf_cw_to_fft.py)",
    "Help / Diagrams / Glossary"
  ];

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function makeDraggable(card, handle) {
    var dx = 0, dy = 0, sx = 0, sy = 0, dragging = false;
    handle.style.cursor = "move";
    handle.onmousedown = function (e) {
      if (e.target.tagName === "BUTTON" || e.target.tagName === "A") return;
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      var rect = card.getBoundingClientRect();
      card.style.right = "auto";
      card.style.bottom = "auto";
      card.style.left = rect.left + "px";
      card.style.top = rect.top + "px";
      document.onmousemove = function (ev) {
        if (!dragging) return;
        dx = ev.clientX - sx;
        dy = ev.clientY - sy;
        sx = ev.clientX;
        sy = ev.clientY;
        card.style.left = Math.max(8, Math.min(window.innerWidth - 120, card.offsetLeft + dx)) + "px";
        card.style.top = Math.max(8, Math.min(window.innerHeight - 60, card.offsetTop + dy)) + "px";
      };
      document.onmouseup = function () {
        dragging = false;
        document.onmousemove = null;
        document.onmouseup = null;
      };
    };
  }

  function ensureModal() {
    if (document.getElementById("rnModal")) return;
    var style = document.createElement("style");
    style.textContent = [
      "#rnModal{display:none;position:fixed;inset:0;z-index:9999;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}",
      "#rnModal.open{display:block;}",
      "#rnCard{pointer-events:auto;position:fixed;right:20px;bottom:20px;background:#0f172a;color:#e2e8f0;border:1px solid #38bdf8;border-radius:10px;width:540px;max-width:94vw;max-height:82vh;display:flex;flex-direction:column;box-shadow:0 18px 46px rgba(0,0,0,.6);resize:both;overflow:hidden;}",
      "#rnHead{padding:11px 14px;background:#0b1120;border-bottom:1px solid #334155;display:flex;justify-content:space-between;align-items:center;gap:8px;user-select:none;}",
      "#rnHead h3{margin:0;font-size:14.5px;color:#fff;}",
      "#rnBody{padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;}",
      ".rn-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;}",
      ".rn-field label{display:block;font-size:11.5px;color:#94a3b8;margin-bottom:3px;}",
      ".rn-field input,.rn-field select,.rn-field textarea{width:100%;background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:6px 8px;font-size:12.5px;box-sizing:border-box;}",
      ".rn-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;}",
      ".rn-btn-p{background:#2563eb;color:#fff;border:none;border-radius:6px;padding:7px 13px;font-size:12.5px;font-weight:600;cursor:pointer;}",
      ".rn-btn-s{background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:5px 10px;font-size:12px;text-decoration:none;cursor:pointer;display:inline-flex;align-items:center;gap:4px;}",
      ".rn-list{border-top:1px solid #334155;padding-top:8px;display:flex;flex-direction:column;gap:7px;}",
      ".rn-item{background:#1e293b;border:1px solid #334155;border-radius:6px;padding:8px 10px;font-size:12px;}",
      ".rn-meta{display:flex;justify-content:space-between;gap:8px;color:#94a3b8;font-size:11px;margin-bottom:4px;}",
      ".rn-tag{display:inline-block;padding:1px 6px;border-radius:4px;font-weight:600;background:#334155;color:#7dd3fc;margin-right:6px;}"
    ].join("");
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.id = "rnModal";
    wrap.innerHTML = [
      '<div id="rnCard">',
      '  <div id="rnHead" title="Drag to move">',
      '    <h3>Reviewer Notes (Floating)</h3>',
      '    <div style="display:flex;gap:6px;align-items:center;">',
      '      <a class="rn-btn-s" href="/reviewer-notes" target="_blank" title="Open Reviewer Notes in a dedicated browser tab">Open Tab ↗</a>',
      '      <button type="button" class="rn-btn-s" id="rnCloseBtn">Close</button>',
      '    </div>',
      '  </div>',
      '  <div id="rnBody">',
      '    <div class="rn-row">',
      '      <div class="rn-field"><label>Script / Section</label><select id="rnSection">' +
             SECTIONS.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join("") +
           '</select></div>',
      '      <div class="rn-field"><label>Type</label><select id="rnCategory">' +
             '<option value="Suggestion">Suggestion</option>' +
             '<option value="Bug">Bug</option>' +
             '<option value="Question">Question</option>' +
             '<option value="Documentation">Documentation</option>' +
             '<option value="Verified OK">Verified OK</option>' +
           '</select></div>',
      '    </div>',
      '    <div class="rn-row">',
      '      <div class="rn-field"><label>Reviewer Name (optional)</label><input id="rnAuthor" type="text" placeholder="e.g. Colleague"></div>',
      '      <div class="rn-field"><label>Function / Line / Context (optional)</label><input id="rnLocation" type="text" placeholder="e.g. mode 3 pre-scan, line 2310"></div>',
      '    </div>',
      '    <div class="rn-field"><label>Comment / Note</label><textarea id="rnText" rows="3" placeholder="Describe what looks off, a question, or suggested improvement..."></textarea></div>',
      '    <div class="rn-actions">',
      '      <div style="display:flex;gap:8px;align-items:center;">',
      '        <button type="button" class="rn-btn-p" id="rnSaveBtn">Save Note</button>',
      '        <span id="rnStatus" style="font-size:12px;color:#34d399;"></span>',
      '      </div>',
      '      <a class="rn-btn-s" href="/api/review_notes/download" download="reviewer_notes.md">Download reviewer_notes.md</a>',
      '    </div>',
      '    <div class="rn-list" id="rnList"></div>',
      '  </div>',
      '</div>'
    ].join("");
    document.body.appendChild(wrap);

    makeDraggable(document.getElementById("rnCard"), document.getElementById("rnHead"));
    document.getElementById("rnCloseBtn").onclick = function () {
      wrap.classList.remove("open");
    };
    document.getElementById("rnSaveBtn").onclick = saveNote;
  }

  function loadNotes() {
    var list = document.getElementById("rnList");
    if (!list) return;
    fetch("/api/review_notes")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var notes = (data && data.notes) || [];
        if (!notes.length) {
          list.innerHTML = '<div style="color:#94a3b8;font-size:12px;">No reviewer notes saved yet.</div>';
          return;
        }
        list.innerHTML = notes.map(function (n, i) {
          var loc = n.location ? " · <code>" + esc(n.location) + "</code>" : "";
          var auth = n.author ? " · " + esc(n.author) : "";
          return '<div class="rn-item">' +
            '<div class="rn-meta">' +
              '<span><span class="rn-tag">' + esc(n.category || "Note") + '</span><b>' + esc(n.section) + '</b>' + loc + auth + '</span>' +
              '<span>' + esc(n.timestamp || "") + ' <button type="button" class="rn-btn-s" style="padding:1px 6px;font-size:11px;margin-left:6px;" data-rn-del="' + i + '">Delete</button></span>' +
            '</div>' +
            '<div style="white-space:pre-wrap;">' + esc(n.note) + '</div>' +
          '</div>';
        }).join("");
        list.querySelectorAll("[data-rn-del]").forEach(function (btn) {
          btn.onclick = function () {
            var idx = btn.getAttribute("data-rn-del");
            fetch("/api/review_notes/" + idx, { method: "DELETE" }).then(loadNotes);
          };
        });
      })
      .catch(function () {
        list.innerHTML = '<div style="color:#fb7185;font-size:12px;">Could not load reviewer notes.</div>';
      });
  }

  function saveNote() {
    var textEl = document.getElementById("rnText");
    var statusEl = document.getElementById("rnStatus");
    var authorEl = document.getElementById("rnAuthor");
    var note = (textEl.value || "").trim();
    if (!note) {
      statusEl.style.color = "#fbbf24";
      statusEl.textContent = "Please write a note first.";
      return;
    }
    try { localStorage.setItem("golddash_reviewer_name", authorEl.value || ""); } catch (e) {}
    fetch("/api/review_notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: document.getElementById("rnSection").value,
        category: document.getElementById("rnCategory").value,
        author: authorEl.value.trim(),
        location: document.getElementById("rnLocation").value.trim(),
        note: note
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.ok) {
          textEl.value = "";
          document.getElementById("rnLocation").value = "";
          statusEl.style.color = "#34d399";
          statusEl.textContent = "Saved to reviewer_notes.md";
          loadNotes();
        } else {
          statusEl.style.color = "#fb7185";
          statusEl.textContent = (res && res.error) || "Save failed";
        }
      });
  }

  window.openReviewerNotes = function (defaultSection) {
    ensureModal();
    var modal = document.getElementById("rnModal");
    var authorEl = document.getElementById("rnAuthor");
    try {
      var savedName = localStorage.getItem("golddash_reviewer_name");
      if (savedName && !authorEl.value) authorEl.value = savedName;
    } catch (e) {}
    if (defaultSection) {
      var sel = document.getElementById("rnSection");
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value.indexOf(defaultSection) !== -1) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
    document.getElementById("rnStatus").textContent = "";
    modal.classList.add("open");
    loadNotes();
  };
})();
