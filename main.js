/* LifeCare landing
 * APP_URL: the system's address. Every element with data-app="/path" links into it.
 */
const APP_URL = "https://life-care-front.vercel.app";

document.documentElement.classList.add("js");

/* ---------- Links into the system ---------- */
document.querySelectorAll("[data-app]").forEach((el) => {
  el.setAttribute("href", APP_URL.replace(/\/$/, "") + el.dataset.app);
});

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Header: border on scroll + mobile menu ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const menuBtn = document.getElementById("menuToggle");
const nav = document.getElementById("mainNav");
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") !== "true";
  menuBtn.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menuBtn.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  })
);

/* ---------- Hero: one booking sequence on load ---------- */
const stage = document.querySelector(".stage");
const slot = document.getElementById("slotPick");
const playDemo = () => {
  slot.classList.add("picked");
  stage.classList.add("play");
};
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  playDemo();
} else {
  setTimeout(playDemo, 700);
}

/* ---------- Hero search: opens the system's doctor search ---------- */
document.getElementById("heroSearch").addEventListener("submit", (e) => {
  e.preventDefault();
  const params = new URLSearchParams();
  const spec = document.getElementById("hsSpecialty");
  const area = document.getElementById("hsArea").value.trim();
  if (spec.value || spec.selectedIndex > 0) params.set("specialty", spec.options[spec.selectedIndex].text);
  if (area) params.set("area", area);
  const qs = params.toString();
  window.location.href = APP_URL.replace(/\/$/, "") + "/patient/search-doctor" + (qs ? "?" + qs : "");
});

/* ---------- Doctor week view (illustrative) ---------- */
const WEEK = {
  ar: { days: ["سبت", "أحد", "اتنين", "تلات", "أربع", "خميس"], dates: ["13", "14", "15", "16", "17", "18"] },
  en: { days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], dates: ["13", "14", "15", "16", "17", "18"] },
};
const TIMES = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "1:00"];
// b = booked, b2 = booked (new), f = free, o = day off
const PATTERN = [
  "bbfbbfb", "bbbb2fbf", "ooooooo", "bfbbffb", "bbbbfbb", "fbffbff",
];
const renderWeek = (lang) => {
  const grid = document.getElementById("weekGrid");
  if (!grid) return;
  const w = WEEK[lang] || WEEK.ar;
  let html = "<span></span>";
  w.days.forEach((d, i) => { html += `<span class="wk-day">${d}<small>${w.dates[i]}</small></span>`; });
  TIMES.forEach((t, r) => {
    html += `<span class="wk-time">${t}</span>`;
    PATTERN.forEach((col) => {
      const cells = col.replace("b2", "n");
      const c = cells[r] || "f";
      const cls = c === "b" ? "b" : c === "n" ? "b2" : c === "o" ? "off" : "";
      html += `<span class="wk-cell ${cls}"></span>`;
    });
  });
  grid.innerHTML = html;
};
renderWeek("ar");

/* ---------- Role tabs (arrow keys supported) ---------- */
const tabs = [...document.querySelectorAll('.role-tabs [role="tab"]')];
const selectTab = (tab, focus) => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
};
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    const rtl = document.documentElement.dir === "rtl";
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let j = null;
    if (e.key === next) j = (i + 1) % tabs.length;
    if (e.key === prev) j = (i - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = tabs.length - 1;
    if (j !== null) {
      e.preventDefault();
      selectTab(tabs[j], true);
    }
  });
});


/* ---------- Theme: system by default, toggle overrides (saved) ---------- */
const themeBtn = document.getElementById("themeToggle");
const isDark = () => {
  const t = document.documentElement.getAttribute("data-theme");
  if (t) return t === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};
const syncThemeLabel = () => {
  const en = document.documentElement.lang === "en";
  const dark = isDark();
  themeBtn.setAttribute("aria-label", dark ? (en ? "Light mode" : "الوضع الفاتح") : (en ? "Dark mode" : "الوضع الداكن"));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#081230" : "#0A2660");
};
themeBtn.addEventListener("click", () => {
  const next = isDark() ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("lc-theme", next); } catch (e) { /* storage unavailable */ }
  syncThemeLabel();
});
window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", syncThemeLabel);
syncThemeLabel();

/* ---------- Demo player: scenes played on a timeline, like a short video ---------- */
const player = document.getElementById("player");
const vpScreen = document.getElementById("vpScreen");
const vpCanvas = document.getElementById("vpCanvas");
const scenes = [...vpCanvas.querySelectorAll(".sc")];
const durs = scenes.map((s) => parseFloat(s.dataset.dur));
const total = durs.reduce((a, b) => a + b, 0);
const starts = durs.map((_, i) => durs.slice(0, i).reduce((a, b) => a + b, 0));
const chaptersEl = document.getElementById("vpChapters");
const timeEl = document.getElementById("vpTime");
const toggleBtn = document.getElementById("vpToggle");
let vt = 0, current = -1, playing = false, last = 0, raf = 0, userPaused = false;

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const layout = () => {
  const w = vpScreen.clientWidth;
  const tall = w < 640;
  player.dataset.layout = tall ? "tall" : "wide";
  const cw = tall ? 480 : 960;
  vpCanvas.style.transform = `scale(${w / cw})`;
};
new ResizeObserver(layout).observe(vpScreen);
layout();

const buildChapters = () => {
  const en = document.documentElement.lang === "en";
  chaptersEl.innerHTML = "";
  scenes.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "vp-ch";
    b.style.setProperty("--w", durs[i]);
    const label = s.querySelector("h3")?.textContent || "LifeCare";
    b.innerHTML = `<span class="bar"><span class="fill"></span></span><span>${label}</span>`;
    b.setAttribute("aria-label", (en ? "Go to: " : "انتقل إلى: ") + label);
    b.addEventListener("click", () => { seek(i); play(); });
    chaptersEl.appendChild(b);
  });
  paint();
};

const showScene = (i, restart) => {
  if (i === current && !restart) return;
  scenes.forEach((s, k) => {
    s.classList.remove("rest");
    if (k !== i) s.classList.remove("on");
  });
  const s = scenes[i];
  s.classList.remove("on");
  void s.offsetWidth; // restart CSS animations
  s.classList.add("on");
  current = i;
};

const paint = () => {
  const bars = chaptersEl.querySelectorAll(".vp-ch");
  bars.forEach((b, i) => {
    const p = Math.min(1, Math.max(0, (vt - starts[i]) / durs[i]));
    b.querySelector(".fill").style.width = `${p * 100}%`;
    b.setAttribute("aria-current", String(i === current));
  });
  timeEl.textContent = `${fmt(vt)} / ${fmt(total)}`;
};

const tick = (now) => {
  const dt = (now - last) / 1000;
  last = now;
  vt = Math.min(total, vt + dt);
  let i = starts.findIndex((st, k) => vt >= st && vt < st + durs[k]);
  if (i === -1) i = scenes.length - 1;
  showScene(i);
  paint();
  if (vt >= total) { end(); return; }
  raf = requestAnimationFrame(tick);
};

const play = () => {
  if (vt >= total) { vt = 0; current = -1; }
  if (current === -1) showScene(0, true);
  playing = true;
  player.classList.remove("paused");
  player.dataset.state = "playing";
  toggleBtn.setAttribute("aria-label", document.documentElement.lang === "en" ? "Pause" : "إيقاف مؤقت");
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
};
const pause = () => {
  playing = false;
  cancelAnimationFrame(raf);
  player.classList.add("paused");
  player.dataset.state = "paused";
  toggleBtn.setAttribute("aria-label", document.documentElement.lang === "en" ? "Play" : "تشغيل");
};
const end = () => {
  playing = false;
  cancelAnimationFrame(raf);
  player.dataset.state = "ended";
  toggleBtn.setAttribute("aria-label", document.documentElement.lang === "en" ? "Replay" : "إعادة التشغيل");
};
const seek = (i) => {
  vt = starts[i];
  showScene(i, true);
  player.classList.remove("paused");
  paint();
};

toggleBtn.addEventListener("click", () => {
  if (playing) { userPaused = true; pause(); } else { userPaused = false; play(); }
});
document.getElementById("vpBig").addEventListener("click", () => { userPaused = false; play(); });

// Start when the player is mostly on screen; pause when it scrolls away.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.55) {
        if (!playing && !userPaused && !reduceMotion && player.dataset.state !== "ended") play();
      } else if (playing && e.intersectionRatio < 0.2) {
        pause();
      }
    });
  }, { threshold: [0, 0.2, 0.55] }).observe(player);
}
document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });
buildChapters();

/* ---------- Language: Arabic (default, from the HTML) / English ---------- */
const EN = {
  "v.av2": "M",
  "v.av3": "H",
  "v.av4": "A",
  "v.av5": "M",
  "v.av6": "K",
  "nav.demo": "Watch the demo",
  "v.title": "See how LifeCare works in under a minute",
  "v.lead": "A full booking journey: finding a doctor, approval and reminders, the prescription, and follow-up from home.",
  "v.play": "Play the demo",
  "v.s1": "Find a doctor",
  "v.s1d": "Pick a specialty and area, and see doctors, their ratings and the next open slot.",
  "v.area": "Maadi",
  "v.searchBtn": "Search",
  "v.r1": "Internal medicine & diabetes · Maadi",
  "v.r1n": "Next: today 10:30",
  "v.r2": "Dr. Mohamed Fouad",
  "v.r2s": "Internal medicine & hepatology · Maadi",
  "v.r2n": "Next: tomorrow 6:00",
  "v.r3": "Dr. Hala Samir",
  "v.r3s": "General internal medicine · Degla",
  "v.r3n": "Next: Monday 11:00",
  "v.s2": "Pick a time and book",
  "v.s2d": "Only slots that are really free are shown. Book for yourself or a family member.",
  "v.price": "Visit EGP 400",
  "v.d1": "Sat 13",
  "v.d2": "Sun 14",
  "v.d3": "Mon 15",
  "v.d4": "Tue 16",
  "v.for": "Booking for:",
  "v.forMe": "Me (Ahmed Mahmoud)",
  "v.sent": "Booking request sent to the doctor",
  "v.s3": "The doctor accepts",
  "v.s3d": "The request shows up on the doctor's dashboard instantly, ready to accept or decline.",
  "v.reqHead": "Booking requests · Maadi clinic",
  "v.reqWhen": "New visit · Sunday 10:30 AM",
  "v.reqWhen2": "Consultation · Sunday 11:00 AM",
  "v.reqName3": "Karim Adel",
  "v.reqWhen3": "Follow-up · Sunday 12:30 PM",
  "v.notified": "The patient was notified",
  "v.s4": "Notified and reminded",
  "v.s4d": "The patient learns the booking is confirmed, then gets reminders a day and an hour before.",
  "v.lockDate": "Saturday 13 December",
  "v.n1": "Sunday 10:30 AM · Maadi clinic",
  "v.n2": "Reminder: your appointment is tomorrow at 10:30",
  "v.n2s": "Dr. Sara Adel · Maadi clinic",
  "v.n3": "Your appointment is in an hour",
  "v.n3s": "Tap to see the address",
  "v.now": "now",
  "v.ago1": "tomorrow",
  "v.ago2": "9:30 AM",
  "v.s5": "The visit and prescription",
  "v.s5d": "The doctor records vitals and writes the prescription, all saved to the patient's file.",
  "v.rxTitle": "Prescription · Dr. Sara Adel",
  "v.rxFor": "Patient: Ahmed Mahmoud · 42 years",
  "v.vit1": "BP 120/80",
  "v.vit2": "Fasting sugar 160",
  "v.vit3": "Pulse 78",
  "v.m1": "Metformin 500 mg",
  "v.m1d": "One tablet twice daily after meals · 30 days",
  "v.m2": "Atorvastatin 20 mg",
  "v.m2d": "One tablet at night · 30 days",
  "v.m3": "Vitamin D 50,000 IU",
  "v.m3d": "One capsule weekly · 8 weeks",
  "v.sendRx": "Send to patient",
  "v.saved": "Saved to the patient's file, invoice sent",
  "v.s6": "Follow-up from home",
  "v.s6d": "A reminder for every dose, and chat with the doctor during the follow-up period.",
  "v.dose": "Dose time: Metformin 500",
  "v.doseT": "Today 9:00 PM · after meals",
  "v.taken": "Taken",
  "v.endT": "All of this on one platform",
  "v.endD": "For patients, doctors and nurses, in Arabic and English.",
  "nav.doctors": "For doctors",
  "cta.start": "Sign up",
  "hero.pill": "An Egyptian platform for clinics and home care",
  "search.specLabel": "Specialty",
  "search.areaLabel": "Area",
  "search.any": "All specialties",
  "search.area": "Area",
  "search.go": "Find a doctor",
  "hero.iam": "I'm a:",
  "spec.internal": "Internal medicine",
  "spec.peds": "Paediatrics",
  "spec.dental": "Dentistry",
  "spec.derm": "Dermatology",
  "spec.ortho": "Orthopaedics",
  "spec.obgyn": "Obstetrics & gynaecology",
  "spec.cardio": "Cardiology",
  "spec.ent": "ENT",
  "spec.eye": "Ophthalmology",
  "spec.neuro": "Neurology",
  "spec.uro": "Urology",
  "spec.psych": "Psychiatry",
  "st.dash": "Doctor dashboard · Sunday 14 December",
  "st.k1": "today",
  "st.k2": "new requests",
  "st.k3": "prescriptions",
  "st.a1": "Mona Samir · Follow-up",
  "st.a2": "Karim Adel · New visit",
  "st.a3": "Ahmed Mahmoud · New visit",
  "st.a4": "Salma Youssef · Consultation",
  "st.now": "Now",
  "st.new": "New request",
  "demo.spec": "Internal medicine & diabetes",
  "demo.book": "Confirm booking",
  "demo.t0": "New booking request",
  "demo.t0s": "Ahmed Mahmoud · 10:30 AM",
  "fact.1": "Book times that are actually free",
  "fact.2": "Automatic notifications and reminders",
  "fact.3": "A medical record for the whole family",
  "fact.4": "Arabic and English",
  "ds.title": "Your clinic's whole week on one screen",
  "ds.lead": "Set your working hours once. The system generates slots every day, closes your days off, and brings you every booking request as soon as it arrives.",
  "ds.clinic": "Maadi clinic",
  "ds.booked": "Booked",
  "ds.free": "Free",
  "ds.off": "Day off",
  "ds.p1": "Visit length and breaks",
  "ds.p1d": "Set how long each visit takes and the time after it, and slots are split accordingly.",
  "ds.p2": "Exceptions and days off",
  "ds.p2d": "A day off or different hours? Add an exception and the slots adjust on their own.",
  "ds.p3": "Services and prices per clinic",
  "ds.p3d": "Visit, consultation or extra services, all shown on the invoice.",
  "ds.p4": "Your patients and their history",
  "ds.p4d": "A list of every patient you've seen, with each one's file.",
  "sp.title": "Every specialty in one place",
  "sp.lead": "Pick a specialty and see nearby doctors and their open slots.",
  "ch.online": "Online now",
  "ch.m1": "Doctor, my fasting sugar today is 160. Should I keep the same dose?",
  "ch.m2": "Take one pill in the morning and one at night, and send me the reading in a week.",
  "ch.m3": "HbA1c_test.pdf",
  "ch.title": "Follow-up after the visit, without leaving home",
  "ch.lead": "After a visit, a chat opens between patient and doctor for the follow-up period. A question about a dose, a photo of a test, or a voice note, all saved with the visit.",
  "ch.t1": "Text, photos, files and voice notes",
  "ch.t2": "An instant notification for every new message, on mobile and in the browser",
  "ch.t3": "The chat closes on its own when the follow-up period ends",
  "ch.t4": "You can block any user who bothers you",
  "cmp.title": "A clinic day before and after LifeCare",
  "cmp.h0": "Task",
  "cmp.h1": "Without LifeCare",
  "cmp.h2": "With LifeCare",
  "cmp.r1": "Booking",
  "cmp.r1a": "Phone calls all day and a paper ledger",
  "cmp.r1b": "Online booking requests for free slots only",
  "cmp.r2": "No-shows",
  "cmp.r2a": "Empty slots with no warning",
  "cmp.r2b": "An automatic reminder before the visit",
  "cmp.r3": "Prescription",
  "cmp.r3a": "Handwritten paper that gets lost",
  "cmp.r3b": "An electronic prescription saved to the patient's file",
  "cmp.r4": "Medical history",
  "cmp.r4a": "The patient remembers or brings papers",
  "cmp.r4b": "Conditions, surgeries, medicines and tests on one screen",
  "cmp.r5": "Follow-up",
  "cmp.r5a": "The doctor's personal mobile number",
  "cmp.r5b": "A follow-up chat that closes after a set time",
  "ob.title": "Your clinic on LifeCare in four steps",
  "ob.lead": "Nothing to install. All you need is a phone or a computer.",
  "ob.s1": "Sign up and confirm your number",
  "ob.s1d": "Your mobile number and a code sent by SMS.",
  "ob.s2": "Complete your profile",
  "ob.s2d": "Specialty, qualifications and a photo of your practice licence.",
  "ob.s3": "Add your clinic and services",
  "ob.s3d": "Address, services and the price of each.",
  "ob.s4": "Set your working hours",
  "ob.s4d": "Days, hours and visit length, and the slots generate themselves.",
  "f.lead": "If your question isn't here, log in and message us from inside the platform.",
  "f.q6": "If I take a day off, are bookings closed?",
  "f.a6": "Yes. Add an exception for the days or hours you won't work, and those slots won't show to patients.",
  "f.q7": "How do medication reminders work?",
  "f.a7": "When the doctor writes a prescription, or you add a medicine with its dose and times to your file, you get a notification at every dose.",
  "f.q8": "How do I request a nurse at home?",
  "f.a8": "From your patient account, choose the nursing service, time and address. The nurse receives and accepts the request, and you follow its status in the app.",
  "foot.about": "A platform that connects patients with doctors and nurses: booking, medical records, prescriptions and follow-up.",
  "foot.patients": "For patients",
  "foot.pros": "For doctors & nurses",
  "foot.site": "Site",
  skip: "Skip to content",
  "nav.roles": "Who it's for",
  "nav.journey": "Patient journey",
  "nav.nursing": "Home nursing",
  "nav.faq": "FAQ",
  "cta.login": "Log in",
  "cta.patient": "Book as a patient",
  "cta.doctor": "Register your clinic",
  "cta.patientSignup": "Create a patient account",
  "cta.doctorSignup": "Sign up as a doctor",
  "cta.nurseSignup": "Sign up as a nurse",
  "cta.requestNurse": "Request a nurse",
  "cta.joinNurse": "Join as a nurse",
  "hero.title": "Connected care,<br />from first booking to last dose.",
  "hero.lead": "LifeCare brings patients, doctors and nurses together on one platform: appointments, medical records, prescriptions and invoices, and follow-up after the visit, in Arabic and English.",
  "demo.avatar": "S",
  "demo.name": "Dr. Sara Adel",
  "demo.day": "Sunday, 14 December",
  "demo.t1": "Dr. Sara accepted your request",
  "demo.t1s": "We'll remind you a day before",
  "roles.title": "Everyone finds what they need",
  "roles.lead": "Pick your role and see what LifeCare does for you.",
  "roles.patient": "Patient",
  "roles.doctor": "Doctor",
  "roles.nurse": "Nurse",
  "p.title": "Your doctor, appointments and medical record in your pocket",
  "p.f1": "Find a doctor",
  "p.f1d": "By specialty, location and rating, and save your favourite doctors.",
  "p.f2": "Book times that are actually free",
  "p.f2d": "See each clinic's open slots and follow your request without phone calls.",
  "p.f3": "Medication and appointment reminders",
  "p.f3d": "A notification before your visit, and a reminder for every dose on your prescription.",
  "p.f4": "A profile for the whole family",
  "p.f4d": "Add your children or parents and book for them from the same account.",
  "p.f5": "Message your doctor",
  "p.f5d": "Chat with your doctor after the visit: text, photos and voice notes.",
  "p.v.head": "Upcoming appointments",
  "p.v.r1": "Dr. Sara Adel · Internal medicine",
  "p.v.r1s": "Sunday 10:30 AM",
  "p.v.r2": "Dr. Karim Nabil · Paediatrics",
  "p.v.r2s": "For Youssef (son) · Tuesday 6:00 PM",
  "p.v.r3": "Dose: Metformin 500",
  "p.v.r3s": "Today 9:00 PM",
  "st.confirmed": "Confirmed",
  "st.pending": "In review",
  "st.reminder": "Reminder",
  "st.sent": "Sent",
  "st.accepted": "Accepted",
  "st.done": "Done",
  "d.title": "Run your clinic without paper or ledgers",
  "d.f1": "Several clinics, one account",
  "d.f1d": "Each clinic has its own address, services and prices.",
  "d.f2": "Appointments that create themselves",
  "d.f2d": "Set your working days, hours and visit length, and the slots are generated for you. Days off close with one click.",
  "d.f3": "Every booking request in one place",
  "d.f3d": "Accept or decline, and the patient is notified instantly.",
  "d.f4": "A prescription and invoice after every visit",
  "d.f4d": "Pick medicines from the list, and record vitals and reports in the patient's file.",
  "d.f5": "A profile that introduces you",
  "d.f5d": "Education, experience, certificates and reviews, with a reply to every review.",
  "d.v.head": "Today's requests · Maadi clinic",
  "d.v.r1": "Ahmed Mahmoud",
  "d.v.r1s": "New visit · 10:30 AM",
  "d.v.r2": "Mona Samir",
  "d.v.r2s": "Consultation · 11:00 AM",
  "d.v.r3": "Prescription #2418",
  "d.v.r3s": "3 medicines · sent to patient",
  "d.v.accept": "Accept",
  "d.v.reject": "Decline",
  "n.title": "Your nursing services reach the people who need them",
  "n.f1": "List your services and prices",
  "n.f1d": "Injections, wound dressing, elderly care, post-surgery follow-up.",
  "n.f2": "Get requests as notifications",
  "n.f2d": "Every request shows the service, address and requested time.",
  "n.f3": "Follow each request to the end",
  "n.f3d": "From acceptance to completion, and the patient sees the status as it changes.",
  "n.v.head": "Nursing requests",
  "n.v.r1": "Wound dressing · Nasr City",
  "n.v.r1s": "Today 5:00 PM",
  "n.v.r2": "IV injection · Maadi",
  "n.v.r2s": "Tomorrow 10:00 AM",
  "n.v.r3": "Elderly care · Zamalek",
  "n.v.r3s": "Thursday · 4 hours",
  "j.title": "From the first search to the last dose",
  "j.lead": "A visit doesn't end at the clinic door. Here's what happens at every step.",
  "j.s1": "Finds a doctor",
  "j.s1d": "Search by specialty and area, with reviews from real patients.",
  "j.s2": "Books and waits for approval",
  "j.s2d": "Picks a free slot, and the doctor accepts it from their dashboard.",
  "j.s3": "Gets a reminder",
  "j.s3d": "A notification on mobile and in the browser before the visit.",
  "j.s4": "Sees the doctor, gets the prescription",
  "j.s4d": "Prescription, invoice and reports are saved to their file.",
  "j.s5": "Follows up from home",
  "j.s5d": "Medication reminders, chat with the doctor, and a review of the visit.",
  "r.title": "One medical record instead of a bag of papers",
  "r.lead": "Every visit adds to the record. The doctor sees the history before writing a prescription, and the patient can open any report whenever they need it.",
  "r.patient": "Patient record",
  "r.patientSub": "Ahmed Mahmoud · 42 years",
  "r.vitals": "Vital signs",
  "r.vitalsD": "Blood pressure, sugar, pulse, weight, with dates",
  "r.disease": "Medical history",
  "r.diseaseD": "Chronic conditions and diagnosis dates",
  "r.surgery": "Surgeries",
  "r.surgeryD": "Type, date and outcome",
  "r.meds": "Medications",
  "r.medsD": "Current and past medicines and their schedule",
  "r.rx": "Prescriptions and invoices",
  "r.rxD": "Every prescription and invoice from every visit",
  "r.reports": "Reports and lab results",
  "r.reportsD": "PDF files you can download any time",
  "nu.title": "A nurse at your door",
  "nu.lead": "Request home nursing from nurses registered on the platform, choose the time and address, and follow the request in the app.",
  "nu.c1": "Injections and cannulas",
  "nu.c2": "Wound dressing",
  "nu.c3": "Elderly care",
  "nu.c4": "Post-surgery follow-up",
  "nu.c5": "Vital signs checks",
  "pl.title": "Details that matter every day",
  "pl.f1": "Real-time chat",
  "pl.f1d": "Text, photos, files and voice notes between patient and doctor.",
  "pl.f2": "Instant notifications",
  "pl.f2d": "Accepted bookings, new prescriptions, invoices and messages, on mobile and in the browser.",
  "pl.f3": "Arabic and English",
  "pl.f3d": "The interface and notifications in the language you choose.",
  "pl.f4": "Tasks that run on their own",
  "pl.f4d": "Daily slot generation, and appointment and medication reminders on time.",
  "pl.f5": "Admin dashboard",
  "pl.f5d": "Platform metrics, and management of doctors, nurses, specialties and medicines.",
  "pl.f6": "Easy sign-in",
  "pl.f6d": "With your mobile number and a code, your email, or your Google account.",
  "f.title": "Frequently asked questions",
  "f.q1": "How do I sign up as a doctor?",
  "f.a1": "From “Register your clinic”, enter your mobile number and confirm it with the verification code, then add your details, specialty and practice licence. After that you add your clinics and hours.",
  "f.q2": "Can I book for a family member?",
  "f.a2": "Yes. Add your family members to your account, choose who the booking is for, and each one has their own medical record.",
  "f.q3": "Does the doctor have to accept the booking?",
  "f.a3": "Yes. The booking reaches the doctor as a request, and you're notified as soon as they accept or decline it.",
  "f.q4": "Is the app available in English?",
  "f.a4": "Yes. Switch between Arabic and English any time, and notifications arrive in the same language.",
  "f.q5": "Can I manage more than one clinic?",
  "f.a5": "Yes. Each clinic has its own hours, services and prices, and requests are grouped by clinic.",
  "fin.title": "Start today",
  "fin.lead": "Creating an account takes two minutes. Choose the way that suits you.",
  "foot.tag": "Smart Clinic Management",
  "foot.copy": "All rights reserved",
};

const AR = {};
document.querySelectorAll("[data-i18n]").forEach((el) => {
  if (!(el.dataset.i18n in AR)) AR[el.dataset.i18n] = el.innerHTML;
});
const AR_PH = {};
document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { AR_PH[el.dataset.i18nPlaceholder] = el.placeholder; });
const AR_TITLE = document.title;
const AR_DESC = document.querySelector('meta[name="description"]').content;

const langBtn = document.getElementById("langToggle");
const setLang = (lang) => {
  const dict = lang === "en" ? EN : AR;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = dict[el.dataset.i18n];
    if (v !== undefined) el.innerHTML = v;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const v = (lang === "en" ? EN : AR_PH)[el.dataset.i18nPlaceholder];
    if (v !== undefined) el.placeholder = v;
  });
  renderWeek(lang);
  document.title = lang === "en" ? "LifeCare | Smart Clinic Management" : AR_TITLE;
  document.querySelector('meta[name="description"]').content =
    lang === "en"
      ? "LifeCare connects patients, doctors and nurses: appointments, medical records, prescriptions, medication reminders, chat and home nursing."
      : AR_DESC;
  langBtn.textContent = lang === "en" ? "ع" : "EN";
  buildChapters();
  syncThemeLabel();
  langBtn.setAttribute("aria-label", lang === "en" ? "التبديل للعربية" : "Switch to English");
  try { localStorage.setItem("lc-lang", lang); } catch (e) { /* storage unavailable */ }
};

langBtn.addEventListener("click", () => setLang(document.documentElement.lang === "en" ? "ar" : "en"));

let saved = null;
try { saved = localStorage.getItem("lc-lang"); } catch (e) { /* storage unavailable */ }
const fromUrl = new URLSearchParams(location.search).get("lang");
if ((fromUrl || saved) === "en") setLang("en");
