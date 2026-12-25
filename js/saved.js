const VAPID_PUBLIC_KEY = "BLTENYYW_NwZuvtWhVqMZzH5GrnVYhFsEgKK6-y248YceXWUkqEa2u63xpVki01Ef_Yilw8snUMedCDgKmk_glk";

let allEvents = [];
let savedSet = new Set();
let remindedMap = new Map();
let activeEvent = null;
let selectedMinutes = 60;
let defaultRemindMinutes = 60;
let quietHoursEnabled = true;

loadUserData().then(user => {
    if (!user) return;
    defaultRemindMinutes = user.default_remind_minutes ?? 60;
    quietHoursEnabled = user.quiet_hours ?? true;
    selectedMinutes = defaultRemindMinutes;
});

function selectRemindOption(minutes) {
    selectedMinutes = minutes;
    optBtns.forEach(b => {
        b.classList.toggle("remindOpt--active", Number(b.dataset.offset) === minutes);
    });
}

const searchInput = document.getElementById("search");
const savedCountEl = document.getElementById("savedCount");
const eventsContainer = document.getElementById("events");

const popover = document.getElementById("eventRemindPopover");
const pickView = document.getElementById("remindPickView");
const doneView = document.getElementById("remindDoneView");
const previewText = document.getElementById("remindPreviewText");
const doneTimeEl = document.getElementById("remindDoneTime");
const optBtns = popover.querySelectorAll(".remindOpt");

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    return Uint8Array.from([...atob(base64)].map(c => c.charCodeAt(0)));
}

function formatVNTime(date) {
    return date.toLocaleString("vi-VN", {
        hour: "2-digit", minute: "2-digit",
        day: "2-digit", month: "2-digit", year: "numeric"
    });
}

function renderSavedList() {
    const keyword = (searchInput.value || "").trim().toLowerCase();
    const savedEvents = allEvents.filter(ev => {
        if (!savedSet.has(String(ev.id))) return false;
        if (!keyword) return true;
        const text = `${ev.title ?? ""} ${ev.venue ?? ""} ${ev.classify ?? ""} ${ev.organizers ?? ""}`.toLowerCase();
        return text.includes(keyword);
    });

    savedCountEl.textContent = savedEvents.length;

    if (savedEvents.length === 0) {
        eventsContainer.innerHTML = `<p style="color:#8b8e96;font-size:14px;">${keyword ? "Không tìm thấy sự kiện đã lưu phù hợp." : "Bạn chưa lưu sự kiện nào."}</p>`;
        return;
    }

    createEventCard("eventCard--featured eventCard--saved", savedEvents, savedEvents.length, "events");
    syncBellButtons();
}

function syncBellButtons() {
    document.querySelectorAll("[data-remind-btn]").forEach(btn => {
        btn.classList.toggle("is-reminded", remindedMap.has(String(btn.dataset.eventId)));
    });
}

function updatePreview() {
    if (!activeEvent || !activeEvent.start) {
        previewText.textContent = "Sự kiện chưa có giờ bắt đầu hợp lệ.";
        return;
    }
    const calc = computeRemindTime(activeEvent.start, selectedMinutes, quietHoursEnabled);
    if (!calc) return;

    if (calc.remindDate.getTime() <= Date.now()) {
        previewText.textContent = `Mốc ${formatVNTime(calc.remindDate)} đã qua rồi, hãy chọn mốc gần hơn.`;
    } else if (calc.deferred) {
        const rawHour = calc.rawDate.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
        previewText.textContent = `Do giờ yên lặng, thông báo đẩy sẽ đến lúc 07:00 thay vì ${rawHour}.`;
    } else {
        previewText.textContent = `Sẽ gửi thông báo lúc ${formatVNTime(calc.remindDate)}.`;
    }
}

function positionPopover(btn) {
    popover.hidden = false;
    const rect = btn.getBoundingClientRect();
    const popWidth = popover.offsetWidth || 280;
    let left = rect.left + window.scrollX;
    if (left + popWidth > window.innerWidth - 16) {
        left = window.innerWidth - popWidth - 16 + window.scrollX;
    }
    popover.style.top = `${rect.bottom + window.scrollY + 8}px`;
    popover.style.left = `${Math.max(12, left)}px`;
}

document.addEventListener("click", async (e) => {
    const saveBtn = e.target.closest("[data-save-btn]");
    if (saveBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = String(saveBtn.dataset.eventId);
        const ok = await unsaveEventForUser(id);
        if (ok) {
            savedSet.delete(id);
            renderSavedList();
        }
        return;
    }

    const bellBtn = e.target.closest("[data-remind-btn]");
    if (bellBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = String(bellBtn.dataset.eventId);
        activeEvent = {
            id,
            title: bellBtn.dataset.eventTitle || "Sự kiện",
            start: bellBtn.dataset.eventStart,
            btn: bellBtn
        };
        const existing = remindedMap.get(id);
        if (existing) {
            pickView.hidden = true;
            doneView.hidden = false;
            doneTimeEl.textContent = `Sẽ thông báo lúc ${formatVNTime(new Date(existing.remind_at))}`;
        } else {
            doneView.hidden = true;
            pickView.hidden = false;
            selectRemindOption(defaultRemindMinutes);
            updatePreview();
        }
        positionPopover(bellBtn);
        return;
    }

    if (!popover.hidden && !popover.contains(e.target)) {
        popover.hidden = true;
    }
});

optBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        optBtns.forEach(b => b.classList.remove("remindOpt--active"));
        btn.classList.add("remindOpt--active");
        selectedMinutes = Number(btn.dataset.offset);
        updatePreview();
    });
});

document.getElementById("remindCancelBtn").addEventListener("click", () => popover.hidden = true);
document.getElementById("remindChangeBtn").addEventListener("click", () => {
    doneView.hidden = true;
    pickView.hidden = false;
    updatePreview();
});

document.getElementById("remindConfirmBtn").addEventListener("click", async () => {
    if (!activeEvent) return;
    const { data: { session } } = await db.auth.getSession();
    if (!session) return alert("Bạn cần đăng nhập để đặt nhắc sự kiện!");

    const calc = computeRemindTime(activeEvent.start, selectedMinutes, quietHoursEnabled);
    if (!calc) return alert("Sự kiện này chưa có thời gian bắt đầu!");

    const remindAtMs = calc.remindDate.getTime();
    if (remindAtMs <= Date.now()) {
        return alert("Thời điểm nhắc đã qua rồi, hãy chọn mốc gần hơn!");
    }

    const permission = await Notification.requestPermission();
    if (permission !== "granted") return alert("Bạn cần cho phép thông báo trên trình duyệt!");

    const reg = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });

    await db.from("reminders").delete().eq("user_id", session.user.id).eq("event_id", activeEvent.id);
    const { data, error } = await db.from("reminders").insert({
        user_id: session.user.id,
        event_id: activeEvent.id,
        event_title: activeEvent.title,
        remind_at: new Date(remindAtMs).toISOString(),
        subscription: sub.toJSON()
    }).select().single();

    if (error) return alert("Không thể lưu lịch nhắc!");
    remindedMap.set(activeEvent.id, data);
    syncBellButtons();
    popover.hidden = true;
});

document.getElementById("remindOffBtn").addEventListener("click", async () => {
    if (!activeEvent) return;
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;
    const { error } = await db.from("reminders").delete().eq("user_id", session.user.id).eq("event_id", activeEvent.id);
    if (error) return alert("Không thể tắt nhắc!");
    remindedMap.delete(activeEvent.id);
    syncBellButtons();
    popover.hidden = true;
});

searchInput.addEventListener("input", renderSavedList);

async function initSavedPage() {
    const [events, savedIds, sessionRes] = await Promise.all([
        loadEvents(),
        loadSavedEventIds(),
        db.auth.getSession()
    ]);

    allEvents = events;
    savedSet = new Set(savedIds);

    const session = sessionRes.data.session;
    if (session) {
        const { data } = await db.from("reminders").select("*").eq("user_id", session.user.id).eq("sent", false);
        if (data) data.forEach(row => remindedMap.set(String(row.event_id), row));
    }

    renderSavedList();
}

initSavedPage();