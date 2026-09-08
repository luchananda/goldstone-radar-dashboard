# Goldstone Radar Data Dashboard

A browser dashboard for building **SHAPE `.obs`** radar datasets from **Goldstone
DSS‑14** observations of a solar‑system target, in two modes:

- **CW (continuous‑wave / Doppler)** — runs the CW pipeline, shows Dr. S. Marshall's
  Doppler echo **spectrum** gallery, and writes `doppler` SET blocks.
- **Delay‑Doppler** — runs the delay‑Doppler pipeline and shows the **FITS** images in
  an in‑browser JS9 viewer.

You **approve or reject** every dataset to decide what goes into the obsfile — one
per mode, plus a single **combined, chronologically‑ordered** obsfile. It also
records **⭐ Awesome Data**: per‑object measurements (delay‑Doppler image
points / extents / boxes + image‑quality code, and CW Max/Min SNR + Doppler
extent + bandwidth) saved to a standalone catalog (`.jsonl` + `.csv`).

---

## 🔭 See what it looks like — live preview

**▶ [Open the interactive preview](https://luchananda.github.io/goldstone-radar-dashboard/preview.html)**

A non‑functional, click‑through tour of the whole interface — the landing page, the
mode chooser, and both the CW and delay‑Doppler dashboards — with live hover
tooltips explaining every control. Nothing runs and no data is loaded; it's purely
to show the platform. *(If the link 404s, enable **GitHub Pages** for this repo:
Settings → Pages → Deploy from branch → `main` / root.)*

---

## The actual application (source code)

The dashboard, its two pipelines, and the install/run docs live in a **separate,
private repository**:

> **`github.com/luchananda/goldstone-radar-dashboard-app`** *(private)*

### Requesting access

This project is shared only with named collaborators. **To request access, message
[@luchananda](https://github.com/luchananda) on GitHub** and I'll add you as a
read‑only collaborator; you can then download or clone it and run it locally.

---

## How people run it (once they have access)

It runs **locally** — GitHub only stores and shows the code; it is never executed on
GitHub. After downloading the app repository:

```bash
cd goldstone-radar-dashboard-app
python3 -m pip install -r requirements.txt
python3 merged_dd_cw_app.py        # or ./run.sh
```

Then open **http://localhost:5053**. On a Mac you can instead **double‑click
`Start_Goldstone_Dashboard.command`**. Full details are in `INSTALL_AND_RUN.md`
inside the app repository. **Delay‑Doppler mode also needs [SAOImage DS9](https://sites.google.com/cfa.harvard.edu/saoimageds9)** (free).

---

## Credits & terms

Built at the **Florida Space Institute · University of Central Florida** for
**Goldstone DSS‑14** radar work, with Claude AI. Includes Dr. S. Marshall's CW
spectrum script.

**All rights reserved.** This preview and the linked application are shared for
evaluation by named collaborators only — not open source. See `LICENSE`.
