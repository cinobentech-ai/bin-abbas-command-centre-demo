(() => {
  "use strict";

  const states = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
    "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
    "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
    "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
    "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
    "Federal Capital Territory"
  ];
  const interests = [
    ["Youth networking", "Meet peers, exchange ideas and build connections.", "◎"],
    ["Community engagement", "Take part in conversations shaping local priorities.", "✳"],
    ["Volunteer registration", "Offer your time to a community-led initiative.", "♡"],
    ["Skills development", "Explore practical skills sessions and workshops.", "↗"],
    ["Education & workshops", "Find learning opportunities and share knowledge.", "▤"],
    ["Leadership discussions", "Join thoughtful conversations about leadership.", "◉"],
    ["Women & youth participation", "Make more room for young people and women.", "✦"],
    ["Humanitarian service", "Support community care and humanitarian work.", "＋"],
    ["Youth-led initiatives", "Bring an idea to life with people around you.", "⌂"]
  ];
  const seedNews = [
    {
      id: "court-candidacy", title: "Court Upholds Aliyu Bin Abbas’ ADP Presidential Candidacy",
      summary: "Nigeria Info reports that the Federal High Court in Abuja dismissed a legal challenge to Ambassador Aliyu Bin Abbas’s emergence as the Action Democratic Party’s presidential candidate for the 2027 general election. The report states that the court declined requests to remove his name from INEC’s published candidate list or order a fresh party primary.",
      category: "News", publisher: "Nigeria Info FM", reporter: "Onuora Aninwobodo",
      location: "Abuja, Nigeria", publication_date: "2026-12-16",
      source_url: "https://www.nigeriainfo.fm/news/homepageabuja/courts-uphold-aliyu-abbas-adp-candidacy-dismiss-suit-against-tunji-ojo/",
      image_url: "", is_press_release: false, published: true
    },
    {
      id: "adp-manifesto", title: "ADP Presents The New Nigeria Manifesto",
      summary: "The ADP, through its presidential candidate, Ambassador Aliyu Bin Abbas, presented The New Nigeria Proposal: An Aliyu Bin Abbas and ADP Manifesto. Its four foundations are Ownership, Monetary Policy, Fiscal Policy and Effective Regulation. The proposal also addresses security, economic reform, food, power, education, transport, productivity, national unity and equal citizenship.",
      category: "Policy", publisher: "Action Democratic Party", reporter: "",
      location: "Abuja, Nigeria", publication_date: "",
      source_url: "", image_url: "", is_press_release: true, published: true
    },
    {
      id: "chinazam-ike", title: "ADP Announces Hon. Chinazam Ike as Vice-Presidential Running Mate",
      summary: "Blueprint reports the announcement of Hon. Chinazam Ike as the running mate to Ambassador Aliyu Bin Abbas for the 2027 presidential election.",
      category: "News", publisher: "Blueprint", reporter: "",
      location: "", publication_date: "",
      source_url: "https://blueprint.ng/2027-presidencial-election-adp-candidate-abbas-picks-running-mate/",
      image_url: "", is_press_release: false, published: true
    }
  ];
  const demoEvents = [
    {
      id: "demo-circle", title: "Youth Community Welcome Circle",
      description: "An illustrative online get-together to meet new people, share ideas and learn how to take part.",
      category: "Youth meet-up", event_date: "2027-01-30", event_time: "Time to be confirmed",
      venue: "Online · link to be supplied", online_url: "", state: "Online", lga: "",
      organiser: "Demonstration listing", status: "upcoming", is_demo: true
    },
    {
      id: "demo-workshop", title: "Skills & Ideas Workshop",
      description: "A sample listing showing how learning opportunities will appear when real event details are provided.",
      category: "Skills workshop", event_date: "2027-02-13", event_time: "Time to be confirmed",
      venue: "Venue to be confirmed", online_url: "", state: "To be confirmed", lga: "",
      organiser: "Demonstration listing", status: "upcoming", is_demo: true
    }
  ];
  const demoActivities = [
    { id: "demo-service", title: "Community service day", description: "An example of a volunteer-led community service activity. No event has been scheduled.", category: "Community service", activity_date: "", location: "", image_url: "", is_demo: true },
    { id: "demo-skills", title: "Skills-sharing session", description: "An example of a peer learning activity. No event has been scheduled.", category: "Skills development", activity_date: "", location: "", image_url: "", is_demo: true },
    { id: "demo-network", title: "Youth networking", description: "An example of a community networking activity. No event has been scheduled.", category: "Networking", activity_date: "", location: "", image_url: "", is_demo: true }
  ];
  const featureCopy = [
    ["Youth networking", "Meet young people nearby, share ideas and build lasting connections.", "◎"],
    ["Skills development", "Learn something useful through practical workshops and peer exchange.", "↗"],
    ["Community service", "Turn care into action through volunteer and humanitarian initiatives.", "♡"],
    ["Education & workshops", "Discover learning opportunities and opportunities to teach.", "▤"],
    ["Leadership conversations", "Take part in thoughtful discussions about leadership and service.", "◉"],
    ["Youth-led ideas", "Start small, find collaborators and make a positive local contribution.", "✦"]
  ];
  const imageTone = ["", "visual-blue", "visual-gold", "visual-orange"];
  const imageSymbol = ["✦", "◉", "↗", "▤"];
  const cfg = window.HUB_CONFIG || {};
  const configured = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const el = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const validUrl = (value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  };
  const formatDate = (value, options = { day: "numeric", month: "short", year: "numeric" }) => {
    if (!value) return "Date not shown by source";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.valueOf()) ? "Date not shown by source" : new Intl.DateTimeFormat("en-GB", options).format(date);
  };
  const slugSafe = (value) => String(value || "").replace(/[^a-zA-Z0-9_-]/g, "");

  let supabase = null;
  let liveData = false;
  let news = [...seedNews];
  let events = [...demoEvents];
  let activities = [...demoActivities];
  let groups = [];
  let stats = { registered_members: null, active_volunteers: null, completed_activities: null, state_groups: null, lga_groups: null };
  let eventMode = "upcoming";
  let newsCategory = "all";
  let adminTab = "events";
  let toastTimer;

  function showToast(message) {
    const toast = el("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function showView(name) {
    const viewId = slugSafe(name);
    const view = el(`view-${viewId}`);
    if (!view) return;
    document.querySelectorAll(".view").forEach((section) => section.classList.toggle("active", section === view));
    document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.view === viewId));
    document.title = `${view.dataset.title} · Bin Abbas Youth & Supporters Hub`;
    el("mainNav").classList.remove("open");
    el("menuButton").setAttribute("aria-expanded", "false");
    if (location.hash !== `#${viewId}`) history.replaceState(null, "", `#${viewId}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (viewId === "admin") renderAdmin();
  }

  function makeNewsCard(item, index, list = false) {
    const source = item.is_press_release ? "ADP press release" : item.publisher || "Source not supplied";
    const date = item.publication_date ? formatDate(item.publication_date) : "Date not shown by source";
    const url = validUrl(item.source_url);
    const image = validUrl(item.image_url);
    const visualClass = image ? "" : imageTone[index % imageTone.length];
    const visualContent = image
      ? `<img src="${esc(image)}" alt="" loading="lazy">`
      : `<span class="visual-mark" aria-hidden="true">${imageSymbol[index % imageSymbol.length]}</span>`;
    const category = item.category || "News";
    const storyLink = url
      ? `<a class="read-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Read full story ↗</a>`
      : `<span class="read-link">${item.is_press_release ? "Source: ADP announcement" : "No external story link supplied"}</span>`;
    return `<article class="${list ? "news-row" : "news-card"}" data-category="${esc(category)}">
      <div class="news-visual ${visualClass}">${visualContent}</div>
      <div class="news-content">
        <div class="news-meta"><span class="tag">${esc(category)}</span><span>${esc(source)}</span><span>·</span><time>${esc(date)}</time></div>
        <h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p>${storyLink}
        ${item.is_press_release ? `<p class="press-attribution">ADP announcement · not independently verified reporting</p>` : ""}
        ${item.reporter ? `<p class="press-attribution">Reporter: ${esc(item.reporter)}${item.location ? ` · ${esc(item.location)}` : ""}</p>` : ""}
      </div>
    </article>`;
  }

  function renderNews() {
    const search = (el("newsSearch")?.value || "").trim().toLowerCase();
    const filtered = news.filter((item) => {
      const categoryMatch = newsCategory === "all" || item.category === newsCategory;
      const text = `${item.title} ${item.summary} ${item.publisher || ""}`.toLowerCase();
      return item.published !== false && categoryMatch && text.includes(search);
    });
    el("homeNews").innerHTML = news.filter((item) => item.published !== false).slice(0, 3).map((item, i) => makeNewsCard(item, i)).join("");
    el("newsList").innerHTML = filtered.map((item, i) => makeNewsCard(item, i, true)).join("");
    el("newsEmpty").hidden = filtered.length !== 0;
    const headlines = news.filter((item) => item.published !== false).slice(0, 5).map((item) => item.title);
    const content = headlines.length ? headlines : ["Community updates will appear here"];
    el("tickerTrack").innerHTML = `<div class="ticker-items">${content.map((title) => `<span>${esc(title)}</span>`).join("")}</div><div class="ticker-items" aria-hidden="true">${content.map((title) => `<span>${esc(title)}</span>`).join("")}</div>`;
  }

  function renderEvents() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const visible = events.filter((event) => {
      if (event.published === false) return false;
      if (event.status === "cancelled") return eventMode === "all";
      if (eventMode === "all") return true;
      const upcoming = event.status !== "completed" && (!event.event_date || new Date(`${event.event_date}T00:00:00`) >= today);
      return eventMode === "upcoming" ? upcoming : !upcoming;
    });
    el("eventGrid").innerHTML = visible.map((event) => {
      const date = event.event_date ? new Date(`${event.event_date}T00:00:00`) : null;
      const day = date && !Number.isNaN(date.valueOf()) ? new Intl.DateTimeFormat("en-GB", { day: "2-digit" }).format(date) : "—";
      const month = date && !Number.isNaN(date.valueOf()) ? new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date) : "TBA";
      const location = [event.venue, event.state, event.lga].filter(Boolean).join(" · ");
      const meeting = validUrl(event.online_url);
      const registration = event.status !== "upcoming"
        ? `<span class="tag">${esc(event.status === "completed" ? "Completed" : "Registration unavailable")}</span>`
        : event.is_demo || !liveData
        ? `<button class="button button-outline" data-registration-disabled>Registration setup needed</button>`
        : `<button class="button button-green" data-rsvp="${esc(event.id)}">RSVP <span>→</span></button>`;
      return `<article class="event-card">
        <div class="date-tile"><strong>${esc(day)}</strong><span>${esc(month)}</span></div>
        <div><div class="news-meta"><span class="tag">${esc(event.category || "Meet-up")}</span>${event.is_demo ? `<span class="tag demo-tag">Demonstration</span>` : ""}<span>${esc(event.status || "upcoming")}</span></div>
          <h3>${esc(event.title)}</h3><p>${esc(event.description)}</p>
          <div class="event-details"><span>◷ ${esc(event.event_time || "Time to be confirmed")}</span><span>⌖ ${esc(location || "Location to be confirmed")}</span>${event.organiser ? `<span>◎ ${esc(event.organiser)}</span>` : ""}</div>
          <div class="event-footer"><small>${event.is_demo ? "ILLUSTRATIVE LISTING" : "PUBLISHED EVENT"}</small>${meeting && liveData ? `<a class="read-link" href="${esc(meeting)}" target="_blank" rel="noopener noreferrer">Join online ↗</a>` : registration}</div>
        </div></article>`;
    }).join("");
    el("eventsEmpty").hidden = visible.length > 0;
    const listedMeetups = events.filter((event) => event.published !== false && event.status === "upcoming" && !event.is_demo).length;
    el("statMeetups").textContent = !liveData ? "—" : stats.upcoming_meetups == null ? String(listedMeetups) : Number(stats.upcoming_meetups).toLocaleString();
    renderCalendar(visible);
  }

  function renderCalendar(visible) {
    const entries = [...visible].filter((event) => event.event_date).sort((a, b) => a.event_date.localeCompare(b.event_date));
    el("calendarPanel").innerHTML = `<h3>Event calendar</h3>${entries.length ? entries.map((event) => `<div class="calendar-entry"><strong>${esc(formatDate(event.event_date))}</strong><span>${esc(event.title)} · ${esc(event.event_time || "Time TBA")}</span>${event.is_demo ? `<span class="tag demo-tag">Demo</span>` : ""}</div>`).join("") : `<p class="empty-note">No dated events to display.</p>`}`;
  }

  function renderActivities() {
    const filter = el("activityFilter").value;
    const filtered = activities.filter((activity) => activity.published !== false && (filter === "all" || activity.category === filter));
    el("activityGrid").innerHTML = filtered.map((activity, index) => {
      const image = validUrl(activity.image_url);
      const art = image ? `<img src="${esc(image)}" alt="" loading="lazy">` : `<span class="activity-symbol">${["✦", "↗", "◎"][index % 3]}</span>`;
      const date = activity.activity_date ? formatDate(activity.activity_date) : activity.is_demo ? "Illustrative example" : "Date not supplied";
      return `<article class="activity-card"><div class="activity-visual">${art}</div><div class="activity-content"><div class="news-meta"><span class="tag">${esc(activity.category || "Community")}</span>${activity.is_demo ? `<span class="tag demo-tag">Demonstration</span>` : ""}<span>${esc(date)}</span></div><h3>${esc(activity.title)}</h3><p>${esc(activity.description)}</p>${activity.location ? `<span class="read-link">⌖ ${esc(activity.location)}</span>` : ""}</div></article>`;
    }).join("");
    el("activitiesEmpty").hidden = filtered.length > 0;
  }

  function renderGroups() {
    const search = el("groupSearch").value.trim().toLowerCase();
    const state = el("stateFilter").value;
    const listed = groups.filter((group) => group.published !== false);
    const directoryStates = state ? [state] : states;
    const cards = directoryStates.map((name) => {
      const stateGroups = listed.filter((group) => group.state === name &&
        `${group.name} ${group.state} ${group.lga} ${group.group_type} ${group.coordinator_name || ""}`.toLowerCase().includes(search));
      const stateMatches = name.toLowerCase().includes(search) || stateGroups.length > 0;
      if (!stateMatches) return "";
      const detail = stateGroups.length
        ? stateGroups.map((group) => `<small>${esc(group.name)}${group.lga ? ` · ${esc(group.lga)}` : ""} · ${esc(group.group_type || "Community group")}${group.coordinator_name ? ` · Coordinator: ${esc(group.coordinator_name)}` : ""}</small>`).join("")
        : `<small>No group listings published yet</small>`;
      return `<article class="group-card"><span class="group-icon">⌖</span><span><strong>${esc(name)}</strong>${detail}</span></article>`;
    }).join("");
    el("groupGrid").innerHTML = cards;
    el("groupsEmpty").hidden = Boolean(cards);
  }

  function renderStats() {
    el("statMembers").textContent = stats.registered_members == null ? "—" : Number(stats.registered_members).toLocaleString();
    el("statVolunteers").textContent = stats.active_volunteers == null ? "—" : Number(stats.active_volunteers).toLocaleString();
    el("statActivities").textContent = stats.completed_activities == null ? "—" : Number(stats.completed_activities).toLocaleString();
    el("statStateGroups").textContent = stats.state_groups == null ? "—" : Number(stats.state_groups).toLocaleString();
    el("statLgaGroups").textContent = stats.lga_groups == null ? "—" : Number(stats.lga_groups).toLocaleString();
  }

  function renderHomeFeatures() {
    el("homeFeatures").innerHTML = featureCopy.map(([title, description, symbol]) => `<article class="feature-card"><span class="feature-symbol">${symbol}</span><h3>${title}</h3><p>${description}</p></article>`).join("");
  }

  function populateStates() {
    const options = states.map((state) => `<option value="${esc(state)}">${esc(state)}</option>`).join("");
    el("stateFilter").insertAdjacentHTML("beforeend", options);
    el("volunteerForm").elements.state.insertAdjacentHTML("beforeend", options);
  }

  function renderInterests() {
    el("interestGrid").innerHTML = interests.map(([title, description, symbol]) => `<button class="interest-card" data-interest="${esc(title)}"><span class="feature-symbol">${symbol}</span><strong>${esc(title)}</strong><small>${esc(description)}</small><span class="interest-arrow">Share interest →</span></button>`).join("");
  }

  function setRegistrationAvailability() {
    document.querySelectorAll("[data-modal='volunteerDialog']").forEach((button) => {
      if (!liveData) button.setAttribute("aria-label", "Community registration is unavailable until the platform administrator completes setup");
    });
  }

  async function submitRegistration(table, values, messageId) {
    const message = el(messageId);
    message.textContent = "";
    try {
      if (!liveData || !supabase) {
        message.textContent = "Registration is not active yet. Please check back when the hub administrator enables live registration.";
        return;
      }
      const { error } = await supabase.from(table).insert(values);
      if (error) throw error;
      message.textContent = "Thanks — your information has been received.";
      showToast("Thanks for getting involved. Your registration has been received.");
      setTimeout(() => document.querySelector(".form-dialog[open]")?.close(), 1100);
    } catch (error) {
      console.error("Registration failed:", error);
      message.textContent = "We couldn’t submit your details. Please try again later.";
    }
  }

  function formValues(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  async function loadLiveData() {
    const [newsResult, eventsResult, activitiesResult, groupsResult, statsResult] = await Promise.all([
      supabase.from("news").select("*").eq("published", true).order("created_at", { ascending: false }),
      supabase.from("events").select("*").eq("published", true).order("event_date", { ascending: true }),
      supabase.from("activities").select("*").eq("published", true).order("activity_date", { ascending: false }),
      supabase.from("groups").select("*").eq("published", true).order("state", { ascending: true }),
      supabase.from("hub_stats").select("*").limit(1).maybeSingle()
    ]);
    for (const result of [newsResult, eventsResult, activitiesResult, groupsResult, statsResult]) {
      if (result.error) throw result.error;
    }
    news = newsResult.data || [];
    events = eventsResult.data || [];
    activities = activitiesResult.data || [];
    groups = groupsResult.data || [];
    if (statsResult.data) stats = statsResult.data;
    renderAll();
  }

  function renderAll() {
    renderNews();
    renderEvents();
    renderActivities();
    renderGroups();
    renderStats();
  }

  async function initializeBackend() {
    const badge = el("connectionBadge");
    const setup = el("adminSetup");
    if (!configured) {
      badge.textContent = "Demo mode · no shared database";
      setup.hidden = false;
      el("loginForm").hidden = true;
      setRegistrationAvailability();
      return;
    }
    try {
      const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      supabase = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
      liveData = true;
      badge.textContent = "Connected";
      badge.classList.add("connected");
      setup.hidden = true;
      document.querySelectorAll("[data-modal='volunteerDialog']").forEach((button) => button.removeAttribute("aria-label"));
      await loadLiveData();
      const { data: { session } } = await supabase.auth.getSession();
      setAdminSession(session);
      supabase.auth.onAuthStateChange((_event, sessionState) => setAdminSession(sessionState));
    } catch (error) {
      console.error("Hub backend connection failed:", error);
      liveData = false;
      badge.textContent = "Connection unavailable";
      setup.hidden = false;
      setup.querySelector("strong").textContent = "Could not connect to the hub database";
      setup.querySelector("p").textContent = "Check the Supabase URL, public anon key and database setup. Public listings remain unavailable until the connection is restored.";
    }
  }

  async function setAdminSession(session) {
    el("loginForm").hidden = !liveData;
    el("adminWorkspace").hidden = true;
    if (!session) return;
    try {
      const { data, error } = await supabase.from("hub_admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
      if (error) throw error;
      if (!data) {
        el("loginMessage").textContent = "This account does not have administrator access.";
        await supabase.auth.signOut();
        return;
      }
      el("loginForm").hidden = true;
      el("adminWorkspace").hidden = false;
      el("adminEmail").textContent = session.user.email || "Administrator";
      renderAdminEditor();
    } catch (error) {
      console.error("Could not verify administrator role:", error);
      el("loginMessage").textContent = "Could not verify administrator access. Check the database policies.";
    }
  }

  async function signIn(event) {
    event.preventDefault();
    const message = el("loginMessage");
    message.textContent = "";
    const values = formValues(event.currentTarget);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
      if (error) throw error;
      event.currentTarget.reset();
    } catch (error) {
      console.error("Administrator sign-in failed:", error);
      message.textContent = "Sign-in failed. Check your account and try again.";
    }
  }

  function adminFormFields(tab, item = {}) {
    const input = (name, label, type = "text", required = false) => `<label>${label}<input name="${name}" type="${type}" value="${esc(item[name] ?? "")}" ${type === "number" ? 'min="0" step="1"' : ""} ${required ? "required" : ""}></label>`;
    const text = (name, label, required = false) => `<label>${label}<textarea name="${name}" ${required ? "required" : ""}>${esc(item[name] || "")}</textarea></label>`;
    const select = (name, label, options) => `<label>${label}<select name="${name}">${options.map(([value, title]) => `<option value="${esc(value)}" ${item[name] === value ? "selected" : ""}>${esc(title)}</option>`).join("")}</select></label>`;
    if (tab === "events") return `
      ${input("title", "Event name", "text", true)}${text("description", "Description", true)}
      <div class="form-row">${select("category", "Category", ["Youth meet-up","State meeting","LGA gathering","Community outreach","Networking event","Leadership conversation","Skills workshop","Online meeting","Volunteer activity"].map((x) => [x,x]))}${select("status", "Status", [["upcoming","Upcoming"],["completed","Completed"],["cancelled","Cancelled"]])}</div>
      <div class="form-row">${input("event_date", "Date", "date", true)}${input("event_time", "Time (include timezone)", "text", true)}</div>
      <div class="form-row">${input("venue", "Venue or online details")}${input("online_url", "Online meeting link", "url")}</div>
      <div class="form-row">${select("state", "State / region", [["","Not specified"], ...states.map((x) => [x,x])])}${input("lga", "LGA")}</div>
      ${input("organiser", "Organising group")}<label class="check-label"><input name="published" type="checkbox" ${item.published === false ? "" : "checked"}> Publish this event</label>`;
    if (tab === "news") return `
      ${input("title", "Headline", "text", true)}${text("summary", "Summary", true)}
      <div class="form-row">${select("category", "Category", [["News","News"],["Announcement","Announcement"],["Policy","Policy"]])}${input("publisher", "Publisher / source", "text", true)}</div>
      <div class="form-row">${input("publication_date", "Publication date (optional)", "date")}${input("location", "Location")}</div>
      ${input("reporter", "Reporter (optional)")}
      ${input("source_url", "Source link", "url")}${input("image_url", "Image URL (optional)", "url")}
      <label>Story photograph<input name="image_file" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <label class="check-label"><input name="is_press_release" type="checkbox" ${item.is_press_release ? "checked" : ""}> This is a press release / party announcement</label>
      <label class="check-label"><input name="published" type="checkbox" ${item.published === false ? "" : "checked"}> Publish this story</label>`;
    if (tab === "activities") return `
      ${input("title", "Activity name", "text", true)}${text("description", "Description", true)}
      <div class="form-row">${select("category", "Category", ["Volunteer programme","Skills development","Education","Community service","Networking","Humanitarian"].map((x) => [x,x]))}${input("activity_date", "Date", "date")}</div>
      <div class="form-row">${input("location", "State, LGA or online")}${input("image_url", "Existing image URL", "url")}</div>
      <label>Activity photograph<input name="image_file" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <label class="check-label"><input name="published" type="checkbox" ${item.published === false ? "" : "checked"}> Publish this activity</label>`;
    if (tab === "groups") return `
      ${input("name", "Group name", "text", true)}<div class="form-row">${select("state", "State / FCT", states.map((x) => [x,x]))}${input("lga", "LGA")}</div>
      <div class="form-row">${select("group_type", "Group type", ["Youth group","Volunteer group","Community group","State group","LGA group"].map((x) => [x,x]))}${input("coordinator_name", "Coordinator (verified details only)")}</div>
      ${text("description", "About this group")}${input("public_email", "Public contact email (optional)", "email")}
      <label class="check-label"><input name="published" type="checkbox" ${item.published === false ? "" : "checked"}> Publish this group</label>`;
    return `
      <h3>Community statistics</h3><p>Enter verified counts only. Unset figures remain unavailable on the public homepage.</p>
      <div class="form-row">${input("registered_members", "Registered community members", "number")}${input("active_volunteers", "Active volunteers", "number")}</div>
      <div class="form-row">${input("completed_activities", "Completed activities", "number")}${input("upcoming_meetups", "Upcoming meet-ups", "number")}</div>
      <div class="form-row">${input("state_groups", "State groups", "number")}${input("lga_groups", "LGA groups", "number")}</div>`;
  }

  const tableMap = { events: "events", news: "news", activities: "activities", groups: "groups" };
  function dataForTab(tab) {
    return tab === "events" ? events : tab === "news" ? news : tab === "activities" ? activities : tab === "groups" ? groups : [];
  }

  function renderAdminEditor() {
    if (!liveData || el("adminWorkspace").hidden) return;
    if (adminTab === "registrations") {
      renderRegistrations();
      return;
    }
    const items = dataForTab(adminTab);
    const currentId = el("adminEditor").dataset.editId;
    const current = adminTab === "stats" ? stats : items.find((item) => String(item.id) === currentId) || {};
    const editing = adminTab !== "stats" && Boolean(current.id);
    const list = adminTab === "stats" ? "" : `<div class="editor-list"><h3>Published &amp; draft items</h3>${items.map((item) => `<div class="editor-list-item"><span><strong>${esc(item.title || item.name)}</strong><small>${esc(item.published === false ? "Draft" : item.status || item.category || item.state || "Published")}${item.is_demo ? " · Demonstration" : ""}</small></span><span><button type="button" data-edit-item="${esc(item.id)}">Edit</button> <button type="button" data-delete-item="${esc(item.id)}">Remove</button></span></div>`).join("") || `<p class="empty-note">No listings yet. Use the form to add one.</p>`}</div>`;
    el("adminEditor").innerHTML = `<div class="editor-layout">
      <form class="editor-form" id="contentEditor" data-tab="${esc(adminTab)}"><h3>${adminTab === "stats" ? "Update statistics" : editing ? "Edit listing" : `Add ${adminTab === "news" ? "a story" : adminTab === "events" ? "an event" : adminTab === "activities" ? "an activity" : "a group"}`}</h3>${adminFormFields(adminTab, current)}<div class="button-row"><button class="button button-green" type="submit">${editing ? "Save changes" : adminTab === "stats" ? "Update statistics" : "Add listing"}</button>${editing ? `<button class="button button-outline" type="button" id="cancelEdit">Cancel</button>` : ""}</div><p class="form-message" id="editorMessage" role="status"></p></form>${list}</div>`;
    el("adminEditor").dataset.editId = editing ? current.id : "";
  }

  function cleanValues(tab, form) {
    const values = formValues(form);
    if (tab === "events") {
      return {
        title: values.title.trim(), description: values.description.trim(), category: values.category,
        status: values.status, event_date: values.event_date, event_time: values.event_time.trim(),
        venue: values.venue.trim(), online_url: validUrl(values.online_url) || null, state: values.state || null,
        lga: values.lga.trim() || null, organiser: values.organiser.trim() || null,
        published: Boolean(form.elements.published.checked), is_demo: false
      };
    }
    if (tab === "news") {
      return {
        title: values.title.trim(), summary: values.summary.trim(), category: values.category,
        publisher: values.publisher.trim(), reporter: values.reporter.trim() || null, publication_date: values.publication_date || null,
        location: values.location.trim() || null, source_url: validUrl(values.source_url) || null,
        image_url: validUrl(values.image_url) || null, is_press_release: Boolean(form.elements.is_press_release.checked),
        published: Boolean(form.elements.published.checked)
      };
    }
    if (tab === "activities") {
      return {
        title: values.title.trim(), description: values.description.trim(), category: values.category,
        activity_date: values.activity_date || null, location: values.location.trim() || null,
        image_url: validUrl(values.image_url) || null, published: Boolean(form.elements.published.checked), is_demo: false
      };
    }
    return {
      name: values.name.trim(), state: values.state, lga: values.lga.trim() || null,
      group_type: values.group_type, coordinator_name: values.coordinator_name.trim() || null,
      description: values.description.trim() || null, public_email: values.public_email.trim() || null,
      published: Boolean(form.elements.published.checked)
    };
  }

  async function uploadActivityImage(file) {
    if (!file) return null;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      throw new Error("Choose a JPG, PNG or WebP image smaller than 5 MB.");
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabase.storage.from("hub-images").upload(path, file, { upsert: false, contentType: file.type });
    if (error) throw error;
    return supabase.storage.from("hub-images").getPublicUrl(path).data.publicUrl;
  }

  async function saveContent(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const tab = form.dataset.tab;
    const message = el("editorMessage");
    message.textContent = "";
    try {
      if (tab === "stats") {
        const values = formValues(form);
        const parsed = {};
        for (const key of ["registered_members", "active_volunteers", "completed_activities", "upcoming_meetups", "state_groups", "lga_groups"]) {
          parsed[key] = values[key] === "" ? 0 : Number(values[key]);
          if (!Number.isInteger(parsed[key]) || parsed[key] < 0) throw new Error("Statistics must be whole numbers greater than or equal to zero.");
        }
        const { data: existing, error: readError } = await supabase.from("hub_stats").select("id").limit(1).maybeSingle();
        if (readError) throw readError;
        const response = existing
          ? await supabase.from("hub_stats").update(parsed).eq("id", existing.id)
          : await supabase.from("hub_stats").insert(parsed);
        if (response.error) throw response.error;
        stats = { ...stats, ...parsed };
        renderStats();
        message.textContent = "Statistics updated.";
        return;
      }
      const values = cleanValues(tab, form);
      const image = form.elements.image_file?.files?.[0];
      if (image) values.image_url = await uploadActivityImage(image);
      const table = tableMap[tab];
      const editId = el("adminEditor").dataset.editId;
      const response = editId
        ? await supabase.from(table).update(values).eq("id", editId)
        : await supabase.from(table).insert(values);
      if (response.error) throw response.error;
      await loadLiveData();
      el("adminEditor").dataset.editId = "";
      renderAdminEditor();
      showToast("Your changes have been published.");
    } catch (error) {
      console.error("Admin save failed:", error);
      message.textContent = error.message || "We couldn’t save those changes. Please try again.";
    }
  }

  async function deleteItem(button) {
    const id = button.dataset.deleteItem;
    if (!id || !window.confirm("Remove this listing? This cannot be undone.")) return;
    try {
      const { error } = await supabase.from(tableMap[adminTab]).delete().eq("id", id);
      if (error) throw error;
      await loadLiveData();
      renderAdminEditor();
      showToast("Listing removed.");
    } catch (error) {
      console.error("Admin delete failed:", error);
      showToast("Couldn’t remove the listing. Please try again.");
    }
  }

  async function renderRegistrations() {
    const container = el("adminEditor");
    container.innerHTML = `<p>Loading registrations…</p>`;
    try {
      const [volunteers, rsvps] = await Promise.all([
        supabase.from("volunteer_interests").select("id,name,email,state,interest,created_at").order("created_at", { ascending: false }).limit(200),
        supabase.from("event_rsvps").select("id,name,email,event_id,attended,created_at,events(title)").order("created_at", { ascending: false }).limit(200)
      ]);
      if (volunteers.error) throw volunteers.error;
      if (rsvps.error) throw rsvps.error;
      const table = (rows, headers, cells) => `<div class="admin-table-wrap"><table class="admin-table"><thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map((row) => `<tr>${cells(row).map((cell) => `<td>${esc(cell || "—")}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${headers.length}">No registrations yet.</td></tr>`}</tbody></table></div>`;
      const rsvpRows = (rsvps.data || []).map((row) => `<tr><td>${esc(row.name)}</td><td>${esc(row.email)}</td><td>${esc(row.events?.title)}</td><td>${esc(formatDate(row.created_at?.slice(0,10)))}</td><td><button class="attendance-toggle" data-attendance="${esc(row.id)}" data-attended="${Boolean(row.attended)}">${row.attended ? "Attended ✓" : "Mark attended"}</button></td></tr>`).join("");
      container.innerHTML = `<h3>Volunteer interests</h3>${table(volunteers.data || [], ["Name","Email","State","Interest","Received"], (row) => [row.name,row.email,row.state,row.interest,formatDate(row.created_at?.slice(0,10))])}<h3 style="margin-top:22px">Event registrations &amp; attendance</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Event</th><th>Received</th><th>Attendance</th></tr></thead><tbody>${rsvpRows || `<tr><td colspan="5">No registrations yet.</td></tr>`}</tbody></table></div>`;
    } catch (error) {
      console.error("Could not load registrations:", error);
      container.innerHTML = `<p class="form-message">Couldn’t load registrations. Check your administrator access and try again.</p>`;
    }
  }

  function renderAdmin() {
    if (!liveData) return;
    renderAdminEditor();
  }

  function openDialog(id) {
    const dialog = el(id);
    if (!dialog) return;
    if (id === "volunteerDialog" && !liveData) {
      showToast("Community registration is not active yet. Check back when hub setup is complete.");
      return;
    }
    dialog.showModal();
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const go = event.target.closest("[data-view], [data-go]");
      if (go) {
        showView(go.dataset.view || go.dataset.go);
        return;
      }
      const modal = event.target.closest("[data-modal]");
      if (modal) {
        if (modal.dataset.interest && !liveData) {
          showToast("Interest registration will be available when the hub administrator completes setup.");
          return;
        }
        openDialog(modal.dataset.modal);
        return;
      }
      const close = event.target.closest("[data-close]");
      if (close) close.closest("dialog").close();
      const interest = event.target.closest("[data-interest]");
      if (interest) {
        if (!liveData) showToast("Interest registration will be available when the hub administrator completes setup.");
        else {
          el("volunteerForm").elements.interest.value = interest.dataset.interest;
          openDialog("volunteerDialog");
        }
      }
      const rsvp = event.target.closest("[data-rsvp]");
      if (rsvp) {
        const item = events.find((entry) => String(entry.id) === rsvp.dataset.rsvp);
        el("rsvpEventName").textContent = item?.title || "Event registration";
        el("rsvpForm").elements.eventId.value = rsvp.dataset.rsvp;
        el("rsvpDialog").showModal();
      }
      if (event.target.closest("[data-registration-disabled]")) showToast("RSVP will be available when live event registration is enabled.");
      const edit = event.target.closest("[data-edit-item]");
      if (edit) {
        el("adminEditor").dataset.editId = edit.dataset.editItem;
        renderAdminEditor();
      }
      const remove = event.target.closest("[data-delete-item]");
      if (remove) deleteItem(remove);
      const attendance = event.target.closest("[data-attendance]");
      if (attendance) updateAttendance(attendance);
      const tab = event.target.closest("[data-admin-tab]");
      if (tab) {
        adminTab = tab.dataset.adminTab;
        document.querySelectorAll(".admin-tab").forEach((button) => button.classList.toggle("active", button === tab));
        el("adminEditor").dataset.editId = "";
        renderAdminEditor();
      }

      async function updateAttendance(button) {
        const attended = button.dataset.attended !== "true";
        try {
          const { error } = await supabase.from("event_rsvps").update({ attended }).eq("id", button.dataset.attendance);
          if (error) throw error;
          renderRegistrations();
        } catch (error) {
          console.error("Could not update event attendance:", error);
          showToast("Couldn’t update attendance. Please try again.");
        }
      }
      if (event.target.id === "cancelEdit") {
        el("adminEditor").dataset.editId = "";
        renderAdminEditor();
      }
      const eventFilter = event.target.closest("[data-event-filter]");
      if (eventFilter) {
        eventMode = eventFilter.dataset.eventFilter;
        document.querySelectorAll("[data-event-filter]").forEach((button) => button.classList.toggle("active", button === eventFilter));
        renderEvents();
      }
      const category = event.target.closest("[data-news-category]");
      if (category) {
        newsCategory = category.dataset.newsCategory;
        document.querySelectorAll("[data-news-category]").forEach((button) => button.classList.toggle("active", button === category));
        renderNews();
      }
    });
    el("menuButton").addEventListener("click", () => {
      const open = el("mainNav").classList.toggle("open");
      el("menuButton").setAttribute("aria-expanded", String(open));
    });
    el("tickerPause").addEventListener("click", () => {
      const track = el("tickerTrack");
      const paused = track.style.animationPlayState === "paused";
      track.style.animationPlayState = paused ? "running" : "paused";
      el("tickerPause").textContent = paused ? "Ⅱ" : "▶";
      el("tickerPause").setAttribute("aria-label", paused ? "Pause headlines" : "Play headlines");
    });
    el("calendarToggle").addEventListener("click", () => {
      const panel = el("calendarPanel");
      panel.hidden = !panel.hidden;
      el("calendarToggle").querySelector("span").textContent = panel.hidden ? "Calendar view" : "Hide calendar";
    });
    el("activityFilter").addEventListener("change", renderActivities);
    el("groupSearch").addEventListener("input", renderGroups);
    el("stateFilter").addEventListener("change", renderGroups);
    el("newsSearch").addEventListener("input", renderNews);
    el("rsvpForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const values = formValues(event.currentTarget);
      submitRegistration("event_rsvps", {
        event_id: values.eventId, name: values.name.trim(), email: values.email.trim().toLowerCase(),
        consent_at: new Date().toISOString()
      }, "rsvpMessage");
    });
    el("volunteerForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const values = formValues(event.currentTarget);
      submitRegistration("volunteer_interests", {
        name: values.name.trim(), email: values.email.trim().toLowerCase(), state: values.state,
        interest: values.interest, consent_at: new Date().toISOString()
      }, "volunteerMessage");
    });
    el("loginForm").addEventListener("submit", signIn);
    el("signOutButton").addEventListener("click", async () => {
      const { error } = await supabase.auth.signOut();
      if (error) showToast("Couldn’t sign out. Please try again.");
    });
    el("adminEditor").addEventListener("submit", (event) => {
      if (event.target.id === "contentEditor") saveContent(event);
    });
    el("adminEditor").addEventListener("change", (event) => {
      if (event.target.matches('input[type="number"]')) event.target.min = "0";
    });
    window.addEventListener("hashchange", () => showView(location.hash.slice(1) || "home"));
  }

  function start() {
    populateStates();
    renderHomeFeatures();
    renderInterests();
    renderAll();
    bindEvents();
    showView(location.hash.slice(1) || "home");
    initializeBackend();
  }

  start();
})();
