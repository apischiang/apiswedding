/**
 * data.js — Data payload undangan pernikahan
 *
 * Untuk mengganti nama tamu via URL, gunakan:
 *   ?to=Nama+Tamu          (contoh: index.html?to=Budi+Santoso)
 *   ?guest=Nama+Tamu       (alternatif)
 *
 * ── Supabase config ──────────────────────────────────────────
 * Ucapan tamu disimpan di tabel `wishes` pada project Supabase.
 * Ganti nilai di bawah jika pindah project.
 */
window.SUPABASE_URL = "https://jqtgbqlrcfllxikifwkd.supabase.co";
window.SUPABASE_KEY = "sb_publishable_1lJ5HR8UIDReZ1J5hTrF-g_6Xbl7tJ5";
(function (C, base, p, api) {
  function fix(v) {
    if (typeof v === "string") return /^(images|assets)\//.test(v) ? base + v : v;
    if (v && typeof v === "object") Object.keys(v).forEach(function (k) { v[k] = fix(v[k]); });
    return v;
  }
  fix(C);
  Object.keys(p).forEach(function (k) {
    var v = p[k];
    if (v == null || k === "template") return;
    if ((k === "groom" || k === "bride") && typeof v === "object") {
      var o = C[k] = C[k] || {};
      Object.keys(v).forEach(function (f) {
        if (f === "nickname" && !v[f]) return;
        o[f] = v[f];
      });
    } else {
      C[k] = v;
    }
  });
  C.demo = false;
  C.sampleWishes = [];
})(
  window.UNDANGAN = window.UNDANGAN || {},
  "../template-15-dusty-blue/",
  {
    "title": "The Wedding of Haafidz & Nabilah",
    "date": "2026-12-25",
    "groom": {
      "nickname": "Haafidz",
      "fullname": "Haafidz Nurul Salim, S.Kom",
      "instagram": "apischiang",
      "parents": "Putra pertama dari Bapak H. Moch Kaspuri & Ibu Hj. Siti Mutmainah",
      "photo": "https://admin.queenvitation.com/api/media/invitations/5/0pEUOS2JVWR2vuFZXYAc.jpg"
    },
    "bride": {
      "nickname": "Nabilah",
      "fullname": "Ainun Nabilah, S.Ars",
      "instagram": "aynblbs",
      "parents": "Putri kelima dari Bapak H. Iskandar & Ibu Hj. Sunarti",
      "photo": "https://admin.queenvitation.com/api/media/invitations/5/wrGaQwCdTM91SUMiQZiO.jpg"
    },
    "template": "template-15-dusty-blue",
    "monogram": "H & N",
    "coverPhoto": "https://admin.queenvitation.com/api/media/invitations/5/6HaPaljIXki6sUlE2Oz4.jpg",
    "heroPhoto": "",
    "closingPhoto": "",
    "ogImage": "",
    "gallery": [
      "https://admin.queenvitation.com/api/media/invitations/5/toKc0W7fZia8LlwLFQUx.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/7eCVkUmpQQajFryIen0t.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/8srVNVF4MHhMezq42EER.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/P0eVLSWaFyUAH0dx96D1.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/bVKcEXJlrcYUnkXYfX48.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/02Pj6eu8jZKvWye959AM.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/DxQEuSO1BLQVEqvZss2J.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/gkWRTl3lf6elps1tiXth.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/5tWu2UMY885ZGLLSzrL0.jpg",
      "https://admin.queenvitation.com/api/media/invitations/5/NSOsZfLCd7ZK3BEcyvIk.jpg"
    ],
    "music": "https://admin.queenvitation.com/api/media/invitations/5/uvu9AZYElPAFbh8Nl4U4.mp3",
    "musicCredit": "",
    "events": [
      {
        "title": "Unduh Mantu",
        "icon": "bi-heart",
        "date": "2026-12-25",
        "time": "10.00 - 16.00 WIB",
        "place": "GOR Green Legon Bekasi",
        "address": "Jl. Kp. Legon No.26, Jatimulya, Kec. Tambun Sel., Kabupaten Bekasi, Jawa Barat",
        "mapsUrl": "https://maps.app.goo.gl/a2vtcyrZ8x9bBZWF9"
      }
    ],
    "countdownTo": "2026-12-25T11:00:00+07:00",
    "durationHours": 3,
    "mapQuery": "GOR Green Legon Bekasi Jl. Kp. Legon No.26, Jatimulya, Kec. Tambun Sel., Kabupaten Bekasi, Jawa Barat",
    "defaultGuest": "Bapak/Ibu/Saudara/i",
    "greeting": "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    "intro": "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
    "closing": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    "closingGreeting": "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
    "families": "",
    "giftAddress": "",
    "adatQuote": "",
    "fx": "",
    "quote": {
      "arabic": "",
      "text": "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
      "source": "QS. Ar-Rum : 21"
    },
    "doa": { "arabic": "", "text": "" },
    "live": { "platform": "", "url": "", "time": "", "note": "" },
    "dressCode": { "text": "", "colors": [] },
    "magazine": { "masthead": "", "issue": "", "edition": "", "headline": "", "price": "" },
    "stories": [],
    "gifts": [
      { "bank": "BCA", "number": "8420771828", "name": "Haafidz Nurul Salim" }
    ],
    "coInvite": [],
    "autoScroll": false,
    "qrCheckin": false
  }
);
