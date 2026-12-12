customElements.define("event-card", class extends HTMLElement {
    connectedCallback() {
        let card = {
            status: "",
            classify: "Không có loại",
            title: "Không có tiêu đề",
            disc: "Không có mô tả",
            date: "Không có ngày",
            venue: "Không có địa điểm",
            organizers: "Không có nhà tổ chức",
        };
        let statusText = {
            ongoing: "Đang diễn ra",
            upcoming: "Sắp diễn ra",
            ended: "Đã kết thúc"
        };

        for (let key in card) {
            card[key] = this.getAttribute(key) || card[key];
        }

        let modifier = statusText[card.status] ? card.status : "ended";
        let text = statusText[card.status] || "Không xác định";
        this.innerHTML = `
            <div class="eventCard__header">
                <span class="eventCard__status--${modifier}">
                    <span class="eventCard__dot--${modifier}"></span>
                    ${text}
                </span>
                <p class="eventCard__classify">${card.classify}</p>
            </div>
            <h3 class="eventCard__title">${card.title}</h3>
            <p class="eventCard__desc">${card.disc}</p>
            <hr class="eventCard__line">
            <div class="eventCard__info">
                <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/calender.svg" alt="">${card.date}</p>
                <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/pin.svg" alt="">${card.venue}</p>
            </div>
            <div class="eventCard__footer">
                <p class="eventCard__organizers">${card.organizers}</p>
                <a class="eventCard__detail" href="#">Chi tiết <img class="eventCard__arrow" src="assets/icons/right-arrow.svg" alt=""></a>
            </div>
        `;
    }
});

if (!(location.pathname == "/" || location.pathname.endsWith("/index") || location.pathname.endsWith("/index.html"))) {
    db.auth.getSession().then(function(result) {
        if (!result.data.session) location.href = "/";
    });
}

const logout = document.getElementById("logout");
if (logout) {
    logout.onclick = async function(tag) {
        await db.auth.signOut();
        location.href = "/";
    };
}


