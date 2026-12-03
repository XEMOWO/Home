'use strict';



// random Bing wallpaper (no key required)
// 桌面 1920x1080、手机 1280x720，qlt=70 压缩，约 100~200 KB
const siteBg = document.querySelector("[data-site-bg]");

if (siteBg) {
  const loadWallpaper = function () {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const wallpaperUrl = isMobile
      ? "https://bingw.jasonzeng.dev/?w=1280&h=720&qlt=70&index=random&_=" + Date.now()
      : "https://bingw.jasonzeng.dev/?w=1920&h=1080&qlt=70&index=random&_=" + Date.now();

    // The wallpaper is decoration: load it after the page content so it does
    // not compete with fonts/icons on a slow mobile connection.
    const wallpaperImg = new Image();
    wallpaperImg.fetchPriority = "low";

    wallpaperImg.onload = function () {
      siteBg.style.setProperty("--wallpaper", `url("${wallpaperUrl}")`);
      siteBg.classList.add("bg-ready");
    };

    wallpaperImg.src = wallpaperUrl;
  };

  if (document.readyState === "complete") {
    window.setTimeout(loadWallpaper, 250);
  } else {
    window.addEventListener("load", function () {
      window.setTimeout(loadWallpaper, 250);
    }, { once: true });
  }
}



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
}

// add click event to all modal items
for (let i = 0; i < testimonialsItem.length; i++) {

  testimonialsItem[i].addEventListener("click", function () {

    modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
    modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
    modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
    modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;

    testimonialsModalFunc();

  });

}

// add click event to modal close button
if (modalCloseBtn) modalCloseBtn.addEventListener("click", testimonialsModalFunc);
if (overlay) overlay.addEventListener("click", testimonialsModalFunc);



// open-source projects, grouped by type
const projectGroupsEl = document.querySelector("[data-project-groups]");
const PROJECT_PLATFORMS = {
  github: { label: "GitHub", icon: "./assets/icons/platform-github.svg" },
  oshwhub: { label: "立创开源广场", icon: "./assets/icons/platform-oshwhub.ico" },
  bambu: { label: "拓竹 3D 打印", icon: "./assets/icons/platform-bambu.ico" },
};

let projectsData = { projects: [] };
let projectsReadyResolve;
const projectsReady = new Promise(function (resolve) {
  projectsReadyResolve = resolve;
});

const safeProjectUrl = function (value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw, window.location.href);
    return (url.protocol === "http:" || url.protocol === "https:") ? url.href : "";
  } catch (error) {
    return "";
  }
};

const renderProjects = function (data) {
  const projects = data && Array.isArray(data.projects) ? data.projects : [];
  projectsData = { projects };

  if (!projectGroupsEl) return;
  projectGroupsEl.innerHTML = "";

  if (!projects.length) {
    const empty = document.createElement("p");
    empty.className = "project-empty";
    empty.textContent = "暂无开源项目。";
    projectGroupsEl.appendChild(empty);
    return;
  }

  const groups = new Map();
  projects.forEach(function (project) {
    const type = String(project.type || "未分类").trim() || "未分类";
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type).push(project);
  });

  groups.forEach(function (items, type) {
    const section = document.createElement("section");
    section.className = "project-group";
    section.dataset.projectGroup = "";
    section.dataset.projectType = type;

    const heading = document.createElement("h3");
    heading.className = "project-group-title";
    heading.textContent = type;
    section.appendChild(heading);

    const list = document.createElement("ul");
    list.className = "project-list";

    items.forEach(function (project) {
      const item = document.createElement("li");
      item.className = "project-item";
      item.dataset.projectItem = "";
      item.dataset.projectId = String(project.id || "");

      const imageSrc = project._previewImage || project.image || "";
      const figure = document.createElement("figure");
      figure.className = "project-img";

      // The card keeps the whole crop visible; a blurred copy fills the
      // letterbox area instead of cropping the image a second time.
      const backdrop = document.createElement("img");
      backdrop.className = "project-img-blur";
      backdrop.src = imageSrc;
      backdrop.alt = "";
      backdrop.loading = "lazy";
      backdrop.setAttribute("aria-hidden", "true");

      const image = document.createElement("img");
      image.src = imageSrc;
      image.alt = project.title || "";
      image.loading = "lazy";
      figure.appendChild(backdrop);
      figure.appendChild(image);

      const body = document.createElement("div");
      body.className = "project-body";

      const title = document.createElement("h3");
      title.className = "project-title";
      title.textContent = project.title || "未命名项目";
      body.appendChild(title);

      const platforms = project.platforms || {};
      const links = Object.keys(PROJECT_PLATFORMS)
        .map(function (key) {
          const url = safeProjectUrl(platforms[key]);
          return url ? { key, url, meta: PROJECT_PLATFORMS[key] } : null;
        })
        .filter(Boolean);

      if (links.length) {
        const row = document.createElement("div");
        row.className = "project-platforms";
        links.forEach(function (link) {
          const anchor = document.createElement("a");
          anchor.className = "project-platform";
          anchor.href = link.url;
          anchor.target = "_blank";
          anchor.rel = "noopener";
          anchor.dataset.platform = link.key;
          anchor.title = link.meta.label;
          anchor.setAttribute("aria-label", link.meta.label);
          const icon = document.createElement("img");
          icon.src = link.meta.icon;
          icon.alt = "";
          anchor.appendChild(icon);
          row.appendChild(anchor);
        });
        body.appendChild(row);
      }

      item.appendChild(figure);
      item.appendChild(body);
      list.appendChild(item);
    });

    section.appendChild(list);
    projectGroupsEl.appendChild(section);
  });
};

const loadProjects = function () {
  fetch("./assets/data/projects.json", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function (data) {
      renderProjects(data);
    })
    .catch(function () {
      renderProjects({ projects: [] });
    })
    .finally(function () {
      projectsReadyResolve();
    });
};

window.XW_PROJECTS = {
  platforms: PROJECT_PLATFORMS,
  get: function () { return projectsData; },
  set: function (data) { renderProjects(data); },
  render: renderProjects,
  ready: projectsReady,
};

loadProjects();


// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }
  });
}


// page navigation
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

const showPage = function (pageName) {
  for (let i = 0; i < pages.length; i++) {
    pages[i].classList.toggle("active", pages[i].dataset.page === pageName);
  }

  const navName = pageName.indexOf("resume-") === 0 ? "members" : pageName;

  for (let i = 0; i < navigationLinks.length; i++) {
    navigationLinks[i].classList.toggle("active", navigationLinks[i].dataset.navTarget === navName);
  }

  window.scrollTo(0, 0);
};

for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener("click", function () {
    showPage(this.dataset.navTarget);
  });
}

// member cards -> resume detail
const memberCards = document.querySelectorAll("[data-member-card]");

for (let i = 0; i < memberCards.length; i++) {
  memberCards[i].addEventListener("click", function () {
    showPage(this.dataset.target);
  });
}

// resume detail -> member list
const backMembersBtns = document.querySelectorAll("[data-back-members]");

for (let i = 0; i < backMembersBtns.length; i++) {
  backMembersBtns[i].addEventListener("click", function () {
    showPage("members");
  });
}

// honors marquee: duplicate cards for a seamless loop
const honorsTrack = document.querySelector("[data-honors-track]");

if (honorsTrack) {
  const originals = Array.from(honorsTrack.children);
  honorsTrack.innerHTML += honorsTrack.innerHTML;
  Array.from(honorsTrack.children)
    .slice(originals.length)
    .forEach(function (card) {
      card.classList.add("honor-clone");
    });
}

// honors marquee: hover pauses it, then drag / horizontal wheel browses it
const honorsViewport = document.querySelector("[data-honors-viewport]");

if (honorsTrack && honorsViewport) {
  let dragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let lastPointerX = null;
  let suppressClick = false;

  const isEditing = function () {
    return document.body.classList.contains("xw-editing");
  };

  const enterBrowsing = function () {
    if (isEditing() || honorsViewport.classList.contains("is-browsing")) return;

    // Keep the card under the cursor roughly in place when switching from the
    // animated transform to a normal scroll container.
    let offset = 0;
    const transform = getComputedStyle(honorsTrack).transform;
    if (transform && transform !== "none" && window.DOMMatrixReadOnly) {
      try {
        offset = Math.max(0, -new DOMMatrixReadOnly(transform).m41);
      } catch (error) {
        offset = 0;
      }
    }

    honorsViewport.classList.add("is-browsing");
    honorsViewport.scrollLeft = offset;
  };

  const leaveBrowsing = function () {
    // The editor owns the horizontal scroll in edit mode; never reset it while
    // the user is dragging the editor's scrollbar.
    if (isEditing()) return;
    honorsViewport.classList.remove("is-browsing", "is-dragging");
    honorsViewport.scrollLeft = 0;
    dragging = false;
  };

  honorsViewport.addEventListener("pointerenter", function (event) {
    if (event.pointerType === "touch") return;
    lastPointerX = event.clientX;
    enterBrowsing();
  });

  honorsViewport.addEventListener("pointerleave", function (event) {
    if (isEditing() || dragging) return;
    if (event.pointerType === "touch") return;
    lastPointerX = null;
    leaveBrowsing();
  });

  honorsViewport.addEventListener("pointerdown", function (event) {
    if (isEditing() || event.button !== 0) return;

    enterBrowsing();
    dragging = true;
    dragStartX = event.clientX;
    dragStartScroll = honorsViewport.scrollLeft;
    lastPointerX = event.clientX;
    suppressClick = false;
    honorsViewport.classList.add("is-dragging");
    try {
      honorsViewport.setPointerCapture(event.pointerId);
    } catch (error) {
      /* older mobile browsers may not support pointer capture */
    }
    if (event.pointerType !== "touch") event.preventDefault();
  });

  honorsViewport.addEventListener("pointermove", function (event) {
    if (isEditing()) return;

    if (dragging) {
      const dx = event.clientX - dragStartX;
      if (Math.abs(dx) > 3) suppressClick = true;
      lastPointerX = event.clientX;
      honorsViewport.scrollLeft = dragStartScroll - dx;
      if (event.pointerType === "touch" && Math.abs(dx) > 1) {
        event.preventDefault();
      }
      return;
    }

    if (event.pointerType === "touch") return;

    // Hover browse: moving the mouse left/right scrubs the honors row.
    if (lastPointerX === null) {
      lastPointerX = event.clientX;
      return;
    }
    const dx = event.clientX - lastPointerX;
    lastPointerX = event.clientX;
    if (Math.abs(dx) < 1) return;
    enterBrowsing();
    honorsViewport.scrollLeft += dx;
  });

  const endDrag = function (event) {
    if (!dragging) return;
    dragging = false;
    honorsViewport.classList.remove("is-dragging");
    if (event) lastPointerX = event.clientX;
    if (
      event &&
      honorsViewport.hasPointerCapture &&
      honorsViewport.hasPointerCapture(event.pointerId)
    ) {
      try {
        honorsViewport.releasePointerCapture(event.pointerId);
      } catch (error) {
        /* ignore */
      }
    }

    // Touch has no hover: stay in manual mode after a swipe so the next swipe
    // still works and the marquee does not pull the card away.
    if (event && event.pointerType === "touch") {
      lastPointerX = null;
      return;
    }

    if (!honorsViewport.matches(":hover")) {
      lastPointerX = null;
      leaveBrowsing();
    }
  };

  honorsViewport.addEventListener("pointerup", endDrag);
  honorsViewport.addEventListener("pointercancel", endDrag);

  honorsViewport.addEventListener(
    "wheel",
    function (event) {
      if (isEditing()) return;
      if (!(event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))) {
        return;
      }
      enterBrowsing();
      event.preventDefault();
      honorsViewport.scrollLeft += event.deltaX || event.deltaY;
    },
    { passive: false }
  );

  honorsViewport.addEventListener(
    "click",
    function (event) {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true
  );
}


// recruitment modal
const recruitModal = document.querySelector("[data-recruit-modal]");

if (recruitModal) {
  const recruitClose = recruitModal.querySelector("[data-recruit-close]");
  let recruitOpener = null;

  const setRecruitModal = function (open) {
    recruitModal.classList.toggle("is-open", open);
    recruitModal.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("recruit-open", open);

    if (open) {
      if (recruitClose) recruitClose.focus();
    } else if (recruitOpener && typeof recruitOpener.focus === "function") {
      recruitOpener.focus();
    }
  };

  document.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) return;

    const opener = event.target.closest("[data-recruit-open]");
    if (opener) {
      event.preventDefault();
      recruitOpener = opener;
      setRecruitModal(true);
      return;
    }

    if (
      event.target === recruitModal ||
      event.target.closest("[data-recruit-close]")
    ) {
      setRecruitModal(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && recruitModal.classList.contains("is-open")) {
      setRecruitModal(false);
    }
  });
}


// page loader: wait for the page, local fonts and icon component
(function () {
  const pageLoader = document.querySelector("[data-page-loader]");
  if (!pageLoader) return;

  const startedAt = Date.now();
  let finished = false;

  const hidePageLoader = function () {
    if (finished) return;
    finished = true;
    pageLoader.classList.add("is-loaded");
    window.setTimeout(function () { pageLoader.remove(); }, 650);
  };

  const finish = function () {
    const wait = Math.max(0, 450 - (Date.now() - startedAt));
    window.setTimeout(hidePageLoader, wait);
  };

  const pageLoad = new Promise(function (resolve) {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", resolve, { once: true });
  });

  const fontsReady = document.fonts && document.fonts.ready
    ? document.fonts.ready.catch(function () {})
    : Promise.resolve();

  const iconsReady = window.customElements && customElements.whenDefined
    ? customElements.whenDefined("ion-icon").catch(function () {})
    : Promise.resolve();

  const projectsReady = window.XW_PROJECTS ? window.XW_PROJECTS.ready : Promise.resolve();
  Promise.all([pageLoad, fontsReady, iconsReady, projectsReady]).then(finish).catch(finish);
  window.setTimeout(hidePageLoader, 6000);
})();
