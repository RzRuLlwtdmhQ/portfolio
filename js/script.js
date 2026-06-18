/* cspell:ignore kenburns */
document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const tocLinks = Array.from(document.querySelectorAll('#toc a[href^="#"]'));
  const backToTop = document.getElementById("back-to-top");
  const revealBlocks = Array.from(document.querySelectorAll(".content-block, .topic-card, .section-shell"));
  const topicSearch = document.getElementById("topic-search");
  const topicCards = Array.from(document.querySelectorAll(".topic-card"));

  body.classList.add("js-ready");

  // VEGASスライダーの初期化
  $('#main-header').vegas({
    slides: [
      { src: 'img/header1.jpg' },
      { src: 'img/header2.jpg' },
      { src: 'img/header3.jpg' },
      { src: 'img/header4.jpg' }
    ],
    transition: 'fade',
    animation: 'kenburns',
    delay: 7000,
    overlay: 'https://cdnjs.cloudflare.com/ajax/libs/vegas/2.5.4/overlays/01.png'
  });

  // 検索・フィルタリング機能
  if (topicSearch) {
    topicSearch.addEventListener("input", (e) => {
      const term = e.target.value.toLowerCase();
      topicCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(term)) {
          card.style.display = "grid";
          card.classList.add("is-visible");
        } else {
          card.style.display = "none";
        }
      });
    });
  }

  // スクロールに応じた表示制御 (Intersection Observer)
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    revealBlocks.forEach(block => revealObserver.observe(block));
  } else {
    revealBlocks.forEach(block => block.classList.add("is-visible"));
  }

  // TOCのハイライト制御
  const updateActiveTocLink = () => {
    const focusLine = window.scrollY + 100;
    let activeId = "";
    
    const sections = tocLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
    sections.forEach(section => {
      if (section.offsetTop <= focusLine) {
        activeId = section.id;
      }
    });

    tocLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + activeId);
    });
  };

  window.addEventListener("scroll", () => { updateActiveTocLink(); const btt = document.getElementById("back-to-top"); if (btt) btt.classList.toggle("visible", window.scrollY > 420); }, { passive: true });
  updateActiveTocLink();
});
