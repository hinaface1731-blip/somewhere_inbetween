import "./menu.css";
import { cfg, restore, tr, write, type Settings } from "../save/state";
import { names } from "../generation/layout";
import { photos, removePhoto } from "../photography/album";
const icons = {
  headphones:
    "M3 16v-4a9 9 0 0 1 18 0v4 M3 14h4v7H5a2 2 0 0 1-2-2z M21 14h-4v7h2a2 2 0 0 0 2-2z",
  sound: "M3 10v4h4l5 4V6l-5 4z M16 9q3 3 0 6 M19 6q6 6 0 12",
  mute: "M3 10v4h4l5 4V6l-5 4z M16 10l5 5m0-5-5 5",
  full: "M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5",
  go: "M1 12h21m-7-6 7 6-7 6",
  back: "M22 12H2m7-7-7 7 7 7",
  save: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  del: "M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7",
};
export const icon = (k: keyof typeof icons) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>';
const main = document.querySelector("main")!,
  cover = document.getElementById("cover")!;
export const $ = (id: string) => document.getElementById(id)!;
let timer = 0;
export function toast(text: string) {
  clearTimeout(timer);
  $("toast").innerText = text;
  $("toast").style.opacity = "1";
  timer = window.setTimeout(() => ($("toast").style.opacity = "0"), 2100);
}
const num = (n: number) => String(n).padStart(2, "0");
function full() {
  const op = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.();
  op?.catch(() =>
    toast(tr("Полный экран недоступен", "Fullscreen unavailable")),
  );
}
export class Menu {
  paused = false;
  page = "";
  urls: string[] = [];
  constructor(
    private launch: (id: number) => void,
    private apply: () => void,
  ) {
    main.onclick = (e) => {
      const b = (e.target as Element).closest("button");
      if (!b) return;
      const action = b.dataset.a!;
      if (action === "full") return full();
      if (action === "mute") {
        cfg.mute = !cfg.mute;
        this.update();
        this.show();
        return;
      }
      if (action === "ru" || action === "en") {
        cfg.lang = Number(action === "en");
        this.update();
        this.show();
        return;
      }
      if (action === "home") {
        this.paused = false;
        this.show();
        return;
      }
      if (action === "back") {
        this.show();
        return;
      }
      if (action === "continue") return launch(-1);
      if (action.startsWith("level")) return launch(Number(action.slice(5)));
      if (action === "delete") {
        if (confirm(tr("Удалить фотографию?", "Delete photograph?")))
          removePhoto(Number(b.dataset.id)).then(() => this.show("photos"));
        return;
      }
      this.show(action);
    };
    this.show();
  }
  update() {
    write("options", cfg);
    this.apply();
  }
  clear() {
    this.urls.forEach((u) => URL.revokeObjectURL(u));
    this.urls = [];
  }
  hide() {
    this.clear();
    main.hidden = true;
    cover.hidden = true;
  }
  show(page = "") {
    document.documentElement.lang = cfg.lang ? "en" : "ru";
    this.clear();
    this.page = page;
    main.hidden = false;
    cover.hidden = this.paused;
    main.className = page ? "sub" : this.paused ? "paused" : "";
    const run = restore();
    const choose = (action: string, label: string) =>
      '<button data-a="' + action + '">' + icon("go") + label + "</button>";
    if (!page) {
      main.innerHTML = `<header>
 <button data-a="mute" aria-label="${tr("Звук", "Sound")}">${icon(cfg.mute ? "mute" : "sound")}</button><i></i>
 <button data-a="ru" class="${cfg.lang ? "" : "chosen"}">RU</button><button data-a="en" class="${cfg.lang ? "chosen" : ""}">EN</button>
 <i></i><button data-a="full" aria-label="${tr("Полный экран", "Fullscreen")}">${icon("full")}</button></header>
 <div class="home"><h1>${this.paused ? tr("ПАУЗА", "PAUSED") : tr("ГДЕ-ТО<br>МЕЖДУ", "SOMEWHERE<br>BETWEEN")}</h1>
 <div class="subtitle">${this.paused && run ? names[run.id][cfg.lang] : tr("SOMEWHERE BETWEEN", "ГДЕ-ТО МЕЖДУ")}</div>
 <nav>${run || this.paused ? choose("continue", tr("Продолжить", "Continue")) : ""}
 ${this.paused ? "" : choose("level0", tr("Войти", "Enter"))}
 ${choose("spaces", tr("Выбор пространства", "Select space"))}
 ${choose("photos", tr("Фотоальбом", "Photo album"))}
 ${choose("settings", tr("Настройки", "Settings"))}
 ${choose("about", tr("Об игре", "About"))}
 ${this.paused ? choose("home", tr("Главное меню", "Main menu")) : ""}</nav></div>
 <footer>${icon("headphones")}${tr("Рекомендуем играть в наушниках", "Headphones recommended")}</footer>
 <div class="stamp">17.08.2007</div>`;
      const buttons = main.querySelectorAll<HTMLButtonElement>("nav button");
      buttons[0].classList.add("chosen");
      buttons.forEach(
        (b) =>
          (b.onmouseenter = b.onfocus =
            () =>
              buttons.forEach((o) => o.classList.toggle("chosen", o === b))),
      );
      return;
    }
    const titles: Record<string, string> = {
      spaces: tr("Выбор пространства", "Select space"),
      settings: tr("Настройки", "Settings"),
      about: tr("Об игре", "About"),
      photos: tr("Фотоальбом", "Photo album"),
    };
    main.innerHTML =
      '<section><button data-a="back">' +
      icon("back") +
      tr("Назад", "Back") +
      "</button><h2>" +
      titles[page] +
      '</h2><div id="body"></div></section>';
    const body = $("body");
    if (page === "spaces") {
      body.className = "grid";
      body.innerHTML = names
        .map(
          (n, i) =>
            `<button data-a="level${i}"><small>${num(i)}</small>${n[cfg.lang]}${run?.visited.includes(i) ? "<span>·</span>" : ""}</button>`,
        )
        .join("");
    }
    if (page === "about")
      body.innerHTML = tr(
        "<p>«Ты помнишь это место. Но ты никогда здесь не был».</p><p>Исследуйте пустые пространства. Откройте дверь и пройдите за порог. Обратно она может вести совсем в другое место.</p><p>WASD — идти · Мышь — осмотреться · Shift — бежать · Ctrl или C — присесть · Пробел — прыгнуть</p><p>E — взаимодействие · F — фонарик · P — снимок · V — цифровая камера · Esc — пауза</p><p>На телефоне ведите пальцем слева, чтобы идти, и справа, чтобы осмотреться. Прогресс и снимки хранятся в этом браузере.</p>",
        "<p>“You remember this place. But you have never been here.”</p><p>Explore empty spaces. Open a door and cross the threshold. It may never lead you back.</p><p>WASD to move · Mouse to look · Shift to run · Ctrl or C to crouch · Space to jump</p><p>E to interact · F for flashlight · P for photo · V for digital camera · Esc to pause</p><p>On touchscreens drag left to move, right to look. Progress and photos stay in this browser.</p>",
      );
    if (page === "settings") this.settings(body);
    if (page === "photos") {
      photos()
        .then((items) => {
          if (!body.isConnected) return;
          if (!items.length) {
            body.innerHTML =
              "<p>" +
              tr(
                "Здесь появятся снимки. Во время игры нажмите P.",
                "Press P while playing to add a photograph.",
              ) +
              "</p>";
            return;
          }
          body.className = "photos";
          for (const photo of items.reverse()) {
            const url = URL.createObjectURL(photo.blob);
            this.urls.push(url);
            body.insertAdjacentHTML(
              "beforeend",
              `<figure><img src="${url}" alt=""><figcaption>${names[photo.id][cfg.lang]}<a href="${url}" download="IMG_${photo.stamp}.png" aria-label="PNG">${icon("save")}</a><button data-a="delete" data-id="${photo.stamp}" aria-label="${tr("Удалить", "Delete")}">${icon("del")}</button></figcaption></figure>`,
            );
          }
        })
        .catch(() => toast(tr("Хранилище недоступно", "Storage unavailable")));
    }
  }
  settings(body: HTMLElement) {
    body.className = "settings";
    function row(
      key: keyof Settings,
      label: string,
      min = 0,
      max = 1,
      step = 0.01,
      options?: string[],
    ) {
      const v = cfg[key];
      const control = options
        ? "<select>" +
          options
            .map(
              (s, i) =>
                '<option value="' +
                i +
                '" ' +
                (v === i ? "selected" : "") +
                ">" +
                s +
                "</option>",
            )
            .join("") +
          "</select>"
        : typeof v === "boolean"
          ? '<input type="checkbox" ' + (v ? "checked" : "") + ">"
          : `<output>${v}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${v}">`;
      body.insertAdjacentHTML(
        "beforeend",
        '<label data-k="' + key + '">' + label + control + "</label>",
      );
    }
    row("lang", tr("Язык", "Language"), 0, 1, 1, ["Русский", "English"]);
    row(
      "quality",
      tr("Графика", "Graphics"),
      0,
      2,
      1,
      cfg.lang ? ["Low", "Medium", "High"] : ["Низкая", "Средняя", "Высокая"],
    );
    row("scale", tr("Масштаб рендера", "Render scale"), 0.5, 1.5, 0.1);
    row("distance", tr("Дальность", "View distance"), 35, 130, 5);
    row(
      "shadows",
      tr("Тени", "Shadows"),
      0,
      2,
      1,
      cfg.lang ? ["Off", "Medium", "High"] : ["Выкл.", "Средние", "Высокие"],
    );
    row("ambience", tr("Окружение", "Ambience"));
    row("steps", tr("Шаги", "Footsteps"));
    row("sensitivity", tr("Чувствительность", "Sensitivity"), 0.2, 3, 0.1);
    row("fov", tr("Поле зрения", "Field of view"), 50, 100, 1);
    row("bob", tr("Покачивание камеры", "Head bob"));
    row("grain", tr("Зерно плёнки", "Film grain"));
    row("fringe", tr("Хроматическая аберрация", "Chromatic aberration"));
    body.insertAdjacentHTML(
      "beforeend",
      '<button data-a="full">' +
        icon("full") +
        tr("Полный экран", "Fullscreen") +
        "</button>",
    );
    body.oninput = (e) => {
      const el = e.target as HTMLInputElement,
        key = el.parentElement!.dataset.k as keyof Settings;
      Object.assign(cfg, {
        [key]: el.type === "checkbox" ? el.checked : Number(el.value),
      });
      const out = el.parentElement!.querySelector("output");
      if (out) out.value = el.value;
      if (key === "quality") {
        cfg.scale = [0.7, 1, 1.2][cfg.quality];
        cfg.shadows = cfg.quality;
      }
      this.update();
      if (key === "lang" || key === "quality") this.show("settings");
    };
  }
  key(code: string) {
    if (this.page) return;
    const buttons = Array.from(
      main.querySelectorAll<HTMLButtonElement>("nav button"),
    );
    const selected = buttons.findIndex((b) => b.classList.contains("chosen"));
    if (code === "ArrowDown" || code === "ArrowUp")
      buttons[
        selected + buttons.length + (code === "ArrowDown" ? 1 : -1)
      ].focus();
    if (code === "Enter" && document.activeElement === document.body)
      buttons[selected]?.click();
  }
}
