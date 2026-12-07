/**
 * app.js — Interactive engine undangan pernikahan
 * Bergantung pada window.UNDANGAN yang didefinisikan di data.js
 */
(function () {
  const C = window.UNDANGAN || {};
  const HARI  = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
                 "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  /* ─── HELPERS ─────────────────────────────────────────────── */

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
  }

  function formatIndoDate(isoStr) {
    if (!isoStr) return "";
    const [y, m, d] = isoStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return `${HARI[dt.getDay()]}, ${d} ${BULAN[m - 1]} ${y}`;
  }

  function formatDotsDate(isoStr) {
    if (!isoStr) return "";
    const [y, m, d] = isoStr.split("-");
    return `${d} . ${m} . ${y}`;
  }

  /** Memecah ISO date menjadi tiga bagian untuk tampilan event card */
  function formatDateParts(isoStr) {
    if (!isoStr) return { day: "", date: "", monthYear: "" };
    const [y, m, d] = isoStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return {
      day: HARI[dt.getDay()].toUpperCase(),
      date: d,
      monthYear: `${BULAN[m - 1].toUpperCase()} ${y}`
    };
  }

  function buildGoogleCalendarUrl(title, dateIso, timeRange, locationStr, details) {
    const cleanDate = dateIso.replace(/-/g, "");
    let startTime = "110000";
    let endTime   = "160000";
    if (timeRange) {
      const matches = timeRange.match(/(\d{2})[.:](\d{2})/g);
      if (matches && matches.length >= 1) {
        startTime = matches[0].replace(/[.:]/g, "") + "00";
        if (matches.length >= 2) endTime = matches[1].replace(/[.:]/g, "") + "00";
      }
    }
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${cleanDate}T${startTime}/${cleanDate}T${endTime}`,
      details: details || "",
      location: locationStr || "",
      ctz: "Asia/Jakarta"
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /* ─── 1. NAMA TAMU DARI URL ────────────────────────────────
   * Mendukung:
   *   ?to=Nama+Tamu          (format lama)
   *   ?guest=Nama+Tamu       (format alternatif)
   * Contoh: index.html?to=Budi+Santoso  →  "Budi Santoso"
   */
  function getGuestFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("to") || params.get("guest") || "";
    if (!raw) return { name: C.defaultGuest || "Bapak/Ibu/Saudara/i", fromUrl: false };
    const decoded = raw.replace(/\+/g, " ").trim();
    return {
      name: decoded || (C.defaultGuest || "Bapak/Ibu/Saudara/i"),
      fromUrl: !!decoded
    };
  }

  const { name: guestName, fromUrl: guestFromUrl } = getGuestFromUrl();

  document.querySelectorAll("[data-guest]").forEach(el => { el.textContent = guestName; });

  const nameInput = document.querySelector('#wish-form input[name="name"]');
  if (nameInput && guestFromUrl) nameInput.value = guestName;

  /* ─── 2. BINDING TEKS & GAMBAR ────────────────────────────── */
  const resolvedImages = {
    coverPhoto:   C.coverPhoto,
    heroPhoto:    C.heroPhoto    || C.coverPhoto,
    closingPhoto: C.closingPhoto || (C.gallery?.length ? C.gallery[C.gallery.length - 1] : C.coverPhoto),
    "groom.photo": getByPath(C, "groom.photo"),
    "bride.photo": getByPath(C, "bride.photo")
  };

  document.querySelectorAll("[data-bg]").forEach(el => {
    const src = resolvedImages[el.dataset.bg] || getByPath(C, el.dataset.bg);
    if (src) el.style.backgroundImage = `url("${src}")`;
  });

  document.querySelectorAll("[data-bind]").forEach(el => {
    const val = getByPath(C, el.dataset.bind);
    if (val) { el.textContent = val; el.hidden = false; }
  });

  document.querySelectorAll("[data-date-dots]").forEach(el => { el.textContent = formatDotsDate(C.date); });
  document.querySelectorAll("[data-date-full]").forEach(el => { el.textContent = formatIndoDate(C.date); });

  document.querySelectorAll("[data-ig]").forEach(el => {
    const handle = getByPath(C, el.dataset.ig);
    if (handle) {
      el.href = `https://instagram.com/${handle.replace(/^@/, "")}`;
      const span = el.querySelector(".ig-text");
      if (span) span.textContent = `@${handle.replace(/^@/, "")}`;
    } else {
      el.hidden = true;
    }
  });

  /* ─── 3. SIMPAN TANGGAL (HERO) ─────────────────────────────── */
  const saveDateBtn = document.getElementById("save-date");
  if (saveDateBtn && C.events?.length) {
    const ev = C.events[0];
    saveDateBtn.href = buildGoogleCalendarUrl(
      `${C.title} - ${ev.title}`, ev.date, ev.time,
      `${ev.place}, ${ev.address}`, C.intro
    );
  }

  /* ─── 4. COUNTDOWN TIMER ────────────────────────────────────── */
  const targetTs = new Date(C.countdownTo || "2026-12-25T11:00:00+07:00").getTime();
  const cdDays    = document.querySelector('[data-cd="days"]');
  const cdHours   = document.querySelector('[data-cd="hours"]');
  const cdMinutes = document.querySelector('[data-cd="minutes"]');
  const cdSeconds = document.querySelector('[data-cd="seconds"]');

  function updateCountdown() {
    const diff = Math.max(0, targetTs - Date.now());
    if (cdDays)    cdDays.textContent    = String(Math.floor(diff / 86400000)).padStart(2, "0");
    if (cdHours)   cdHours.textContent   = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    if (cdMinutes) cdMinutes.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    if (cdSeconds) cdSeconds.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ─── 5. RENDER EVENT CARD & PETA ──────────────────────────── */
  const eventList = document.getElementById("event-list");
  const mapFrame  = document.getElementById("map-frame");

  function setMapQuery(query) {
    if (mapFrame) mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  if (Array.isArray(C.events) && eventList) {
    C.events.forEach((ev, idx) => {
      const dp = formatDateParts(ev.date);
      const card = document.createElement("article");
      card.className = "event-card reveal";
      card.innerHTML = `
        <div class="event-icon"><i class="bi bi-suit-heart"></i></div>
        <h3 class="event-title">${ev.title}</h3>
        <div class="event-date-block">
          <span class="event-day-name">${dp.day}</span>
          <span class="event-day-num">${dp.date}</span>
          <span class="event-month-year">${dp.monthYear}</span>
        </div>
        <div class="event-time">
          <i class="bi bi-clock"></i>
          <span>${ev.time}</span>
        </div>
        <p class="event-place">${ev.place}</p>
        <p class="event-address">${ev.address}</p>
        <div class="event-actions">
          <a class="btn btn-sm btn-outline" href="${ev.mapsUrl}" target="_blank" rel="noopener">
            <i class="bi bi-geo-alt"></i> Petunjuk Arah
          </a>
        </div>
      `;
      eventList.appendChild(card);

      if (idx === 0) setMapQuery(C.mapQuery || `${ev.place} ${ev.address}`);
    });
  }

  /* ─── 6. GALERI & LIGHTBOX ──────────────────────────────────── */
  const galleryGrid = document.getElementById("gallery-grid");
  const lightbox    = document.getElementById("lightbox");
  const lbImg       = document.getElementById("lb-img");
  let currentPhotoIdx = 0;

  function openLightbox(idx) {
    if (!C.gallery?.length) return;
    currentPhotoIdx = (idx + C.gallery.length) % C.gallery.length;
    lbImg.src = C.gallery[currentPhotoIdx];
    lightbox.classList.add("open");
  }

  function closeLightbox() { lightbox.classList.remove("open"); }

  if (Array.isArray(C.gallery) && galleryGrid) {
    C.gallery.forEach((url, idx) => {
      const item = document.createElement("div");
      item.className = "gallery-item reveal";
      item.innerHTML = `<img src="${url}" alt="Momen Bahagia ${idx + 1}" loading="lazy">`;
      item.addEventListener("click", () => openLightbox(idx));
      galleryGrid.appendChild(item);
    });
  }

  document.getElementById("lb-close")?.addEventListener("click", closeLightbox);
  document.getElementById("lb-prev")?.addEventListener("click", () => openLightbox(currentPhotoIdx - 1));
  document.getElementById("lb-next")?.addEventListener("click", () => openLightbox(currentPhotoIdx + 1));
  lightbox?.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });

  /* ─── 7. WEDDING GIFT ───────────────────────────────────────── */
  const giftList   = document.getElementById("gift-list");
  const giftToggle = document.getElementById("gift-toggle");

  if (Array.isArray(C.gifts) && giftList) {
    C.gifts.forEach(g => {
      const card = document.createElement("div");
      card.className = "bank-card reveal";
      card.innerHTML = `
        <div class="bank-top">
          <span class="bank-name">${g.bank}</span>
          <span class="bank-chip" aria-hidden="true"></span>
        </div>
        <div class="bank-number">${g.number}</div>
        <div class="bank-holder">a.n. ${g.name}</div>
        <button type="button" class="copy-btn" data-copy="${g.number}">
          <i class="bi bi-copy"></i> Salin No. Rekening
        </button>
      `;
      giftList.appendChild(card);
    });

    giftList.addEventListener("click", async e => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      const num = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(num);
      } catch {
        const tmp = Object.assign(document.createElement("input"), { value: num });
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast("Nomor rekening berhasil disalin!");
    });
  }

  giftToggle?.addEventListener("click", () => {
    const isOpen = !giftList.classList.toggle("collapsed");
    if (giftToggle) {
      giftToggle.innerHTML = isOpen
        ? '<i class="bi bi-gift"></i> Sembunyikan'
        : '<i class="bi bi-gift"></i> Kirim Hadiah';
    }
  });

  // Mulai dalam keadaan tersembunyi
  giftList?.classList.add("collapsed");

  /* ─── 8. AUDIO & BUKA UNDANGAN ─────────────────────────────── */
  const bgm      = document.getElementById("bgm");
  const musicBtn = document.getElementById("music-btn");
  const cover    = document.getElementById("cover");
  const openBtn  = document.getElementById("open-btn");

  if (bgm && C.music) bgm.src = C.music;

  function playMusic() {
    if (!bgm?.src) return;
    bgm.play().then(() => musicBtn?.classList.add("playing")).catch(() => {});
  }

  function toggleMusic() {
    if (!bgm?.src) return;
    if (bgm.paused) { playMusic(); }
    else { bgm.pause(); musicBtn?.classList.remove("playing"); }
  }

  musicBtn?.addEventListener("click", toggleMusic);
  openBtn?.addEventListener("click", () => {
    cover?.classList.add("is-hidden");
    document.body.classList.remove("locked");
    playMusic();
  });

  /* ─── 9. RSVP & UCAPAN (Supabase) ─────────────────────────── */
  const wishForm    = document.getElementById("wish-form");
  const wishListEl  = document.getElementById("wish-list");
  const wishMoreBtn = document.getElementById("wish-more");

  // Supabase REST helpers
  const SB_URL     = window.SUPABASE_URL;
  const SB_KEY     = window.SUPABASE_KEY;
  const SB_HEADERS = {
    "Content-Type": "application/json",
    "apikey": SB_KEY,
    "Authorization": `Bearer ${SB_KEY}`
  };

  let allWishes    = [];
  let visibleCount = 6;

  /** Format waktu dari ISO string ke label Indonesia */
  function formatWishTime(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    return d.toLocaleString("id-ID", {
      day: "numeric", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta"
    });
  }

  function renderWishes() {
    let hadir = 0, tidak = 0, ragu = 0;
    allWishes.forEach(w => {
      const a = (w.attendance || "").toLowerCase();
      if (a === "hadir") hadir++; else if (a === "tidak") tidak++; else ragu++;
    });

    document.querySelector('[data-count="hadir"]').textContent = hadir;
    document.querySelector('[data-count="tidak"]').textContent = tidak;
    document.querySelector('[data-count="ragu"]').textContent  = ragu;
    document.querySelector("[data-count-total]").textContent   = allWishes.length;

    wishListEl.innerHTML = "";
    allWishes.slice(0, visibleCount).forEach(w => {
      const a          = (w.attendance || "hadir").toLowerCase();
      const label      = a === "hadir" ? "Hadir" : a === "tidak" ? "Tidak Hadir" : "Masih Ragu";
      const badgeClass = a === "hadir" ? "badge-hadir" : a === "tidak" ? "badge-tidak" : "badge-ragu";
      const timeLabel  = w.created_at ? formatWishTime(w.created_at) : (w.time || "");
      const item       = document.createElement("article");
      item.className   = "wish-card";
      item.innerHTML   = `
        <div class="wish-top">
          <span class="wish-author">${escapeHtml(w.name)}</span>
          <span class="wish-badge ${badgeClass}">${label}</span>
        </div>
        <p class="wish-msg">${escapeHtml(w.message)}</p>
        ${timeLabel ? `<span class="wish-time">${escapeHtml(timeLabel)}</span>` : ""}
      `;
      wishListEl.appendChild(item);
    });

    if (wishMoreBtn) wishMoreBtn.hidden = allWishes.length <= visibleCount;
  }

  /** Ambil semua ucapan dari Supabase, diurutkan terbaru dulu */
  async function loadWishes() {
    try {
      const res = await fetch(
        `${SB_URL}/rest/v1/wishes?order=created_at.desc`,
        { headers: SB_HEADERS }
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) allWishes = data;
      }
    } catch (err) {
      console.warn("Gagal memuat ucapan dari Supabase:", err);
    }
    renderWishes();
  }

  wishMoreBtn?.addEventListener("click", () => { visibleCount += 6; renderWishes(); });

  // Cooldown: cegah submit ulang dalam 3000 detik
  let lastSubmitAt = 0;
  const COOLDOWN_MS = 3000_000;

  wishForm?.addEventListener("submit", async e => {
    e.preventDefault();

    const now = Date.now();
    if (now - lastSubmitAt < COOLDOWN_MS) {
      const sisaDetik = Math.ceil((COOLDOWN_MS - (now - lastSubmitAt)) / 1000);
      showToast(`Mohon tunggu ${sisaDetik} detik sebelum mengirim lagi.`);
      return;
    }

    const submitBtn = document.getElementById("wish-submit");
    const fd        = new FormData(wishForm);
    const payload   = {
      name:       String(fd.get("name")       || "").trim(),
      attendance: String(fd.get("attendance") || "hadir"),
      guests:     Number(fd.get("guests")     || 1),
      message:    String(fd.get("message")    || "").trim()
    };
    if (!payload.name || !payload.message) return;

    submitBtn.disabled  = true;
    const origHTML      = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Mengirim...';

    try {
      const res = await fetch(`${SB_URL}/rest/v1/wishes`, {
        method: "POST",
        headers: { ...SB_HEADERS, "Prefer": "return=representation" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const inserted = await res.json();
        // Supabase mengembalikan array dari row yang baru dibuat
        const newWish = Array.isArray(inserted) ? inserted[0] : inserted;
        allWishes.unshift(newWish);
        lastSubmitAt = Date.now();
        renderWishes();
        wishForm.reset();
        if (nameInput && guestFromUrl) nameInput.value = guestName;
        showToast("Terima kasih! Ucapan Anda terkirim.");
      } else {
        const err = await res.json().catch(() => ({}));
        console.error("Supabase error:", err);
        showToast("Gagal mengirim ucapan. Coba lagi.");
      }
    } catch (err) {
      console.error("Network error:", err);
      showToast("Gagal mengirim ucapan. Coba lagi.");
    }

    submitBtn.disabled  = false;
    submitBtn.innerHTML = origHTML;
  });

  loadWishes();

  /* ─── 10. SCROLL REVEAL & SCROLL-SPY NAV ───────────────────── */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = ["home", "couple", "event", "gallery", "gift", "wishes"]
    .map(id => document.getElementById(id)).filter(Boolean);

  window.addEventListener("scroll", () => {
    const scrollPos = window.scrollY + 220;
    let currentId = "home";
    sections.forEach(sec => { if (sec.offsetTop <= scrollPos) currentId = sec.id; });
    navLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }, { passive: true });

})();
