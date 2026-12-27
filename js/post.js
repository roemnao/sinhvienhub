const postDialog = document.getElementById("postDialog");
const postForm = document.getElementById("postForm");
const postAlert = document.getElementById("postAlert");
const postSubmit = document.getElementById("postSubmit");
const openPost = document.getElementById("openPost");

loadUserData().then(user => {
    openPost.hidden = user?.role !== "admin";
});

openPost.onclick = function () {
    postAlert.textContent = "";
    postDialog.showModal();
};

document.getElementById("postCancel").onclick = function () {
    postDialog.close();
};

postForm.onsubmit = async function (e) {
    e.preventDefault();
    const field = name => postForm.elements[name].value.trim();
    const start = new Date(field("start"));
    const end = new Date(field("end"));

    if (!field("title") || !field("venue") || !field("organizers")) {
        postAlert.textContent = "Vui lòng nhập đầy đủ thông tin";
        return;
    }
    if (end <= start) {
        postAlert.textContent = "Giờ kết thúc phải sau giờ bắt đầu";
        return;
    }

    postAlert.textContent = "";
    postSubmit.disabled = true;

    const ok = await saveEvents({
        title: field("title"),
        classify: field("classify"),
        organizers: field("organizers"),
        venue: field("venue"),
        disc: field("disc"),
        link: field("link") || null,
        date: start.toLocaleString("vi-VN"),
        start: start.toISOString(),
        end: end.toISOString(),
        status: checkEventStatus({ start, end })
    });

    postSubmit.disabled = false;
    if (!ok) {
        postAlert.textContent = "Không đăng được bài, vui lòng thử lại";
        return;
    }
    location.reload();
};
