// 横手市 最新情報ポータル スクリプト（ES6+ / jQuery / VEGAS）
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // VEGASスライダー（data-slides 属性のJSON配列から初期化）
  const hero = document.querySelector("header.hero");
  if (hero && window.jQuery && jQuery.fn.vegas) {
    let slides = [];
    try {
      slides = JSON.parse(hero.dataset.slides || "[]");
    } catch (error) {
      slides = [];
    }
    if (slides.length > 0) {
      jQuery(hero).vegas({
        slides: slides.map((src) => ({ src })),
        delay: 6000,
        transition: "fade",
        transitionDuration: 1600,
        animation: "kenburns",
        animationDuration: 9000,
        cover: true,
        timer: false
      });
    }
  }

  // ヘッダーメニューの背景切り替え
  const globalNav = document.querySelector(".global-nav");
  const onScrollNav = () => {
    if (globalNav) {
      globalNav.classList.toggle("scrolled", window.scrollY > 40);
    }
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  // ハンバーガーメニュー（スマホ用サイドメニュー開閉）
  const hamburger = document.getElementById("hamburger");
  const tocSide = document.getElementById("toc-side");
  if (hamburger && tocSide) {
    hamburger.addEventListener("click", () => {
      const open = tocSide.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(open));
      hamburger.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    });
    tocSide.querySelectorAll("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        tocSide.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        hamburger.setAttribute("aria-label", "メニューを開く");
      });
    });
  }

  // スクロールでセクションを表示＋目次の現在位置を強調
  const sections = document.querySelectorAll("section.topic");
  const tocAnchors = document.querySelectorAll("aside.toc-side a[href^='#']");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        tocAnchors.forEach((anchor) => {
          anchor.classList.toggle(
            "active",
            anchor.getAttribute("href") === "#" + entry.target.id
          );
        });
      }
    });
  }, { rootMargin: "-30% 0px -55% 0px" });
  sections.forEach((section) => observer.observe(section));

  // 読了プログレスバーと「上へ戻る」ボタン
  const progress = document.getElementById("progress");
  const toTop = document.getElementById("to-top");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
    if (toTop) {
      toTop.style.display = window.scrollY > 600 ? "block" : "none";
    }
  }, { passive: true });
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
