document.addEventListener("DOMContentLoaded", () => {

    // ==========================================================================
    // NAVBAR & BARRA DE PROGRESSO NO SCROLL
    // ==========================================================================
    const navbar = document.getElementById("navbar");
    const scrollProgress = document.getElementById("scroll-progress");

    function atualizarScrollUI() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (navbar) {
            navbar.classList.toggle("scrolled", scrollTop > 24);
        }

        if (scrollProgress && docHeight > 0) {
            const pct = Math.min((scrollTop / docHeight) * 100, 100);
            scrollProgress.style.width = `${pct}%`;
        }
    }

    window.addEventListener("scroll", atualizarScrollUI, { passive: true });
    atualizarScrollUI();

    // ==========================================================================
    // MENU MOBILE
    // ==========================================================================
    const menuBtn = document.getElementById("menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    const menuIcon = document.getElementById("menu-icon");

    function alternarMenuMobile(forcarFechar = false) {
        if (!menuBtn || !mobileMenu || !menuIcon) return;

        const estaAberto = !mobileMenu.classList.contains("hidden");
        const abrir = forcarFechar ? false : !estaAberto;

        mobileMenu.classList.toggle("hidden", !abrir);
        document.body.classList.toggle("overflow-hidden", abrir);
        menuBtn.setAttribute("aria-expanded", String(abrir));
        menuIcon.className = abrir ? "fa-solid fa-xmark" : "fa-solid fa-bars";
        menuBtn.style.transform = abrir ? "rotate(90deg)" : "rotate(0deg)";
    }

    menuBtn?.addEventListener("click", () => alternarMenuMobile());

    document.querySelectorAll(".mobile-link").forEach((link) => {
        link.addEventListener("click", () => alternarMenuMobile(true));
    });

    // ==========================================================================
    // FAQ INTERATIVO (ANIMAÇÃO SUAVE)
    // ==========================================================================
    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach((item) => {
        const btn = item.querySelector(".faq-btn");
        if (!btn) return;

        btn.addEventListener("click", () => {
            const vaiAbrir = !item.classList.contains("open");

            faqItems.forEach((outro) => {
                outro.classList.remove("open");
                outro.querySelector(".faq-btn")?.setAttribute("aria-expanded", "false");
            });

            if (vaiAbrir) {
                item.classList.add("open");
                btn.setAttribute("aria-expanded", "true");
            }
        });
    });

    // ==========================================================================
    // LIGHTBOX (AMPLIAR FOTOS DA GALERIA E TABELA PRESENCIAL)
    // ==========================================================================
    const lightboxModal = document.getElementById("lightbox-modal");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxClose = document.getElementById("lightbox-close");

    function abrirLightbox(src, alt) {
        if (!lightboxModal || !lightboxImg) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt || "";
        if (lightboxCaption) lightboxCaption.textContent = alt || "";
        lightboxModal.classList.remove("hidden");
        lightboxModal.classList.add("flex");
        document.body.classList.add("overflow-hidden");
    }

    function fecharLightbox() {
        if (!lightboxModal || !lightboxImg) return;
        lightboxModal.classList.add("hidden");
        lightboxModal.classList.remove("flex");
        lightboxImg.src = "";
        document.body.classList.remove("overflow-hidden");
    }

    // Delegação para funcionar também com fotos adicionadas pelo painel do Thiago
    document.addEventListener("click", (e) => {
        const card = e.target.closest('[data-lightbox="true"]');
        if (!card) return;
        const img = card.querySelector("img");
        if (img && img.src) {
            abrirLightbox(img.src, img.alt);
        }
    });

    lightboxClose?.addEventListener("click", fecharLightbox);
    lightboxModal?.addEventListener("click", (e) => {
        if (e.target === lightboxModal) fecharLightbox();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (lightboxModal && !lightboxModal.classList.contains("hidden")) {
                fecharLightbox();
            } else if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
                alternarMenuMobile(true);
            }
        }
    });

    // ==========================================================================
    // SCROLL REVEAL OTIMIZADO
    // ==========================================================================
    const elementsToReveal = document.querySelectorAll(".reveal:not(.active)");

    if ("IntersectionObserver" in window) {
        const scrollObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        elementsToReveal.forEach((el) => scrollObserver.observe(el));
    } else {
        elementsToReveal.forEach((el) => el.classList.add("active"));
    }
});
