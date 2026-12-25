import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const config = window.GRADUATION_CONFIG || {};
const fallbackUnlock = config.unlockAt || "2027-06-25T00:00:00.000Z";
const supabase = config.supabaseUrl && config.supabaseAnonKey
  ? createClient(config.supabaseUrl, config.supabaseAnonKey)
  : null;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const locale = { current: "en" };
let unlockAt = new Date(fallbackUnlock);
let gifts = [];
let selected = { shape: "box", color: "royal", ribbon: "gold", sticker: "star" };
const translations = {
  en: {
    brand: "FOR YOUR BIG DAY", graduateLogin: "Graduate login", eyebrow: "A MILESTONE WORTH CELEBRATING",
    title: 'The next chapter<br /><em>looks good on you.</em>', subtitle: "A little corner of the universe for all the people cheering you on.",
    countdownLabel: "THE BIG REVEAL IN", days: "DAYS", hours: "HOURS", minutes: "MINS", seconds: "SECS",
    stageLabel: "A STAGE FULL OF LOVE", pedestalLabel: "CLASS OF <b>’27</b>", emptyStage: "Be the first to leave a little celebration.", inviteKicker: "MAKE IT PERSONAL",
    inviteTitle: "Send a little<br />celebration.", inviteText: "Design a gift that feels like you. Your words stay a secret until graduation day.",
    designButton: "Design & leave a gift", footer: "Made with love, for a moment that lasts.", studioKicker: "YOUR LITTLE MASTERPIECE",
    studioTitle: "Design your gift", studioDescription: "Pick the details. Keep the surprise.", shapeLabel: "GIFT SHAPE", shapeBox: "Square box",
    shapeCylinder: "Cylinder", shapeCap: "Grad cap", shapeEnvelope: "Envelope", shapeBouquet: "Bouquet", wrapLabel: "WRAP COLOR",
    ribbonLabel: "RIBBON", ribbonGold: "Gold", ribbonSilver: "Silver", ribbonLavender: "Lavender", stickerLabel: "LITTLE TOPPER",
    nextButton: "Add your secret note", secretKicker: "JUST BETWEEN US (FOR NOW)", secretTitle: "Leave a secret note",
    secretDescription: "Your name and message are hidden from everyone until graduation day.", nameLabel: "YOUR NAME", messageLabel: "YOUR MESSAGE",
    privacyNote: "Only the graduate can read this, on or after graduation day.", backButton: "← Back to design", sendButton: "Leave the gift",
    successKicker: "IT’S BEEN LEFT WITH LOVE", successTitle: "Your gift is on the stage.", successText: "Your words are safely tucked away for the big day.",
    doneButton: "Lovely, thank you", graduateOnly: "JUST FOR THE GRADUATE", adminTitle: "A note for you",
    adminDescription: "Sign in to see who’s cheering you on. Notes unlock on graduation day.", emailLabel: "EMAIL", passwordLabel: "PASSWORD",
    signInButton: "Sign in", or: "OR", githubSignIn: "Continue with GitHub",
    adminSetupRequired: "Graduate login is not configured yet. Please try again later.",
    adminUnlocked: "You’re in. Choose a gift on the stage to reveal its note.",
    signOutButton: "Sign out", alreadySent: "You’ve already left your gift from this browser. Thank you for being part of the celebration.",
    setupRequired: "Gift submissions are not configured yet. Please try again after the graduate connects Supabase.", genericError: "Something went wrong. Please try again.",
    invalidDate: "Graduation date is not configured.", lockedAdmin: "Your messages are safely locked until graduation day. Come back when the countdown is over.",
    noMessages: "No notes have arrived just yet.", countdownDone: "The big day is here — congratulations!", sent: "Your gift has been added.",
    signInError: "We couldn’t sign you in. Check your details and try again.", unlockPrefix: "Graduation day:"
  },
  ar: {
    brand: "ليومك الكبير", graduateLogin: "دخول الخريج", eyebrow: "إنجاز يستحق الاحتفال",
    title: "الفصل القادم<br /><em>يليق بك.</em>", subtitle: "مساحة صغيرة لكل من يشجعك ويحتفل بك.",
    countdownLabel: "باقي على لحظة الكشف", days: "يوم", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية",
    stageLabel: "منصة مليئة بالمحبة", pedestalLabel: "دفعة <b>٢٠٢٧</b>", emptyStage: "كن أول من يترك هدية للاحتفال.", inviteKicker: "اجعلها مميزة",
    inviteTitle: "أرسل لمسة<br />من الفرح.", inviteText: "صمّم هدية تعبّر عنك. ستبقى كلماتك سرّاً حتى يوم التخرج.",
    designButton: "صمّم واترك هدية", footer: "صُنعت بمحبة، لذكرى تدوم.", studioKicker: "إبداعك الصغير",
    studioTitle: "صمّم هديتك", studioDescription: "اختر التفاصيل ودع المفاجأة تكتمل.", shapeLabel: "شكل الهدية", shapeBox: "صندوق مربع",
    shapeCylinder: "أسطواني", shapeCap: "قبعة تخرج", shapeEnvelope: "ظرف فاخر", shapeBouquet: "باقة زهور", wrapLabel: "لون التغليف",
    ribbonLabel: "الشريط", ribbonGold: "ذهبي", ribbonSilver: "فضي", ribbonLavender: "لافندر", stickerLabel: "الزينة",
    nextButton: "أضف رسالتك السرية", secretKicker: "بيننا فقط (حالياً)", secretTitle: "اترك رسالة سرية",
    secretDescription: "لن يظهر اسمك ورسالتك لأحد حتى يوم التخرج.", nameLabel: "اسمك", messageLabel: "رسالتك",
    privacyNote: "لن يقرأها إلا الخريج في يوم التخرج أو بعده.", backButton: "→ العودة للتصميم", sendButton: "اترك الهدية",
    successKicker: "تُركت بكل محبة", successTitle: "أصبحت هديتك على المنصة.", successText: "حُفظت كلماتك بأمان لليوم الكبير.",
    doneButton: "شكراً جزيلاً", graduateOnly: "للخريج فقط", adminTitle: "رسالة لك",
    adminDescription: "سجّل الدخول لترى من يحتفل بك. ستُفتح الرسائل يوم التخرج.", emailLabel: "البريد الإلكتروني", passwordLabel: "كلمة المرور",
    signInButton: "تسجيل الدخول", or: "أو", githubSignIn: "المتابعة باستخدام GitHub",
    adminSetupRequired: "لم يتم إعداد دخول الخريج بعد. يرجى المحاولة لاحقاً.",
    adminUnlocked: "تم الدخول. اختر هدية من المنصة لقراءة رسالتها.",
    signOutButton: "تسجيل الخروج", alreadySent: "لقد تركت هديتك من هذا المتصفح مسبقاً. شكراً لمشاركتك الاحتفال.",
    setupRequired: "لم يتم إعداد إرسال الهدايا بعد. يرجى المحاولة بعد ربط Supabase.", genericError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    invalidDate: "لم يتم إعداد تاريخ التخرج.", lockedAdmin: "رسائلك محفوظة بأمان حتى يوم التخرج. عد بعد انتهاء العد التنازلي.",
    noMessages: "لم تصل أي رسائل بعد.", countdownDone: "حلّ اليوم الكبير — مبارك التخرج!", sent: "تمت إضافة هديتك.",
    signInError: "تعذّر تسجيل الدخول. تحقق من بياناتك وحاول مجدداً.", unlockPrefix: "يوم التخرج:"
  }
};
const colors = {
  royal: ["#7750ae", "#4d2b7c"], lavender: ["#c1a0e9", "#8666b2"], pearl: ["#e8e1eb", "#aaa2b5"],
  midnight: ["#393044", "#17121f"], plum: ["#6e3477", "#431c4f"]
};
const ribbonColors = { gold: "#efd38b", silver: "#e5e0ee", lavender: "#c5a9ed" };
const stickerIcons = { star: "✦", heart: "♥", scroll: "▤", sparkle: "✧" };
const shapePositions = [
  [24, 43, -9], [37, 18, 8], [48, 36, -4], [62, 17, 7], [74, 43, 8], [31, 65, 6], [68, 64, -8],
  [18, 20, 7], [81, 18, -6], [43, 68, 8], [57, 57, -6], [52, 6, 5]
];

function text(key) { return translations[locale.current][key] || translations.en[key] || key; }

function setLanguage(language) {
  locale.current = language;
  const rtl = language === "ar";
  document.documentElement.lang = language;
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  document.body.dir = rtl ? "rtl" : "ltr";
  $("#languageToggle").textContent = rtl ? "English" : "العربية";
  $$("[data-i18n]").forEach((element) => {
    const value = text(element.dataset.i18n);
    if (value.includes("<")) element.innerHTML = value;
    else element.textContent = value;
  });
  $("#unlockCaption").textContent = `${text("unlockPrefix")} ${new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(unlockAt)}`;
  renderGifts();
  renderAdminMessages();
}

function makeGiftMarkup(gift, index) {
  const [light, dark] = colors[gift.wrap_color] || colors.royal;
  const position = shapePositions[index % shapePositions.length];
  return `<button type="button" class="gift" aria-label="${locale.current === "ar" ? "هدية مجهولة" : "Anonymous gift"}" data-gift-id="${gift.id}" data-shape="${gift.shape}" style="left:${position[0]}%;top:${position[1]}%;--rotation:${position[2]}deg;--gift-color:${light};--gift-dark:${dark};--ribbon-color:${ribbonColors[gift.ribbon_color] || ribbonColors.gold}"><span class="gift-symbol">${stickerIcons[gift.sticker] || "✦"}</span></button>`;
}

function renderGifts() {
  const field = $("#giftField");
  $("#giftCount").textContent = gifts.length;
  if (!gifts.length) {
    field.innerHTML = `<div class="empty-stage"><span>✧</span>${text("emptyStage")}</div>`;
    return;
  }
  field.innerHTML = gifts.map(makeGiftMarkup).join("");
}

function tick() {
  const remaining = unlockAt.getTime() - Date.now();
  if (Number.isNaN(unlockAt.getTime())) {
    $("#unlockCaption").textContent = text("invalidDate");
    return;
  }
  if (remaining <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach((unit) => { $(`#${unit}`).textContent = "00"; });
    $("#unlockCaption").textContent = text("countdownDone");
    return;
  }
  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining / 3600000) % 24),
    minutes: Math.floor((remaining / 60000) % 60),
    seconds: Math.floor((remaining / 1000) % 60)
  };
  Object.entries(values).forEach(([unit, value]) => { $(`#${unit}`).textContent = String(value).padStart(2, "0"); });
}

async function loadSettings() {
  if (!supabase) return;
  const { data, error } = await supabase.from("graduation_settings").select("unlock_at").eq("id", true).single();
  if (error) {
    console.error("Could not load graduation settings:", error.message);
    return;
  }
  unlockAt = new Date(data.unlock_at);
  setLanguage(locale.current);
  tick();
}

async function loadPublicGifts() {
  if (!supabase) {
    gifts = [];
    renderGifts();
    return;
  }
  const { data, error } = await supabase.from("public_gifts").select("id, shape, wrap_color, ribbon_color, sticker").order("created_at", { ascending: true });
  if (error) {
    console.error("Could not load public gifts:", error.message);
    return;
  }
  gifts = data || [];
  renderGifts();
}

function openModal(id) {
  $(`#${id}`).hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal(id) {
  $(`#${id}`).hidden = true;
  document.body.style.overflow = "";
}

function showStep(step) {
  $("#designStep").hidden = step !== 1;
  $("#messageStep").hidden = step !== 2;
  $$(".progress-step").forEach((dot) => dot.classList.toggle("active", Number(dot.dataset.stepDot) === step));
}

function closeGift() {
  closeModal("giftModal");
  showStep(1);
  $("#giftError").textContent = "";
  $("#giftModal").querySelector("form").reset();
  $("#designStep").hidden = true;
  $("#successStep").hidden = true;
  $("#messageStep").hidden = false;
}

function anonymousId() {
  let id = localStorage.getItem("grad-visitor-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("grad-visitor-id", id);
  }
  return id;
}

function alreadySubmitted() {
  return localStorage.getItem("grad-gift-submitted") === "yes";
}

function setSubmitted() {
  localStorage.setItem("grad-gift-submitted", "yes");
}

function validateMessage() {
  const name = $("#senderName").value.trim();
  const message = $("#messageText").value.trim();
  if (!name || !message) {
    $("#giftError").textContent = text("genericError");
    return null;
  }
  return { name, message };
}

async function submitGift(event) {
  event.preventDefault();
  $("#giftError").textContent = "";
  if (alreadySubmitted()) {
    $("#giftError").textContent = text("alreadySent");
    return;
  }
  const secret = validateMessage();
  if (!secret) return;
  const submitButton = $("#submitGift");
  submitButton.disabled = true;
  try {
    const payload = {
      ...selected,
      sender_name: secret.name,
      message: secret.message,
      visitor_token: anonymousId()
    };
    if (!supabase) throw new Error(text("setupRequired"));
    const { data, error } = await supabase.functions.invoke("submit-gift", { body: payload });
    let errorCode = data?.error;
    if (error?.context instanceof Response) {
      const body = await error.context.clone().json().catch(() => null);
      errorCode ||= body?.error;
    }
    if (error || !data?.ok) throw new Error(errorCode === "already_submitted" ? text("alreadySent") : text("genericError"));
    setSubmitted();
    await loadPublicGifts();
    $("#messageStep").reset();
    renderGifts();
    $("#messageStep").hidden = true;
    $("#successStep").hidden = false;
  } catch (error) {
    console.error("Gift submission failed:", error);
    $("#giftError").textContent = error.message || text("genericError");
  } finally {
    submitButton.disabled = false;
  }
}

async function signInAdmin(event) {
  event.preventDefault();
  $("#adminError").textContent = "";
  if (!supabase) {
    $("#adminError").textContent = text("adminSetupRequired");
    return;
  }
  const button = $("#adminForm").querySelector("button");
  button.disabled = true;
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: $("#adminEmail").value.trim(),
      password: $("#adminPassword").value
    });
    if (error) throw error;
    await renderAdminMessages();
  } catch (error) {
    console.error("Graduate sign-in failed:", error.message);
    $("#adminError").textContent = text("signInError");
  } finally {
    button.disabled = false;
  }
}

async function signInWithGitHub() {
  $("#adminError").textContent = "";
  if (!supabase) {
    $("#adminError").textContent = text("adminSetupRequired");
    return;
  }
  const button = $("#githubSignIn");
  button.disabled = true;
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: window.location.href }
    });
    if (error) throw error;
  } catch (error) {
    console.error("GitHub sign-in failed:", error.message);
    $("#adminError").textContent = text("signInError");
    button.disabled = false;
  }
}

async function renderAdminMessages() {
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  const box = $("#adminGifts");
  if (!session) {
    box.hidden = true;
    $("#adminForm").hidden = false;
    return;
  }
  $("#adminForm").hidden = true;
  box.hidden = false;
  if (Date.now() < unlockAt.getTime()) {
    box.innerHTML = `<p class="form-error">${text("lockedAdmin")}</p><button class="text-button" data-admin-signout type="button">${text("signOutButton")}</button>`;
    return;
  }
  box.innerHTML = `<p class="modal-description">${text("adminUnlocked")}</p><button class="text-button" data-admin-signout type="button">${text("signOutButton")}</button>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function launchConfetti() {
  const colors = ["#e8c77d", "#bd9de7", "#f7e6ac", "#704caf", "#ead7ff"];
  for (let i = 0; i < 75; i++) {
    const bit = document.createElement("i");
    bit.style.cssText = `position:fixed;z-index:30;top:-12px;left:${Math.random() * 100}vw;width:${5 + Math.random() * 6}px;height:${8 + Math.random() * 9}px;background:${colors[i % colors.length]};pointer-events:none;border-radius:2px;animation:confetti-fall ${2.4 + Math.random() * 2}s linear forwards;transform:rotate(${Math.random() * 180}deg)`;
    document.body.append(bit);
    window.setTimeout(() => bit.remove(), 4700);
  }
}

function showGiftReveal(gift) {
  if (Date.now() < unlockAt.getTime()) return;
  const toast = $("#revealToast");
  toast.innerHTML = `<strong>${escapeHtml(gift.sender_name)}</strong><p>${escapeHtml(gift.message)}</p>`;
  toast.hidden = false;
  window.setTimeout(() => { toast.hidden = true; }, 5500);
  launchConfetti();
}

function bindEvents() {
  $("#languageToggle").addEventListener("click", () => setLanguage(locale.current === "en" ? "ar" : "en"));
  $("#designOpen").addEventListener("click", () => {
    if (alreadySubmitted()) {
      $("#giftError").textContent = text("alreadySent");
      openModal("giftModal");
      showStep(2);
      return;
    }
    $("#successStep").hidden = true;
    $("#designStep").hidden = false;
    $("#messageStep").hidden = true;
    showStep(1);
    openModal("giftModal");
  });
  $("#adminOpen").addEventListener("click", () => {
    $("#adminGifts").hidden = true;
    $("#adminForm").hidden = false;
    $("#adminError").textContent = "";
    openModal("adminModal");
    renderAdminMessages();
  });
  $$(".close-button, [data-close]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.close || button.closest(".modal-backdrop").id;
    closeModal(id);
    if (id === "giftModal") closeGift();
  }));
  $$(".modal-backdrop").forEach((backdrop) => backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeModal(backdrop.id);
      if (backdrop.id === "giftModal") closeGift();
    }
  }));
  $$(".shape-choice").forEach((button) => button.addEventListener("click", () => {
    $$(".shape-choice").forEach((choice) => choice.classList.remove("selected"));
    button.classList.add("selected");
    selected.shape = button.dataset.shape;
  }));
  $$(".swatch").forEach((button) => button.addEventListener("click", () => {
    $$(".swatch").forEach((swatch) => swatch.classList.remove("selected"));
    button.classList.add("selected");
    selected.color = button.dataset.color;
  }));
  $$(".pill").forEach((button) => button.addEventListener("click", () => {
    $$(".pill").forEach((pill) => pill.classList.remove("selected"));
    button.classList.add("selected");
    selected.ribbon = button.dataset.ribbon;
  }));
  $("#stickerSelect").addEventListener("change", (event) => { selected.sticker = event.target.value; });
  $("#toMessage").addEventListener("click", () => showStep(2));
  $("#backToDesign").addEventListener("click", () => showStep(1));
  $("#messageStep").addEventListener("submit", submitGift);
  $("#adminForm").addEventListener("submit", signInAdmin);
  $("#githubSignIn").addEventListener("click", signInWithGitHub);
  $("#adminModal").addEventListener("click", async (event) => {
    if (!event.target.closest("[data-admin-signout]") || !supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Graduate sign-out failed:", error.message);
      return;
    }
    await renderAdminMessages();
  });
  $("#giftField").addEventListener("click", (event) => {
    const element = event.target.closest(".gift");
    if (!element || Date.now() < unlockAt.getTime() || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return;
      supabase.from("secret_messages").select("sender_name, message")
        .eq("gift_id", element.dataset.giftId).maybeSingle().then(({ data: note, error }) => {
        if (error) {
          console.error("Could not load secret messages:", error.message);
          return;
        }
        if (note) showGiftReveal(note);
      });
    });
  });
}

async function init() {
  setLanguage("en");
  bindEvents();
  tick();
  window.setInterval(tick, 1000);
  await Promise.all([loadSettings(), loadPublicGifts()]);
}

init();
