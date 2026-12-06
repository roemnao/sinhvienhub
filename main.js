customElements.define("event-card", class extends HTMLElement {
    connectedCallback() {  
        let card = {
            role: "default",
            status: "không xác định", 
            classify: "Không có loại",
            title: "Không có tiêu đề",
            disc: "Không có mô tả",
            date: "Không có ngày",
            venue: "Không có địa điểm",
            organizers: "Không có nhà tổ chức",
        };
        let status = {
            modifier: "default",
            text: "Không xác định"
        };

        for (const key in card) {
            card[key] = this.getAttribute(key) ?? card[key];
        }
        if(card.status == "upcoming"){
            status.modifier = "upcoming";
            status.text = "Sắp diễn ra";
        }
        else if(card.status == "ongoing"){
            status.modifier = "ongoing";
            status.text = "Đang diễn ra";
        }
        else if(card.status == "ended"){
            status.modifier = "ended";
            status.text = "Đã kết thúc";
        }
        this.innerHTML = `
            <div class="eventCard__header">
                <div class="eventCard__status">
                    <span class="eventCard__statusDot--${status.modifier}"></span>
                    <span>${status.text}</span>
                </div>
                <p class="eventCard__classify">${card.classify}</p>
            </div>
            <h3 class="eventCard__title">${card.title}</h3>
            <p class="eventCard__desc">${card.disc}</p>
            <hr class="eventCard__hr">
            <div class="eventCard__oranizationInfo">
                <div class="eventCard__date">
                    <span class="eventCard__icon"><img src="assets/icons/calender.svg" alt=""></span>
                    <p class="eventCard__dateText">${card.date}</p>
                </div>
                <div class="eventCard__venue">
                    <span class="eventCard__icon"><img src="assets/icons/pin.svg" alt=""></span>
                    <p class="eventCard__venueText">${card.venue}</p>
                </div>
            </div>
            <div class="eventCard__footer">
                <p class="eventCard__organizers">${card.organizers}</p>
                <a href="#" class="eventCard__detail">Chi tiết <img src="assets/icons/right-arrow.svg" alt=""></a>
            </div>
        `;
        
        if(card.role == "sighin-overview") {
            for(let i in ["eventCard__disc","eventCard__hr","eventCard__footer"]){
                this.querySelector(`.${undisplay[i]}`).style.display = "none";
            }
            let tmp = this.querySelector(".eventCard__organizationInfo")
            tmp.style.display = "flex";
            tmp.style.gap = "16px";
        }
        
    }
});