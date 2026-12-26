const quietSwitch = document.getElementById("quietHoursSwitch");
const pushSwitch = document.getElementById("pushSwitch");
const pushDesc = document.getElementById("pushDesc");
const saveBtn = document.getElementById("saveSettingsBtn");
const resetBtn = document.getElementById("resetSettingsBtn");
const preview = document.getElementById("events");

let previewEvents = [];

function selectedMinutes() {
    const checked = document.querySelector('input[name="remind"]:checked');
    return checked ? Number(checked.value) : 60;
}

function applySettingsToUI(minutes = 60, quietHours = true) {
    const radio = document.querySelector(`input[name="remind"][value="${minutes}"]`);
    if (radio) radio.checked = true;
    quietSwitch.checked = Boolean(quietHours);
    renderPreview();
}

// ---- Xem trước: 2 sự kiện sắp tới kèm giờ nhắc theo lựa chọn hiện tại ----
function renderPreview() {
    if (previewEvents.length === 0) {
        preview.innerHTML = `<p class="preview__desc">Chưa có sự kiện sắp diễn ra.</p>`;
        return;
    }

    createEventCard("eventCard--mini", previewEvents, previewEvents.length, "events");

    preview.querySelectorAll("event-card").forEach((card, i) => {
        const calc = computeRemindTime(previewEvents[i].start, selectedMinutes(), quietSwitch.checked);
        const note = document.createElement("p");
        note.className = "eventCard__note";

        if (calc.remindDate.getTime() <= Date.now()) {
            note.textContent = "Mốc nhắc này đã qua.";
        } else {
            const time = calc.remindDate.toLocaleString("vi-VN", {
                hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit"
            });
            note.textContent = `Nhắc lúc ${time}${calc.deferred ? " (dời do giờ yên lặng)" : ""}`;
        }
        card.append(note);
    });
}

async function loadPreview() {
    const events = await loadEvents();
    previewEvents = events
        .filter(event => new Date(event.start) > Date.now())
        .sort((a, b) => new Date(a.start) - new Date(b.start))
        .slice(0, 2);
    renderPreview();
}

// ---- Lưu / đặt lại ----
async function saveSettings(button, doneText) {
    const label = button.textContent;
    saveBtn.disabled = resetBtn.disabled = true;

    const ok = await saveUserData({
        default_remind_minutes: selectedMinutes(),
        quiet_hours: quietSwitch.checked
    }).catch(error => console.error(error));

    button.textContent = ok ? doneText : "Lỗi, thử lại";
    setTimeout(() => {
        button.textContent = label;
        saveBtn.disabled = resetBtn.disabled = false;
    }, 1500);
}

saveBtn.addEventListener("click", () => saveSettings(saveBtn, "Đã lưu ✓"));

resetBtn.addEventListener("click", () => {
    applySettingsToUI(60, true);
    saveSettings(resetBtn, "Đã đặt lại ✓");
});

document.querySelectorAll('input[name="remind"]').forEach(radio => {
    radio.addEventListener("change", renderPreview);
});
quietSwitch.addEventListener("change", renderPreview);

// ---- Thông báo trên trình duyệt (áp dụng ngay, riêng cho trình duyệt này) ----
const pushSupported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

async function getSubscription() {
    const reg = await navigator.serviceWorker.getRegistration();
    return reg ? reg.pushManager.getSubscription() : null;
}

async function refreshPush() {
    if (!pushSupported) {
        pushDesc.textContent = "Trình duyệt này không hỗ trợ thông báo đẩy";
        return;
    }

    const blocked = Notification.permission === "denied";
    const on = Notification.permission === "granted" && Boolean(await getSubscription());

    pushSwitch.checked = on;
    pushSwitch.disabled = blocked;
    pushDesc.textContent = blocked
        ? "Đang bị chặn, hãy cho phép thông báo trong cài đặt trình duyệt"
        : on ? "Đang bật trên trình duyệt này" : "Đang tắt trên trình duyệt này";
}

// Tắt = hủy đăng ký push, đồng thời xóa các lịch nhắc đang chờ gửi tới trình duyệt này
async function disablePush() {
    const sub = await getSubscription();
    if (!sub) return;

    const { data: { session } } = await db.auth.getSession();
    const { data, error } = await db
        .from("reminders")
        .select("*")
        .eq("user_id", session.user.id)
        .eq("sent", false);
    if (error) throw error;

    const pending = data.filter(row => row.subscription?.endpoint === sub.endpoint);
    if (pending.length && !confirm(`Tắt thông báo sẽ hủy ${pending.length} lịch nhắc đang chờ. Tiếp tục?`)) return;

    for (const row of pending) {
        const result = await db.from("reminders").delete().eq("id", row.id);
        if (result.error) throw result.error;
    }

    await sub.unsubscribe();
}

pushSwitch.addEventListener("change", async () => {
    pushSwitch.disabled = true;
    try {
        await (pushSwitch.checked ? subscribePush() : disablePush());
        await refreshPush();
    } catch (error) {
        console.error(error);
        await refreshPush();
        pushDesc.textContent = "Không đổi được cài đặt thông báo, thử lại sau";
    }
});

loadUserData().then(user => {
    if (!user) return;
    applySettingsToUI(user.default_remind_minutes ?? 60, user.quiet_hours ?? true);
});
loadPreview();
refreshPush();
