const KEY = "keldi-ketdi";
const today = () => new Date().toLocaleDateString("sv-SE");
const hhmm = (ts) => new Date(ts).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });

let state = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } })() || { day: today(), people: [], log: [] };

// Yangi kun boshlansa holatlar va tarix tozalanadi, xodimlar qoladi
if (state.day !== today()) {
    state = { day: today(), people: state.people.map(p => ({ ...p, status: "none", inAt: null, outAt: null })), log: [] };
}

const $ = (id) => document.getElementById(id);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

function render() {
    const list = $("people");
    list.innerHTML = "";
    $("empty").style.display = state.people.length ? "none" : "block";

    state.people.forEach((p) => {
        const li = document.createElement("li");
        li.className = "person";
        let meta = "Kelmadi";
        if (p.status === "in") meta = `Keldi: ${hhmm(p.inAt)}`;
        if (p.status === "out") meta = `Keldi: ${hhmm(p.inAt)} · Ketdi: ${hhmm(p.outAt)}`;

        li.innerHTML = `
            <span class="dot ${p.status}"></span>
            <div class="info"><div class="name"></div><div class="meta">${meta}</div></div>
            ${p.status === "in"
                ? `<button class="red" data-act="out">Ketdi</button>`
                : `<button class="green" data-act="in">Keldi</button>`}
            <button class="del" data-act="del" title="O'chirish">✕</button>`;
        li.querySelector(".name").textContent = p.name;
        li.querySelectorAll("button").forEach(b => b.onclick = () => act(p.id, b.dataset.act));
        list.appendChild(li);
    });

    const c = (s) => state.people.filter(p => p.status === s).length;
    $("sTotal").textContent = state.people.length;
    $("sIn").textContent = c("in");
    $("sOut").textContent = c("out");
    $("sNone").textContent = c("none");

    const log = $("log");
    log.innerHTML = "";
    [...state.log].reverse().forEach(e => {
        const li = document.createElement("li");
        li.innerHTML = `<time>${hhmm(e.at)}</time><span></span><span class="${e.type === "in" ? "k" : "t"}">${e.type === "in" ? "keldi" : "ketdi"}</span>`;
        li.children[1].textContent = e.name;
        log.appendChild(li);
    });
    if (!state.log.length) log.innerHTML = `<p class="muted">Bugun hali harakat yo'q.</p>`;
}

function act(id, type) {
    const p = state.people.find(x => x.id === id);
    if (!p) return;
    if (type === "del") {
        state.people = state.people.filter(x => x.id !== id);
    } else {
        const now = Date.now();
        p.status = type;
        if (type === "in") { p.inAt = now; p.outAt = null; } else { p.outAt = now; }
        state.log.push({ name: p.name, type, at: now });
    }
    save(); render();
}

$("addForm").onsubmit = (e) => {
    e.preventDefault();
    const name = $("nameInput").value.trim();
    if (!name) return;
    state.people.push({ id: Date.now().toString(36), name, status: "none", inAt: null, outAt: null });
    $("nameInput").value = "";
    save(); render();
};

$("clearLog").onclick = () => { state.log = []; save(); render(); };

const tick = () => $("clock").textContent = new Date().toLocaleTimeString("uz-UZ");
tick(); setInterval(tick, 1000);
render();
