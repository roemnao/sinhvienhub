function countStatus(events = []){
    let output = {
        all: events.length,
        upcoming: 0,
        ongoing: 0,
        ended: 0
    }
    for(let event of events){
        if(event.status in output){
            output[event.status] += 1;
        }
    }
    return output;
}

function filterEvents(events = [], classify = "",organizers = "",timeRange = {start: 0, end: 0}){
    return events.filter(event => {
        const eventStart = new Date(event.start).getTime();
        return (event.classify == classify || classify == "all")
            && (event.organizers == organizers || organizers == "all")
            && ((timeRange.start <= eventStart && eventStart <= timeRange.end) || timeRange.start == 0);
    });
}
function filterStatus(events = [],status = ""){
    return events.filter(event => {
        const eventStart = new Date(event.start).getTime();
        return (event.status == status || status == "all");
    });
}
function applyStatus(events) {
    const status = document.getElementById("ongoingTab").checked ? "ongoing" : document.getElementById("upcomingTab").checked ? "upcoming" : "all";
    return filterStatus(events, status);
}
function applyFilter(events) {
    const classify = document.getElementById("classifySelect");
    const organizers = document.getElementById("organizersSelect");
    const timeRange = document.getElementById("timeSelect");
    return filterEvents(events, classify.value || "all", organizers.value || "all", convertTimeRange(timeRange.value));
}
function convertTimeRange(time = ""){
    let start = 0;
    let end = 0;
    if(time == "thisYear"){
        start = new Date(new Date().getFullYear(), 0, 1).setHours(0,0,0,0);
        end = new Date(new Date().getFullYear() + 1, 0, 1).setHours(0,0,0,0);
    }
    else if(time == "thisMonth"){
        start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
        end = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).getTime();
    }
    else if(time == "thisWeek"){
        start = new Date().setHours(0,0,0,0) - (new Date().getDay() + 6)%7*86400000;
        end = start + 7*86400000;
    }
    else if(time == "today"){
        start = new Date().setHours(0,0,0,0);
        end = start + 86400000;
    }
    else return {start: 0, end: 0};

    return {start: start, end: end};
}
function createFilterOption(filerBy = "", events = [], outID = "") {
    if (document.getElementById(outID).options.length > 1) return;
    events = [...new Set(events.map(event => event[filerBy]))];
    for(let i = 0; i < events.length; i++){
        let card = document.createElement("option");
        card.value = events[i];
        card.textContent = events[i];
        document.getElementById(outID).appendChild(card);
    }
}
async function loadweb(){
    loadEvents().then(function(events){
        createFilterOption("organizers",events,"organizersSelect");
        createFilterOption("classify",events,"classifySelect")
        events = applyFilter(events);

        const count = countStatus(events);
        document.getElementById("headerCount").textContent = count.upcoming + count.ongoing;
        document.getElementById("allCount").textContent = count.all;
        document.getElementById("upcomingCount").textContent = count.upcoming;
        document.getElementById("ongoingCount").textContent = count.ongoing;

        events = applyStatus(events);

        createEventCard("eventCard--featured", events, 1, "events-featured");
        createEventCard("eventCard", events, 100, "events");
    });
}


loadweb();
document.getElementById("filters").addEventListener("change", function () {
    loadweb();   
});
document.getElementById("tabs").addEventListener("change", function () {
    loadweb();   
});

