// Popover đặt nhắc sự kiện, dùng chung cho trang Sự kiện và Đã lưu
const popover = document.getElementById("eventRemindPopover");
const pickView = document.getElementById("remindPickView");
const doneView = document.getElementById("remindDoneView");
const previewText = document.getElementById("remindPreviewText");
const doneTimeEl = document.getElementById("remindDoneTime");
const optBtns = popover.querySelectorAll(".remindOpt");

const remindedMap = new Map();
let activeEvent = null;
let selectedMinutes = 60;
let defaultRemindMinutes = 60;
let quietHoursEnabled = true;

loadUserData().then(user => {
    if (!user) return;
    defaultRemindMinutes = user.default_remind_minutes ?? 60;
    quietHoursEnabled = user.quiet_hours ?? true;
});

function selectRemindOption(minutes) {
    selectedMinutes = minutes;
    optBtns.forEach(btn => {
        btn.classList.toggle("remindOpt--active", Number(btn.dataset.offset) === minutes);
    });
    updatePreview();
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

function deleteReminder(userId, eventId) {
    return db.from("reminders").delete()
        .eq("user_id", userId)
        .eq("event_id", eventId);
}

function syncBellButtons() {
    document.querySelectorAll("[data-remind-btn]").forEach(btn => {
        btn.classList.toggle("is-reminded", remindedMap.has(btn.dataset.eventId));
    });
}

function updatePreview() {
    const calc = computeRemindTime(activeEvent.start, selectedMinutes, quietHoursEnabled);
    if (!activeEvent.start || !calc) {
        previewText.textContent = "Sự kiện chưa có giờ bắt đầu hợp lệ.";
    } else if (calc.remindDate.getTime() <= Date.now()) {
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

document.addEventListener("click", e => {
    const btn = e.target.closest("[data-remind-btn]");
    if (!btn) {
        if (!popover.contains(e.target)) popover.hidden = true;
        return;
    }

    activeEvent = {
        id: btn.dataset.eventId,
        title: btn.dataset.eventTitle || "Sự kiện",
        start: btn.dataset.eventStart
    };

    const existing = remindedMap.get(activeEvent.id);
    pickView.hidden = Boolean(existing);
    doneView.hidden = !existing;
    if (existing) doneTimeEl.textContent = `Sẽ thông báo lúc ${formatVNTime(new Date(existing.remind_at))}`;
    selectRemindOption(defaultRemindMinutes);
    positionPopover(btn);
});

optBtns.forEach(btn => {
    btn.addEventListener("click", () => selectRemindOption(Number(btn.dataset.offset)));
});

document.getElementById("remindCancelBtn").addEventListener("click", () => {
    popover.hidden = true;
});

document.getElementById("remindChangeBtn").addEventListener("click", () => {
    doneView.hidden = true;
    pickView.hidden = false;
});

document.getElementById("remindConfirmBtn").addEventListener("click", async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return alert("Bạn cần đăng nhập để đặt nhắc sự kiện!");

    const calc = computeRemindTime(activeEvent.start, selectedMinutes, quietHoursEnabled);
    if (!calc) return alert("Sự kiện này chưa có thời gian bắt đầu!");
    if (calc.remindDate.getTime() <= Date.now()) {
        return alert("Thời điểm nhắc đã qua rồi, hãy chọn mốc gần hơn!");
    }

    const sub = await subscribePush();
    if (!sub) return alert("Bạn cần cho phép thông báo trên trình duyệt!");

    await deleteReminder(session.user.id, activeEvent.id);
    const { data, error } = await db.from("reminders").insert({
        user_id: session.user.id,
        event_id: activeEvent.id,
        event_title: activeEvent.title,
        remind_at: calc.remindDate.toISOString(),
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
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;

    const { error } = await deleteReminder(session.user.id, activeEvent.id);
    if (error) {
        console.error("Lỗi xóa lịch nhắc:", error);
        return alert("Không thể tắt nhắc!");
    }

    remindedMap.delete(activeEvent.id);
    syncBellButtons();
    popover.hidden = true;
});

loadUserReminders();
