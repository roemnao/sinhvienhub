function countStatus(events = []){
    let output = {
        all: events.length,
        upcoming: 0,
        ongoing: 0,
        ended: 0
    }
    for(let event of events){
        if(event.status in output){
            output[event.status] += 1;
        }
    }
    return output;
}

function filterEvents(events = [], classify = "",organizers = "",timeRange = {start: 0, end: 0}){
    return events.filter(event => {
        const eventStart = new Date(event.start).getTime();
        return (event.classify == classify || classify == "all")
            && (event.organizers == organizers || organizers == "all")
            && ((timeRange.start <= eventStart && eventStart <= timeRange.end) || timeRange.start == 0);
    });
}
function filterStatus(events = [],status = ""){
    return events.filter(event => {
        const eventStart = new Date(event.start).getTime();
        return (event.status == status || status == "all");
    });
}
function applyStatus(events) {
    const status = document.getElementById("ongoingTab").checked ? "ongoing" : document.getElementById("upcomingTab").checked ? "upcoming" : "all";
    return filterStatus(events, status);
}
function applyFilter(events) {
    const classify = document.getElementById("classifySelect");
    const organizers = document.getElementById("organizersSelect");
    const timeRange = document.getElementById("timeSelect");
    return filterEvents(events, classify.value || "all", organizers.value || "all", convertTimeRange(timeRange.value));
}
function convertTimeRange(time = ""){
    let start = 0;
    let end = 0;
    if(time == "thisYear"){
        start = new Date(new Date().getFullYear(), 0, 1).setHours(0,0,0,0);
        end = new Date(new Date().getFullYear() + 1, 0, 1).setHours(0,0,0,0);
    }
    else if(time == "thisMonth"){
        start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
        end = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).getTime();
    }
    else if(time == "thisWeek"){
        start = new Date().setHours(0,0,0,0) - (new Date().getDay() + 6)%7*86400000;
        end = start + 7*86400000;
    }
    else if(time == "today"){
        start = new Date().setHours(0,0,0,0);
        end = start + 86400000;
    }
    else return {start: 0, end: 0};

    return {start: start, end: end};
}
function createFilterOption(filerBy = "", events = [], outID = "") {
    if (document.getElementById(outID).options.length > 1) return;
    events = [...new Set(events.map(event => event[filerBy]))];
    for(let i = 0; i < events.length; i++){
        let card = document.createElement("option");
        card.value = events[i];
        card.textContent = events[i];
        document.getElementById(outID).appendChild(card);
    }
}
async function loadweb(){
    loadEvents().then(function(events){
        createFilterOption("organizers",events,"organizersSelect");
        createFilterOption("classify",events,"classifySelect")
        events = applyFilter(events);

        const count = countStatus(events);
        document.getElementById("headerCount").textContent = count.upcoming + count.ongoing;
        document.getElementById("allCount").textContent = count.all;
        document.getElementById("upcomingCount").textContent = count.upcoming;
        document.getElementById("ongoingCount").textContent = count.ongoing;

        events = applyStatus(events);

        createEventCard("eventCard--featured", events, 1, "events-featured");
        createEventCard("eventCard", events, 100, "events");
        syncBellButtons();
        syncSaveButtons();
    });
}


loadweb();
document.getElementById("filters").addEventListener("change", function () {
    loadweb();   
});
document.getElementById("tabs").addEventListener("change", function () {
    loadweb();   
});

const VAPID_PUBLIC_KEY = "BLTENYYW_NwZuvtWhVqMZzH5GrnVYhFsEgKK6-y248YceXWUkqEa2u63xpVki01Ef_Yilw8snUMedCDgKmk_glk";

const popover = document.getElementById("eventRemindPopover");
const pickView = document.getElementById("remindPickView");
const doneView = document.getElementById("remindDoneView");
const previewText = document.getElementById("remindPreviewText");
const doneTimeEl = document.getElementById("remindDoneTime");
const optBtns = popover.querySelectorAll(".remindOpt");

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

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = atob(base64);
    return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}

function formatVNTime(date) {
    return date.toLocaleString("vi-VN", {
        hour: "2-digit", minute: "2-digit",
        day: "2-digit", month: "2-digit", year: "numeric"
    });
}

async function loadUserReminders() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;

    const { data, error } = await db
        .from("reminders")
        .select("*")
        .eq("user_id", session.user.id)
        .eq("sent", false);

    if (error || !data) return;
    remindedMap.clear();
    data.forEach(row => remindedMap.set(String(row.event_id), row));
    syncBellButtons();
}

function syncBellButtons() {
    document.querySelectorAll("[data-remind-btn]").forEach(btn => {
        const id = String(btn.dataset.eventId);
        btn.classList.toggle("is-reminded", remindedMap.has(id));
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

document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remind-btn]");
    if (btn) {
        e.preventDefault();
        e.stopPropagation();

        const id = String(btn.dataset.eventId);
        activeEvent = {
            id,
            title: btn.dataset.eventTitle || "Sự kiện",
            start: btn.dataset.eventStart,
            btn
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
        positionPopover(btn);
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

document.getElementById("remindCancelBtn").addEventListener("click", () => {
    popover.hidden = true;
});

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

    const remindAtISO = new Date(remindAtMs).toISOString();

    await db.from("reminders").delete()
        .eq("user_id", session.user.id)
        .eq("event_id", activeEvent.id);

    const { data, error } = await db.from("reminders").insert({
        user_id: session.user.id,
        event_id: activeEvent.id,
        event_title: activeEvent.title,
        remind_at: remindAtISO,
        subscription: sub.toJSON()
    }).select().single();

    if (error) {
        console.error("Lỗi lưu lịch nhắc:", error);
        return alert("Không thể lưu lịch nhắc, thử lại nhé!");
    }

    remindedMap.set(activeEvent.id, data);
    syncBellButtons();
    popover.hidden = true;
});

document.getElementById("remindOffBtn").addEventListener("click", async () => {
    if (!activeEvent) return;
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;

    const { error } = await db.from("reminders").delete()
        .eq("user_id", session.user.id)
        .eq("event_id", activeEvent.id);

    if (error) {
        console.error("Lỗi xóa lịch nhắc:", error);
        return alert("Không thể tắt nhắc!");
    }

    remindedMap.delete(activeEvent.id);
    syncBellButtons();
    popover.hidden = true;
});

loadUserReminders();

let savedSet = new Set();

async function loadUserSaved() {
    const ids = await loadSavedEventIds();
    savedSet = new Set(ids);
    syncSaveButtons();
}

function syncSaveButtons() {
    document.querySelectorAll("[data-save-btn]").forEach(btn => {
        const id = String(btn.dataset.eventId);
        const isSaved = savedSet.has(id);
        btn.classList.toggle("is-saved", isSaved);
        btn.title = isSaved ? "Bỏ lưu sự kiện" : "Lưu sự kiện";
        const label = btn.querySelector("span");
        if (label) label.textContent = isSaved ? "Đã lưu" : "Lưu sự kiện";
    });
}

document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-save-btn]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();

    const id = String(btn.dataset.eventId);
    if (!id) return;

    if (savedSet.has(id)) {
        const ok = await unsaveEventForUser(id);
        if (ok) savedSet.delete(id);
    } else {
        const ok = await saveEventForUser(id);
        if (ok) savedSet.add(id);
    }
    syncSaveButtons();
});

loadUserSaved();