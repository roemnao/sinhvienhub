loadUserData().then(user => {
    document.getElementById("openPost").hidden = 0;//user?.role !== "admin";
});

document.getElementById("openPost").onclick = function () {
    document.getElementById("postAlert").textContent = "";
    document.getElementById("postDialog").showModal();
};

document.getElementById("postCancel").onclick = function () {
    this.closest("dialog").close();
};

document.getElementById("postForm").onsubmit = async function (e) {
    e.preventDefault();
    const data = Object.fromEntries([...new FormData(this)].map(([key, value]) => [key, value.trim()])); 

    const invalid = this.querySelector("input:invalid, select:invalid");

    if (invalid) {
        const label = invalid.closest("label").querySelector(".infoGrid__label").textContent;
        document.getElementById("postAlert").textContent = invalid.validity.valueMissing ? `Vui lòng nhập ${label.toLowerCase()}` : `${label} không hợp lệ`;
        invalid.focus();
        return;
    }
    if (!data.title || !data.venue || !data.organizers) {
        document.getElementById("postAlert").textContent = "Vui lòng nhập đầy đủ thông tin";
        return;
    }
    if (new Date(data.end) <= new Date(data.start)) {
        document.getElementById("postAlert").textContent = "Giờ kết thúc phải sau giờ bắt đầu";
        return;
    }

    document.getElementById("postAlert").textContent = "";
    e.submitter.disabled = true;

    const isSaved = await saveEvents({
        ...data,
        link: data.link || null,
        date: new Date(data.start).toLocaleString("vi-VN"),
        start: new Date(data.start).toISOString(),
        end: new Date(data.end).toISOString(),
        status: checkEventStatus(data)
    });

    e.submitter.disabled = false;
    if (isSaved) location.reload();
    else document.getElementById("postAlert").textContent = "Không đăng được bài, vui lòng thử lại";
};
