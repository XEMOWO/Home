'use strict';



// Wallpaper API: the CSS loading shimmer stays visible until this image
// fades in; if the request fails, the loading animation simply remains.
const siteBg = document.querySelector("[data-site-bg]");
const bgPhoto = document.querySelector("[data-bg-photo]");

if (siteBg && bgPhoto) {
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const apiUrl = "https://bingw.jasonzeng.dev/?w=" + (isMobile ? 1280 : 1920) +
    "&h=" + (isMobile ? 720 : 1080) +
    "&qlt=" + (isMobile ? 70 : 75) +
    "&index=random&_=" + Math.floor(Date.now() / 86400000);

  const wallpaperImg = new Image();
  wallpaperImg.fetchPriority = "high";

  const apiTimer = window.setTimeout(function () {
    wallpaperImg.onload = null;
    wallpaperImg.onerror = null;
    wallpaperImg.src = "";
  }, 10000);

  wallpaperImg.onload = function () {
    window.clearTimeout(apiTimer);
    bgPhoto.style.backgroundImage = 'url("' + apiUrl + '")';
    bgPhoto.classList.add("is-ready");
    siteBg.classList.add("has-photo");
  };

  wallpaperImg.onerror = function () {
    window.clearTimeout(apiTimer);
  };

  wallpaperImg.src = apiUrl;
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



// open-source projects, one responsive grid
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

/* XLJ preview map start */
const xljPreviewImages = {"./assets/images/projects/project-20261203-105901-e693.jpg": "./assets/images/web-preview/projects/project-20261203-105901-e693.jpg.webp?v=2", "./assets/images/project-details/architecture.png": "./assets/images/web-preview/project-details/architecture.png.webp?v=2", "./assets/images/project-details/pcb-v3.png": "./assets/images/web-preview/project-details/pcb-v3.png.webp?v=2", "./assets/images/project-details/cad-front.png": "./assets/images/web-preview/project-details/cad-front.png.webp?v=2", "./assets/images/project-details/cad-assembly.png": "./assets/images/web-preview/project-details/cad-assembly.png.webp?v=2", "./assets/images/project-details/cad-detail.png": "./assets/images/web-preview/project-details/cad-detail.png.webp?v=2", "./assets/images/project-details/pcb-iteration.png": "./assets/images/web-preview/project-details/pcb-iteration.png.webp?v=2", "./assets/images/project-details/enclosure-v1.png": "./assets/images/web-preview/project-details/enclosure-v1.png.webp?v=2", "./assets/images/project-details/test-bench.jpg": "./assets/images/web-preview/project-details/test-bench.jpg.webp?v=2", "./assets/images/project-details/power-meter.jpg": "./assets/images/web-preview/project-details/power-meter.jpg.webp?v=2", "./assets/images/project-details/thermal-a.png": "./assets/images/web-preview/project-details/thermal-a.png.webp?v=2", "./assets/images/project-details/thermal-b.png": "./assets/images/web-preview/project-details/thermal-b.png.webp?v=2", "./assets/images/project-details/clock-product.png": "./assets/images/web-preview/project-details/clock-product.png.webp?v=2"};
/* XLJ preview map end */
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

  {
    const items = projects;
    const list = document.createElement("ul");
    list.className = "project-list";

    items.forEach(function (project) {
      const item = document.createElement("li");
      item.className = "project-item";
      item.dataset.projectItem = "";
      item.dataset.projectId = String(project.id || "");

      const originalImageSrc = project._previewImage || project.image || "";
      const imageSrc = xljPreviewImages[originalImageSrc] || originalImageSrc;
      const figure = document.createElement("figure");
      figure.className = "project-img";

      // The card keeps the whole crop visible; a blurred copy fills the
      // letterbox area instead of cropping the image a second time.

      const image = document.createElement("img");
      image.src = imageSrc;
      image.alt = project.title || "";
      image.loading = "lazy";
      image.decoding = "async";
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

    projectGroupsEl.appendChild(list);
  }
};

const loadProjects = function () {
  fetch("./assets/data/projects.json")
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


// message board form
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");
const formStatus = document.querySelector("[data-form-status]");
const formEndpoint = "https://formsubmit.co/ajax/xemowo@qq.com";

const toast = document.querySelector("[data-toast]");
let toastTimer = 0;

const showToast = function (text) {
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 2400);
};

const copyText = function (text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise(function (resolve, reject) {
    const input = document.createElement("textarea");
    input.value = text;
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
    } catch (error) {
      reject(error);
    }
    document.body.removeChild(input);
  });
};

document.addEventListener("click", function (event) {
  const target = event.target.closest("[data-copy-email]");
  if (!target) return;
  event.preventDefault();
  const email = target.getAttribute("data-copy-email");
  copyText(email)
    .then(function () { showToast("邮箱已复制：" + email); })
    .catch(function () {
      window.location.href = "mailto:" + email;
      showToast("正在打开邮件客户端…");
    });
});

Array.prototype.forEach.call(
  document.querySelectorAll("[data-copy-email]"),
  function (el) { if (!el.title) el.title = "点击复制邮箱"; }
);

const setFormStatus = function (text, kind) {
  if (!formStatus) return;
  formStatus.textContent = text || "";
  formStatus.className = "form-status" + (kind ? " is-" + kind : "");
};

const showMailtoFallback = function (payload) {
  if (!formStatus) return;
  formStatus.textContent = "发送失败，可以直接发邮件给我们：";
  formStatus.className = "form-status is-error";
  const link = document.createElement("a");
  link.href = "mailto:xemowo@qq.com?subject=" +
    encodeURIComponent("XLJ 工作室留言") +
    "&body=" + encodeURIComponent(
      payload.message + "\n\n—— " + payload.name + "（" + payload.email + "）"
    );
  link.textContent = "打开邮件客户端";
  formStatus.appendChild(link);
};

const validateForm = function () {
  const name = form.querySelector('[name="name"]');
  const email = form.querySelector('[name="email"]');
  const message = form.querySelector('[name="message"]');

  if (!name.value.trim()) return { field: name, text: "请填写你的姓名" };
  if (!email.value.trim()) return { field: email, text: "请填写邮箱地址" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    return { field: email, text: "邮箱格式不正确，请检查一下" };
  }
  if (!message.value.trim()) return { field: message, text: "请填写留言内容" };
  return null;
};

for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {
    if (formStatus && formStatus.classList.contains("is-error")) setFormStatus("");
  });
}

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const invalid = validateForm();
    if (invalid) {
      setFormStatus(invalid.text, "error");
      if (invalid.field) invalid.field.focus();
      return;
    }

    // honeypot: bots fill this hidden field
    const honey = form.querySelector('[name="_honey"]');
    if (honey && honey.value) return;

    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      message: String(data.get("message") || "").trim(),
      _subject: "XLJ 工作室留言板新留言",
      _template: "table",
      _captcha: "false",
      _replyto: String(data.get("email") || "").trim()
    };

    const label = formBtn ? formBtn.querySelector("span") : null;
    if (formBtn) formBtn.classList.add("is-sending");
    if (label) label.textContent = "发送中…";
    setFormStatus("正在发送…");

    const controller = new AbortController();
    const sendTimer = window.setTimeout(function () { controller.abort(); }, 12000);

    fetch(formEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json().catch(function () { return {}; });
      })
      .then(function () {
        form.reset();
        setFormStatus("留言已发送到 xemowo@qq.com，谢谢！", "success");
        if (label) label.textContent = "已发送";
        window.setTimeout(function () {
          if (label) label.textContent = "发送留言";
        }, 3000);
      })
      .catch(function (error) {
        const networkish = error && (error.name === "AbortError" || error.name === "TypeError");
        const offline = typeof navigator !== "undefined" && navigator.onLine === false;

        // FormSubmit often delivers the mail even when the cross-origin
        // response is blocked or slower than our timeout. In that case the
        // request did go out, so don't tell the visitor it failed.
        if (networkish && !offline) {
          form.reset();
          setFormStatus("留言已提交。如果几分钟内没收到回复，可以直接发邮件到 xemowo@qq.com。", "success");
          if (label) label.textContent = "已提交";
          window.setTimeout(function () {
            if (label) label.textContent = "发送留言";
          }, 3000);
          return;
        }

        showMailtoFallback(payload);
        if (label) label.textContent = "发送留言";
      })
      .finally(function () {
        window.clearTimeout(sendTimer);
        if (formBtn) formBtn.classList.remove("is-sending");
      });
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

// Native horizontal galleries: touch stays native; mouse drag is desktop-only.
(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const button = (label, text) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'xlj-gallery-button';
    el.setAttribute('aria-label', label); el.textContent = text;
    return el;
  };
  function setupGallery(viewport, track, isEvent) {
    const slides = Array.from(track.children);
    if (!slides.length) return;
    viewport.classList.add('xlj-gallery-viewport');
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', isEvent ? '活动照片，可左右滑动' : '荣誉证书，可左右滑动');
    if (isEvent) viewport.classList.add('xlj-event-gallery');
    const controls = document.createElement('div');
    controls.className = 'xlj-gallery-controls';
    const prev = button('上一张', '‹'), next = button('下一张', '›');
    const status = document.createElement('span');
    status.className = 'xlj-gallery-count';
    const dots = document.createElement('div'); dots.className = 'xlj-gallery-dots';
    const dotButtons = isEvent ? slides.map((_, i) => {
      const dot = button('第 ' + (i + 1) + ' 张照片', '');
      dot.className = 'xlj-gallery-dot'; dots.appendChild(dot);
      dot.addEventListener('click', () => go(i)); return dot;
    }) : [];
    controls.append(prev, dots, status, next);
    viewport.after(controls);
    let frame = 0, drag = null, suppressClick = false;
    const maxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    // XLJ performance v1: cache geometry until resize or page activation.
    let geometry = null;
    function measure() {
      const width = viewport.clientWidth;
      if (geometry && geometry.width === width) return geometry;
      const left = viewport.getBoundingClientRect().left, x = viewport.scrollLeft;
      const edge = viewport.clientLeft, max = maxScroll();
      const items = slides.map(slide => {
        const r = slide.getBoundingClientRect();
        return {offset:r.left-left+x-edge, width:r.width};
      });
      const g = {width, max, items, points:items.map(r=>Math.min(max,Math.max(0,r.offset)))};
      if (width) geometry = g;
      return g;
    }
    const positions = () => measure().points;
    function invalidate() { geometry = null; schedule(); }
    function current() {
      const x = Math.max(0, viewport.scrollLeft), points = positions();
      let best = 0;
      for (let i = 1; i < points.length; i++) if (Math.abs(points[i] - x) < Math.abs(points[best] - x) - .5) best = i;
      return best;
    }
    function refresh() {
      frame = 0;
      if (!viewport.clientWidth) return;
      const g = measure(), i = current(), max = g.max, x = viewport.scrollLeft;
      controls.hidden = slides.length < 2 || max < 2;
      prev.disabled = x <= 2; next.disabled = x >= max - 2;
      if (isEvent) status.textContent = (i + 1) + ' / ' + slides.length;
      else {
        const end = g.items.reduce((n, r, j) => r.offset + r.width <= x + g.width + 2 ? j + 1 : n, i + 1);
        status.textContent = (end > i + 1 ? (i + 1) + '–' + end : i + 1) + ' / ' + slides.length;
      }
      dotButtons.forEach((dot, j) => { dot.classList.toggle('is-current', j === i); if (j === i) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current'); });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(refresh); }
    function go(i, instant) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      viewport.scrollTo({left: positions()[i], behavior: instant || reducedMotion.matches ? 'auto' : 'smooth'});
      schedule();
    }
    prev.addEventListener('click', () => go(current() - 1));
    next.addEventListener('click', () => go(current() + 1));
    viewport.addEventListener('scroll', schedule, {passive:true});
    viewport.addEventListener('keydown', e => {
      if (e.target !== viewport) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(current() + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    // No capture, preventDefault or JS scroll on touch: native inertia and vertical page scroll remain intact.
    viewport.addEventListener('pointerdown', e => {
      suppressClick = false;
      if (e.pointerType !== 'mouse' || e.button !== 0 || maxScroll() < 2) return;
      drag = {id:e.pointerId, x:e.clientX, start:viewport.scrollLeft, active:false};
    });
    viewport.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.active && Math.abs(dx) < 6) return;
      if (!drag.active) {
        drag.active = true; viewport.classList.add('xlj-dragging');
        try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
      }
      suppressClick = true; viewport.scrollLeft = drag.start - dx;
      e.preventDefault();
    });
    function finish(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const active = drag.active, i = current(); drag = null;
      viewport.classList.remove('xlj-dragging');
      if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) viewport.releasePointerCapture(e.pointerId);
      if (active) go(i);
    }
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    viewport.addEventListener('dragstart', e => e.preventDefault());
    viewport.addEventListener('click', e => {
      if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    if (window.ResizeObserver) { const ro = new ResizeObserver(invalidate); ro.observe(viewport); if (track !== viewport) ro.observe(track); }
    window.addEventListener('resize', invalidate);
    document.querySelectorAll('[data-nav-link]').forEach(el => el.addEventListener('click', invalidate));
    schedule();
  }
  const honors = document.querySelector('[data-honors-viewport]');
  const track = document.querySelector('[data-honors-track]');
  if (honors && track) setupGallery(honors, track, false);
  document.querySelectorAll('[data-event-card] .blog-banner-box').forEach(figure => setupGallery(figure, figure, true));

  // Click/tap to view the original image without cropping it.
  const viewer = document.createElement('dialog');
  viewer.className = 'xlj-image-viewer';
  if (typeof viewer.showModal !== 'function') return;
  viewer.setAttribute('aria-label', '图片预览');
  const close = button('关闭图片预览', '×');
  const image = document.createElement('img');
  viewer.append(close, image); document.body.appendChild(viewer);
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => { image.removeAttribute('src'); });
  document.querySelectorAll('[data-event-card] .blog-banner-box img, .honor-photo img').forEach(img => {
    if (img.dataset.xljOriginal) { const fallback = () => { if (img.dataset.xljOriginal && !img.dataset.xljTriedOriginal) { img.dataset.xljTriedOriginal = '1'; img.src = img.dataset.xljOriginal; } }; img.addEventListener('error', fallback); if (img.getAttribute('src') && img.complete && !img.naturalWidth) fallback(); }
    img.tabIndex = 0; img.setAttribute('role', 'button');
    img.setAttribute('aria-label', '放大查看：' + img.alt);
    function open() { image.src = img.dataset.xljOriginal || img.currentSrc || img.src; image.alt = img.alt; if (!viewer.open) viewer.showModal(); }
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
})();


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


// page loader: never wait for unrelated image, font or project requests.
(function () {
  const pageLoader = document.querySelector("[data-page-loader]");
  if (pageLoader) pageLoader.remove();
})();
