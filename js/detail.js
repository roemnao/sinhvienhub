const registerBtn = document.getElementById("registerBtn");
const saveEventBtn = document.getElementById("saveEventBtn");

if (registerBtn) {
    registerBtn.addEventListener("click", function () {
        const isDone = registerBtn.classList.toggle("registerBtn--done");
        registerBtn.innerHTML = isDone
            ? "✓ Đã đăng ký tham gia"
            : 'Đăng ký tham gia <img class="registerBtn__arrow" src="assets/icons/arrow-white.svg" alt="">';
    });
}

if (saveEventBtn) {
    saveEventBtn.addEventListener("click", function () {
        const isSaved = saveEventBtn.classList.toggle("saveEventBtn--saved");
        saveEventBtn.querySelector("span").textContent = isSaved ? "Đã lưu" : "Lưu sự kiện";
    });
}