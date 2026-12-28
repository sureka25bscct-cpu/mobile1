const STORAGE_KEY = "publicpulse_complaints_v1";

const DEFAULT_COMPLAINTS = [
  {
    id: "PP-1001",
    title: "Large pothole near Main Bus Stand",
    category: "Road damage and potholes",
    location: "Main Road near Bus Stand",
    city: "Chennai, Tamil Nadu",
    date: "2026-12-20",
    department: "Municipal Corporation — Roads",
    description:
      "There is a deep pothole on Main Road near the Bus Stand that poses a serious hazard to two-wheelers and commuters.",
    status: "Under Review",
    image: "",
    history: [
      { status: "Submitted", note: "Complaint submitted by citizen.", at: "2026-12-20 09:30" },
      { status: "Under Review", note: "Assigned for initial road inspection.", at: "2026-12-21 11:15" },
    ],
  },
];

function loadComplaints() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_COMPLAINTS));
      return [...DEFAULT_COMPLAINTS];
    }
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_COMPLAINTS];
  }
}

function saveComplaints(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function statusClass(status) {
  return `status-pill status-${status.replace(/\s+/g, "-")}`;
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");

  document.querySelectorAll("#navLinks a").forEach((a) => {
    a.classList.toggle("active", a.dataset.view === viewName);
  });

  if (viewName === "home") renderStats();
  if (viewName === "history") renderHistory();
  if (viewName === "admin") renderAdmin();
  if (viewName === "profile") renderProfile();
}

function renderStats() {
  const list = loadComplaints();
  document.getElementById("statTotal").textContent = list.length;
  document.getElementById("statResolved").textContent = list.filter((c) => c.status === "Resolved").length;
  document.getElementById("statPending").textContent = list.filter(
    (c) => c.status !== "Resolved" && c.status !== "Rejected"
  ).length;
}

function generateFormalComplaint(variant = 0) {
  const category = document.getElementById("aiCategory").value;
  const location = document.getElementById("aiLocation").value.trim() || "[Please specify exact location]";
  const input = document.getElementById("aiInput").value.trim();
  const hint = document.getElementById("aiHint");

  if (!input) {
    hint.textContent = "Please describe the problem first.";
    return;
  }

  const openers = [
    "I am writing to formally bring to your kind attention a civic issue concerning",
    "This is to respectfully report a public problem requiring prompt attention regarding",
  ];
  const opener = openers[variant % openers.length];

  const letter = `Subject: Formal Complaint Regarding ${category} at ${location}

Respected Sir/Madam,

${opener} ${category.toLowerCase()} in our locality.

Location:
${location}

Problem Description:
${input}

Impact on the Public:
This issue causes inconvenience and potential safety concerns for residents, pedestrians, and daily commuters in the area.

Request for Action:
I kindly request the concerned department to inspect the location at the earliest and take the necessary action to resolve this matter.

Thank you for your time and service to our community.

Yours sincerely,
[Your Name]
[Your Contact Details]`;

  document.getElementById("aiOutput").value = letter;
  hint.textContent = "Draft generated locally (template mode). Connect a backend AI API in Phase 5 for live AI generation.";
}

let aiVariant = 0;
let uploadedImageData = "";

const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

function closeMobileNav() {
  if (!navToggle || !navLinks) return;
  navLinks.classList.remove("open");
  navToggle.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
}

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll("#navLinks a").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    closeMobileNav();
    switchView(a.dataset.view);
  });
});

document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.go));
});

document.querySelectorAll("[data-category]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("aiCategory").value = btn.dataset.category;
    switchView("generator");
  });
});

document.getElementById("btnGenerate").addEventListener("click", () => {
  aiVariant = 0;
  generateFormalComplaint(aiVariant);
});

document.getElementById("btnRegenerate").addEventListener("click", () => {
  aiVariant += 1;
  generateFormalComplaint(aiVariant);
});

document.getElementById("btnCopy").addEventListener("click", async () => {
  const text = document.getElementById("aiOutput").value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    document.getElementById("aiHint").textContent = "Complaint copied to clipboard.";
  } catch {
    document.getElementById("aiHint").textContent = "Select the text and press Ctrl+C to copy.";
  }
});

document.getElementById("btnUseInForm").addEventListener("click", () => {
  document.getElementById("cCategory").value = document.getElementById("aiCategory").value;
  document.getElementById("cLocation").value = document.getElementById("aiLocation").value;
  document.getElementById("cDescription").value = document.getElementById("aiOutput").value;
  switchView("create");
});

document.getElementById("cImage").addEventListener("change", (e) => {
  const file = e.target.files[0];
  const wrap = document.getElementById("imagePreviewWrap");
  const img = document.getElementById("imagePreview");
  if (!file) {
    uploadedImageData = "";
    wrap.classList.add("hidden");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    uploadedImageData = String(reader.result || "");
    img.src = uploadedImageData;
    wrap.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

document.getElementById("complaintForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const list = loadComplaints();
  const nextNum = 1001 + list.length;
  const id = `PP-${nextNum}`;

  const item = {
    id,
    title: document.getElementById("cTitle").value.trim(),
    category: document.getElementById("cCategory").value,
    location: document.getElementById("cLocation").value.trim(),
    city: document.getElementById("cCity").value.trim(),
    date: document.getElementById("cDate").value,
    department: document.getElementById("cDepartment").value,
    description: document.getElementById("cDescription").value.trim(),
    status: "Submitted",
    image: uploadedImageData,
    history: [{ status: "Submitted", note: "Complaint submitted by citizen.", at: nowStamp() }],
  };

  list.unshift(item);
  saveComplaints(list);

  const box = document.getElementById("submitResult");
  box.classList.remove("hidden");
  box.innerHTML = `<strong>Complaint Submitted!</strong> Your tracking ID is <code>${id}</code>. You can follow updates on the <strong>Track</strong> page.`;

  e.target.reset();
  uploadedImageData = "";
  document.getElementById("imagePreviewWrap").classList.add("hidden");
  renderStats();
});

document.getElementById("btnTrack").addEventListener("click", () => {
  const id = document.getElementById("trackInput").value.trim().toUpperCase();
  const out = document.getElementById("trackResult");
  const item = loadComplaints().find((c) => c.id.toUpperCase() === id);

  if (!item) {
    out.innerHTML = `<p class="muted">No complaint found with ID <code>${id || "(empty)"}</code>.</p>`;
    return;
  }

  const historyHtml = item.history
    .map((h) => `<li><strong>${h.status}</strong> — ${h.note} (${h.at})</li>`)
    .join("");

  out.innerHTML = `
    <div class="complaint-item">
      <div class="complaint-top">
        <strong>${item.id}: ${item.title}</strong>
        <span class="${statusClass(item.status)}">${item.status}</span>
      </div>
      <p class="muted">${item.category} &bull; ${item.location}, ${item.city} &bull; ${item.department}</p>
      <p>${item.description.replace(/\n/g, "<br/>")}</p>
      ${item.image ? `<img src="${item.image}" class="preview-img" alt="Evidence" />` : ""}
      <strong>Status History</strong>
      <ul class="history-list">${historyHtml}</ul>
    </div>`;
});

function renderHistory() {
  const list = loadComplaints();
  const el = document.getElementById("historyList");
  if (!list.length) {
    el.innerHTML = `<p class="muted">No complaints submitted yet.</p>`;
    return;
  }
  el.innerHTML = list
    .map(
      (item) => `
      <div class="complaint-item">
        <div class="complaint-top">
          <strong>${item.id}: ${item.title}</strong>
          <span class="${statusClass(item.status)}">${item.status}</span>
        </div>
        <p class="muted">${item.category} &bull; ${item.location}, ${item.city} &bull; ${item.date}</p>
      </div>`
    )
    .join("");
}

function renderAdmin() {
  const filter = document.getElementById("adminFilter").value;
  const list = loadComplaints().filter((c) => filter === "All" || c.status === filter);
  const el = document.getElementById("adminList");

  if (!list.length) {
    el.innerHTML = `<p class="muted">No complaints match this filter.</p>`;
    return;
  }

  el.innerHTML = list
    .map(
      (item) => `
      <div class="complaint-item">
        <div class="complaint-top">
          <strong>${item.id}: ${item.title}</strong>
          <span class="${statusClass(item.status)}">${item.status}</span>
        </div>
        <p class="muted">${item.category} &bull; ${item.location}, ${item.city} &bull; ${item.department}</p>
        <div class="admin-controls">
          <select id="st-${item.id}">
            ${["Submitted", "Under Review", "In Progress", "Resolved", "Rejected"]
              .map((s) => `<option ${s === item.status ? "selected" : ""}>${s}</option>`)
              .join("")}
          </select>
          <input type="text" id="note-${item.id}" placeholder="Add admin remark..." />
          <button class="btn btn-primary" onclick="updateStatus('${item.id}')">Update</button>
        </div>
      </div>`
    )
    .join("");
}

window.updateStatus = function (id) {
  const list = loadComplaints();
  const item = list.find((c) => c.id === id);
  if (!item) return;

  const newStatus = document.getElementById(`st-${id}`).value;
  const note = document.getElementById(`note-${id}`).value.trim() || `Status changed to ${newStatus}.`;
  item.status = newStatus;
  item.history.push({ status: newStatus, note, at: nowStamp() });
  saveComplaints(list);
  renderAdmin();
  renderStats();
};

document.getElementById("adminFilter").addEventListener("change", renderAdmin);

document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("contactHint").textContent = "Thank you! Your message has been recorded locally.";
  e.target.reset();
});

// Login & Registration (demo localStorage auth)
const USERS_KEY = "publicpulse_users_v1";
const SESSION_KEY = "publicpulse_session_v1";
let isRegisterMode = false;

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

function renderAuthState() {
  const session = getSession();
  const navLink = document.getElementById("navLoginLink");
  const navLogout = document.getElementById("navLogoutLink");
  const panel = document.getElementById("loggedInPanel");
  const form = document.getElementById("authForm");
  if (session) {
    navLink.textContent = session.name;
    if (navLogout) navLogout.classList.remove("hidden");
    document.getElementById("loggedInName").textContent = session.name;
    document.getElementById("loggedInRole").textContent = session.role;
    panel.classList.remove("hidden");
    form.classList.add("hidden");
    document.getElementById("authTitle").textContent = "Your Account";
    document.getElementById("authSubtitle").textContent = "You are currently signed in.";
  } else {
    navLink.textContent = "Login";
    if (navLogout) navLogout.classList.add("hidden");
    panel.classList.add("hidden");
    form.classList.remove("hidden");
    document.getElementById("authTitle").textContent = isRegisterMode
      ? "Register for PublicPulse"
      : "Login to PublicPulse";
    document.getElementById("authSubtitle").textContent = isRegisterMode
      ? "Create a demo account stored locally in this browser."
      : "Sign in with your demo account stored locally in this browser.";
  }
}

document.getElementById("authToggleBtn").addEventListener("click", () => {
  isRegisterMode = !isRegisterMode;
  document.getElementById("authNameWrap").classList.toggle("hidden", !isRegisterMode);
  document.getElementById("authRoleWrap").classList.toggle("hidden", !isRegisterMode);
  document.getElementById("authSubmitBtn").textContent = isRegisterMode ? "Register" : "Login";
  document.getElementById("authToggleBtn").textContent = isRegisterMode
    ? "Already have an account? Login"
    : "Need an account? Register";
  document.getElementById("authHint").textContent = "";
  const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
});

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function validatePassword(pwd) {
  if (pwd.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Z]/.test(pwd)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(pwd)) return "Password must include at least one lowercase letter.";
  if (!/[0-9]/.test(pwd)) return "Password must include at least one number.";
  return "";
}

async function hashPassword(plain) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(plain);
    const buf = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return plain;
}

let failedLoginAttempts = 0;
let lockoutUntil = 0;

const btnTogglePwd = document.getElementById("btnTogglePwd");
if (btnTogglePwd) {
  btnTogglePwd.addEventListener("click", () => {
    const pwd = document.getElementById("authPassword");
    const show = pwd.type === "password";
    pwd.type = show ? "text" : "password";
    btnTogglePwd.textContent = show ? "Hide" : "Show";
  });
}

document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const hint = document.getElementById("authHint");
  if (Date.now() < lockoutUntil) {
    const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
    hint.textContent = `Too many failed attempts. Please wait ${secs}s before trying again.`;
    return;
  }

  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  if (!validateEmail(email)) {
    hint.textContent = "Please enter a valid email address (e.g., name@example.com).";
    return;
  }
  const pwdError = validatePassword(password);
  if (isRegisterMode && pwdError) {
    hint.textContent = pwdError;
    return;
  }
  const pwdHash = await hashPassword(password);
  const users = getUsers();

  if (isRegisterMode) {
    const name = document.getElementById("authName").value.trim() || email.split("@")[0];
    const role = document.getElementById("authRole").value;
    if (users.some((u) => u.email === email)) {
      hint.textContent = "An account with this email already exists. Please login.";
      return;
    }
    const newUser = { name, email, passwordHash: pwdHash, role };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name, email, role }));
    hint.textContent = "Account created and signed in!";
  } else {
    const found = users.find(
      (u) => u.email === email && (u.passwordHash === pwdHash || u.password === password)
    );
    if (!found) {
      failedLoginAttempts += 1;
      if (failedLoginAttempts >= 5) {
        lockoutUntil = Date.now() + 30000;
        failedLoginAttempts = 0;
        hint.textContent = "Too many failed attempts. Login paused for 30 seconds.";
      } else {
        hint.textContent = `Invalid email or password (${failedLoginAttempts}/5 attempts).`;
      }
      return;
    }
    failedLoginAttempts = 0;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name: found.name, email: found.email, role: found.role }));
    hint.textContent = "Signed in successfully!";
  }
  e.target.reset();
  const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
});

document.getElementById("btnLogout").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  document.getElementById("authHint").textContent = "You have been logged out.";
  const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
});

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const phone = document.getElementById("regPhone").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const city = document.getElementById("regCity").value.trim();
  const role = document.getElementById("regRole").value;
  const password = document.getElementById("regPassword").value;
  const confirm = document.getElementById("regConfirm").value;
  const hint = document.getElementById("regHint");

  if (!validateEmail(email)) {
    hint.textContent = "Please enter a valid email address (e.g., name@example.com).";
    return;
  }
  const pwdError = validatePassword(password);
  if (pwdError) {
    hint.textContent = pwdError;
    return;
  }
  if (password !== confirm) {
    hint.textContent = "Passwords do not match. Please re-enter them.";
    return;
  }

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    hint.textContent = "An account with this email already exists. Please login.";
    return;
  }

  const passwordHash = await hashPassword(password);
  const newUser = { name, phone, email, city, role, passwordHash };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, JSON.stringify({ name, email, role, city }));
  hint.textContent = "Registration successful! You are now signed in.";
  e.target.reset();
  const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
});

const forgotPanel = document.getElementById("forgotPanel");
document.getElementById("btnShowForgot").addEventListener("click", () => {
  forgotPanel.classList.remove("hidden");
  document.getElementById("fpHint").textContent = "";
});

document.getElementById("btnCancelForgot").addEventListener("click", () => {
  forgotPanel.classList.add("hidden");
});

document.getElementById("forgotForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("fpEmail").value.trim().toLowerCase();
  const newPwd = document.getElementById("fpNewPwd").value;
  const hint = document.getElementById("fpHint");

  if (!validateEmail(email)) {
    hint.textContent = "Please enter a valid email address.";
    return;
  }
  const pwdError = validatePassword(newPwd);
  if (pwdError) {
    hint.textContent = pwdError;
    return;
  }

  const users = getUsers();
  const user = users.find((u) => u.email === email);
  if (!user) {
    hint.textContent = "No account found for that email address.";
    return;
  }

  user.passwordHash = await hashPassword(newPwd);
  delete user.password;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  hint.textContent = "Password updated! You can now sign in with your new password.";
  e.target.reset();
});

function renderProfile() {
  const session = getSession();
  const outEl = document.getElementById("profileSignedOut");
  const inEl = document.getElementById("profileSignedIn");
  if (!session) {
    outEl.classList.remove("hidden");
    inEl.classList.add("hidden");
    return;
  }
  outEl.classList.add("hidden");
  inEl.classList.remove("hidden");

  const user = getUsers().find((u) => u.email === session.email) || session;
  const initials = (user.name || "U")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  document.getElementById("profileAvatar").textContent = initials;
  document.getElementById("profileDisplayName").textContent = user.name || "User";
  document.getElementById("profileEmail").textContent = user.email || "";
  document.getElementById("profileRoleBadge").textContent = user.role || "Citizen";
  document.getElementById("profName").value = user.name || "";
  document.getElementById("profPhone").value = user.phone || "";
  document.getElementById("profCity").value = user.city || "";
}

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const session = getSession();
  if (!session) return;

  const name = document.getElementById("profName").value.trim();
  const phone = document.getElementById("profPhone").value.trim();
  const city = document.getElementById("profCity").value.trim();
  const users = getUsers();
  const user = users.find((u) => u.email === session.email);
  if (user) {
    user.name = name;
    user.phone = phone;
    user.city = city;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, name, phone, city }));
  document.getElementById("profileHint").textContent = "Profile updated successfully!";
  const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
  renderProfile();
});

document.getElementById("btnProfileLogout").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
  renderProfile();
});

const navLogoutLink = document.getElementById("navLogoutLink");
if (navLogoutLink) {
  navLogoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem(SESSION_KEY);
    closeMobileNav();
    renderAuthState();
    renderProfile();
    switchView("home");
  });
}

renderAuthState();
renderProfile();
renderStats();
