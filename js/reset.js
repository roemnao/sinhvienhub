const resetAlert = document.getElementById("resetAlert");
loadEvents().then(function(events){
    createEventCard("eventCard--mini", events, 2, "events");
});

db.auth.getSession().then(async function(result) {
    if (!result.data.session) location.href = "index.html";
});
document.getElementById("resetForm").onsubmit = async function(e) {
    e.preventDefault();
    const newPassword = document.getElementById("newPassword").value;

    resetAlert.style.display = "block";
    resetAlert.style.color = "";
    if (newPassword.length < 6) {
        resetAlert.textContent = "*Mật khẩu phải có ít nhất 6 ký tự*";
        return;
    }
    if (newPassword != document.getElementById("confirmPassword").value) {
        resetAlert.textContent = "*Mật khẩu nhập lại không khớp*";
        return;
    }
    
    

    const result = await db.auth.updateUser({ password: newPassword });
    if (result.error) {
        if(result.error.message.includes("Auth")) resetAlert.textContent = "*Không tìm thấy người dùng*";
        else resetAlert.textContent = "*" + result.error.message + "*";
        return;
    }
    resetAlert.style.color = "#8bffb0";
    resetAlert.textContent = "Đổi mật khẩu thành công! Đang chuyển trang...";
    setTimeout(function() {
        location.href = "event.html";
    }, 1500);
};
