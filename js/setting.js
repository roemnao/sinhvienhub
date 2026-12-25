loadEvents().then(function(events){
    createEventCard("eventCard--mini", events, 2, "events");
});

const quietSwitch = document.getElementById("quietHoursSwitch");
const saveBtn = document.getElementById("saveSettingsBtn");
const resetBtn = document.getElementById("resetSettingsBtn");

function applySettingsToUI(minutes = 60, quietHours = true) {
    const radio = document.querySelector(`input[name="remind"][value="${minutes}"]`);
    if (radio) radio.checked = true;
    if (quietSwitch) quietSwitch.checked = Boolean(quietHours);
}

loadUserData().then(user => {
    if (!user) return;
    applySettingsToUI(user.default_remind_minutes ?? 60, user.quiet_hours ?? true);
});

saveBtn.addEventListener("click", async () => {
    const checkedRadio = document.querySelector('input[name="remind"]:checked');
    const minutes = checkedRadio ? Number(checkedRadio.value) : 60;
    const quietHours = quietSwitch ? quietSwitch.checked : true;

    saveBtn.disabled = true;
    saveBtn.textContent = "Đang lưu...";

    await saveUserData({
        default_remind_minutes: minutes,
        quiet_hours: quietHours
    });

    saveBtn.textContent = "Đã lưu ✓";
    setTimeout(() => {
        saveBtn.textContent = "Lưu thay đổi";
        saveBtn.disabled = false;
    }, 1500);
});

resetBtn.addEventListener("click", async () => {
    applySettingsToUI(60, true);
    await saveUserData({
        default_remind_minutes: 60,
        quiet_hours: true
    });
});