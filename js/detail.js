const registerBtn = document.getElementById("registerBtn");
const saveEventBtn = document.getElementById("saveEventBtn");

if (registerBtn) {
    registerBtn.addEventListener("click", function () {
        const isDone = registerBtn.classList.toggle("registerBtn--done");
        registerBtn.innerHTML = isDone
            ? '<span class="registerBtn__check">✓</span> Đã đăng ký'
            : 'Đăng ký tham gia <img class="registerBtn__arrow" src="assets/icons/arrow-white.svg" alt="">';
    });
}

if (saveEventBtn) {
    saveEventBtn.addEventListener("click", function () {
        const isSaved = saveEventBtn.classList.toggle("saveEventBtn--saved");
        saveEventBtn.querySelector("span").textContent = isSaved ? "Đã lưu" : "Lưu sự kiện";
    });
}

const remindBtn = document.getElementById("remindBtn");
const remindPopover = document.getElementById("remindPopover");
const remindDone = document.getElementById("remindDone");
const remindNote = document.getElementById("remindNote");
const remindDoneTitle = document.getElementById("remindDoneTitle");
const remindDoneSub = document.getElementById("remindDoneSub");
const remindCancel = document.getElementById("remindCancel");
const remindConfirm = document.getElementById("remindConfirm");
const remindChange = document.getElementById("remindChange");
const remindOff = document.getElementById("remindOff");
const remindOpts = document.querySelectorAll(".remindOpt");

const remindConfig = {
    "15m": {
        label: "15 phút",
        note: "Thông báo đẩy sẽ đến lúc 07:15 ngày 05/12/2026.",
        doneSub: "Thông báo đẩy lúc 07:15."
    },
    "1h": {
        label: "1 giờ",
        note: "Do giờ yên lặng, thông báo đẩy sẽ đến lúc 07:00 thay vì 06:30.",
        doneSub: "Thông báo đẩy lúc 07:00 do giờ yên lặng."
    },
    "1d": {
        label: "1 ngày",
        note: "Thông báo đẩy sẽ đến lúc 07:30 ngày 04/12/2026.",
        doneSub: "Thông báo đẩy lúc 07:30 ngày 04/12/2026."
    }
};

let selectedRemind = "1h";

if (remindBtn) {
    remindBtn.addEventListener("click", function () {
        const isHidden = remindPopover.hidden;
        remindPopover.hidden = !isHidden;
        remindBtn.classList.toggle("remindBtn--open", isHidden);
    });

    remindOpts.forEach(function (opt) {
        opt.addEventListener("click", function () {
            remindOpts.forEach((btn) => btn.classList.remove("remindOpt--active"));
            opt.classList.add("remindOpt--active");
            selectedRemind = opt.dataset.value;
            remindNote.textContent = remindConfig[selectedRemind].note;
        });
    });

    remindCancel.addEventListener("click", function () {
        remindPopover.hidden = true;
        remindBtn.classList.remove("remindBtn--open");
    });

    remindConfirm.addEventListener("click", function () {
        const info = remindConfig[selectedRemind];
        remindDoneTitle.textContent = `Đã đặt nhắc · trước ${info.label}`;
        remindDoneSub.textContent = info.doneSub;

        remindPopover.hidden = true;
        remindBtn.classList.remove("remindBtn--open");
        remindBtn.classList.add("remindBtn--active");
        remindBtn.querySelector("span").textContent = "Đang nhắc";
        remindDone.hidden = false;
    });

    remindChange.addEventListener("click", function () {
        remindPopover.hidden = false;
    });

    remindOff.addEventListener("click", function () {
        remindDone.hidden = true;
        remindPopover.hidden = true;
        remindBtn.classList.remove("remindBtn--active");
        remindBtn.querySelector("span").textContent = "Nhắc tôi";
    });
}