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
const demo = document.querySelector(".hero-demo");
const slot = document.getElementById("slotPick");
const playDemo = () => {
  slot.classList.add("picked");
  demo.classList.add("play");
};
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  playDemo();
} else {
  setTimeout(playDemo, 700);
}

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

/* ---------- Language: Arabic (default, from the HTML) / English ---------- */
const EN = {
  skip: "Skip to content",
  "nav.roles": "Who it's for",
  "nav.journey": "Patient journey",
  "nav.record": "Medical record",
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
  "hero.title": "Clinic, patient and nurse.<br />On the same page.",
  "hero.lead": "LifeCare connects patients with doctors and nurses on one platform: appointments, medical records, prescriptions and invoices, and follow-up after the visit, in Arabic and English.",
  "hero.note": "Sign up with your mobile number and a verification code, or with Google.",
  "demo.avatar": "S",
  "demo.name": "Dr. Sara Adel",
  "demo.meta": "Internal medicine & diabetes · Maadi clinic",
  "demo.day": "Sunday, 14 December",
  "demo.confirm": "Booking request sent to the doctor",
  "demo.t1": "Dr. Sara accepted your request",
  "demo.t1s": "Sunday 10:30 AM · Maadi clinic",
  "demo.t2": "Reminder: your appointment is tomorrow at 10:30",
  "demo.t2s": "After the visit: reminders for every dose",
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
  document.title = lang === "en" ? "LifeCare | Smart Clinic Management" : AR_TITLE;
  document.querySelector('meta[name="description"]').content =
    lang === "en"
      ? "LifeCare connects patients, doctors and nurses: appointments, medical records, prescriptions, medication reminders, chat and home nursing."
      : AR_DESC;
  langBtn.textContent = lang === "en" ? "ع" : "EN";
  langBtn.setAttribute("aria-label", lang === "en" ? "التبديل للعربية" : "Switch to English");
  try { localStorage.setItem("lc-lang", lang); } catch (e) { /* storage unavailable */ }
};

langBtn.addEventListener("click", () => setLang(document.documentElement.lang === "en" ? "ar" : "en"));

let saved = null;
try { saved = localStorage.getItem("lc-lang"); } catch (e) { /* storage unavailable */ }
const fromUrl = new URLSearchParams(location.search).get("lang");
if ((fromUrl || saved) === "en") setLang("en");
