(function () {
    const USUARIO_CORRETO = "Thiago Rosa";
    const SENHA_CORRETA = "Thiago Rosa 2025@#";
    const COLECAO_DB = "siteConfig";
    const DOC_DB = "thiagoRosa";

    const btnAbrir = document.getElementById("btn-abrir-painel-thiago");
    const modalLogin = document.getElementById("modal-login-thiago");
    const btnFecharLogin = document.getElementById("btn-fechar-login-thiago");
    const formLogin = document.getElementById("form-login-thiago");
    const inputUsuario = document.getElementById("input-usuario-thiago");
    const inputSenha = document.getElementById("input-senha-thiago");
    const erroLogin = document.getElementById("erro-login-thiago");

    const painel = document.getElementById("painel-edicao-thiago");
    const inputCor = document.getElementById("cor-destaque-thiago");
    const inputFotoPerfil = document.getElementById("input-foto-perfil-thiago");
    const inputFotoEvolucao = document.getElementById("input-foto-evolucao-thiago");
    const btnSalvar = document.getElementById("btn-salvar-thiago");
    const btnResetar = document.getElementById("btn-resetar-thiago");
    const btnSair = document.getElementById("btn-sair-thiago");

    let fotoPerfilPendenteDataUrl = null;
    const fotosEvolucaoPendentes = [];

    function getBlocosEditaveis() {
        return Array.from(document.querySelectorAll("[data-edit-id]"));
    }

    function hexParaRgb(hex) {
        const limpo = hex.replace("#", "");
        if (limpo.length !== 6) return "245, 158, 11";
        const r = parseInt(limpo.substring(0, 2), 16);
        const g = parseInt(limpo.substring(2, 4), 16);
        const b = parseInt(limpo.substring(4, 6), 16);
        return `${r}, ${g}, ${b}`;
    }

    function aplicarCor(corHex) {
        if (!corHex) return;
        const root = document.documentElement;
        root.style.setProperty("--brand-400", corHex);
        root.style.setProperty("--brand-500", corHex);
        root.style.setProperty("--brand-600", corHex);
        root.style.setProperty("--brand-rgb", hexParaRgb(corHex));
        if (inputCor) inputCor.value = corHex;
    }

    function adicionarCardEvolucao(imgSrc, legendaTexto, isNova = false) {
        const grid = document.querySelector("#evolucao .grid");
        if (!grid) return;

        const card = document.createElement("figure");
        card.className = "gallery-card group card-evolucao-custom";
        card.setAttribute("data-lightbox", "true");

        const wrap = document.createElement("div");
        wrap.className = "gallery-img-wrap";

        const img = document.createElement("img");
        img.src = imgSrc;
        img.alt = legendaTexto || "Evolução";
        img.className = "w-full h-auto block group-hover:scale-[1.03] transition-transform duration-500";
        img.loading = "lazy";

        const zoomHint = document.createElement("span");
        zoomHint.className = "gallery-zoom-hint";
        zoomHint.innerHTML = '<i class="fa-solid fa-magnifying-glass-plus"></i>';

        wrap.appendChild(img);
        wrap.appendChild(zoomHint);

        const figcaption = document.createElement("figcaption");
        figcaption.className = "gallery-caption";

        const labelSpan = document.createElement("span");
        labelSpan.className = "flex items-center gap-2 text-white font-semibold text-sm legenda-custom";
        labelSpan.innerHTML = '<i class="fa-solid fa-fire text-brand-400"></i> ';
        labelSpan.appendChild(document.createTextNode(legendaTexto || "Nova Evolução"));

        const tagSpan = document.createElement("span");
        tagSpan.className = "text-[11px] uppercase tracking-wider text-slate-500";
        tagSpan.textContent = "Evolução";

        figcaption.appendChild(labelSpan);
        figcaption.appendChild(tagSpan);

        card.appendChild(wrap);
        card.appendChild(figcaption);
        grid.appendChild(card);

        if (isNova) {
            fotosEvolucaoPendentes.push({ imgEl: img, dataUrl: imgSrc, legenda: legendaTexto });
        }
    }

    function lerArquivoComoDataUrl(file, callback) {
        const reader = new FileReader();
        reader.onload = () => callback(reader.result);
        reader.readAsDataURL(file);
    }

    async function enviarImagemStorage(dataUrl, caminhoStorage) {
        const fb = window.thiagoFirebase;
        const storageRef = fb.ref(fb.storage, caminhoStorage);
        await fb.uploadString(storageRef, dataUrl, "data_url");
        return await fb.getDownloadURL(storageRef);
    }

    async function carregarDoFirestore() {
        const fb = window.thiagoFirebase;
        if (!fb) return;

        try {
            const docRef = fb.doc(fb.db, COLECAO_DB, DOC_DB);
            const snap = await fb.getDoc(docRef);
            if (!snap.exists()) return;

            const dados = snap.data();
            if (!dados || dados.resetado) return;

            if (dados.cor) aplicarCor(dados.cor);

            if (dados.textos && typeof dados.textos === "object") {
                getBlocosEditaveis().forEach((el) => {
                    const id = el.getAttribute("data-edit-id");
                    if (id && typeof dados.textos[id] === "string") {
                        el.innerHTML = dados.textos[id];
                    }
                });
            }

            if (dados.fotoPerfilUrl) {
                const fotoPerfilEl = document.getElementById("foto-perfil-thiago");
                if (fotoPerfilEl) fotoPerfilEl.src = dados.fotoPerfilUrl;
            }

            if (Array.isArray(dados.extrasEvolucao)) {
                dados.extrasEvolucao.forEach((item) => {
                    if (item.url) adicionarCardEvolucao(item.url, item.legenda, false);
                });
            }
        } catch (err) {
            console.warn("Erro ao carregar do Firestore:", err);
        }
    }

    async function salvarNoFirestore() {
        const fb = window.thiagoFirebase;
        if (!fb) {
            alert("Firebase ainda não carregou.");
            return;
        }

        btnSalvar.disabled = true;
        btnSalvar.textContent = "Salvando...";

        try {
            const fotoPerfilEl = document.getElementById("foto-perfil-thiago");
            let fotoPerfilUrl = fotoPerfilEl ? fotoPerfilEl.src : null;

            if (fotoPerfilPendenteDataUrl) {
                try {
                    fotoPerfilUrl = await enviarImagemStorage(fotoPerfilPendenteDataUrl, "thiago-rosa/perfil.jpg");
                } catch (e) {
                    fotoPerfilUrl = fotoPerfilPendenteDataUrl;
                }
                if (fotoPerfilEl) fotoPerfilEl.src = fotoPerfilUrl;
                fotoPerfilPendenteDataUrl = null;
            }

            for (let i = 0; i < fotosEvolucaoPendentes.length; i++) {
                const item = fotosEvolucaoPendentes[i];
                let urlFinal = item.dataUrl;
                try {
                    urlFinal = await enviarImagemStorage(item.dataUrl, `thiago-rosa/evolucao_${Date.now()}_${i}.jpg`);
                } catch (e) {
                    urlFinal = item.dataUrl;
                }
                item.imgEl.src = urlFinal;
                item.dataUrl = null;
            }
            fotosEvolucaoPendentes.length = 0;

            const extrasEvolucao = Array.from(document.querySelectorAll(".card-evolucao-custom")).map((card) => {
                const img = card.querySelector("img");
                const legenda = card.querySelector(".legenda-custom");
                return {
                    url: img ? img.src : "",
                    legenda: legenda ? legenda.textContent.trim() : "Evolução"
                };
            }).filter((item) => item.url);

            const textos = {};
            getBlocosEditaveis().forEach((el) => {
                const id = el.getAttribute("data-edit-id");
                if (id) textos[id] = el.innerHTML;
            });

            const payload = {
                cor: inputCor ? inputCor.value : "#f59e0b",
                textos,
                fotoPerfilUrl,
                extrasEvolucao,
                resetado: false,
                atualizadoEm: new Date().toISOString()
            };

            const docRef = fb.doc(fb.db, COLECAO_DB, DOC_DB);
            await fb.setDoc(docRef, payload);
            alert("OK! Alterações salvas no Firebase.");
        } catch (err) {
            console.error("Erro ao salvar no Firestore:", err);
            alert("Erro ao salvar: " + (err && err.message ? err.message : "verifique as regras do Firestore."));
        } finally {
            btnSalvar.disabled = false;
            btnSalvar.textContent = "Salvar Alterações";
        }
    }

    function ativarModoEdicao(ativo) {
        getBlocosEditaveis().forEach((el) => {
            el.contentEditable = ativo ? "true" : "false";
            el.classList.toggle("outline-dashed", ativo);
            el.classList.toggle("outline-1", ativo);
            el.classList.toggle("outline-amber-400/60", ativo);
            el.classList.toggle("rounded-lg", ativo);
        });

        painel?.classList.toggle("hidden", !ativo);
    }

    btnAbrir?.addEventListener("click", () => {
        erroLogin?.classList.add("hidden");
        formLogin?.reset();
        modalLogin?.classList.remove("hidden");
        modalLogin?.classList.add("flex");
        inputUsuario?.focus();
    });

    btnFecharLogin?.addEventListener("click", () => {
        modalLogin?.classList.add("hidden");
        modalLogin?.classList.remove("flex");
    });

    formLogin?.addEventListener("submit", (e) => {
        e.preventDefault();
        const user = (inputUsuario?.value || "").trim();
        const pass = inputSenha?.value || "";

        if (user === USUARIO_CORRETO && pass === SENHA_CORRETA) {
            modalLogin?.classList.add("hidden");
            modalLogin?.classList.remove("flex");
            ativarModoEdicao(true);
        } else {
            erroLogin?.classList.remove("hidden");
        }
    });

    inputCor?.addEventListener("input", (e) => {
        aplicarCor(e.target.value);
    });

    inputFotoPerfil?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        lerArquivoComoDataUrl(file, (dataUrl) => {
            fotoPerfilPendenteDataUrl = dataUrl;
            const fotoPerfilEl = document.getElementById("foto-perfil-thiago");
            if (fotoPerfilEl) fotoPerfilEl.src = dataUrl;
        });
    });

    inputFotoEvolucao?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const legenda = prompt("Digite a legenda da foto de evolução:") || "Evolução";
        lerArquivoComoDataUrl(file, (dataUrl) => {
            adicionarCardEvolucao(dataUrl, legenda, true);
        });
    });

    btnSalvar?.addEventListener("click", salvarNoFirestore);

    btnResetar?.addEventListener("click", async () => {
        const fb = window.thiagoFirebase;
        if (!fb || !confirm("Deseja realmente restaurar o padrão original?")) return;
        btnResetar.disabled = true;
        try {
            const docRef = fb.doc(fb.db, COLECAO_DB, DOC_DB);
            await fb.setDoc(docRef, { resetado: true, atualizadoEm: new Date().toISOString() });
            alert("OK! Padrão original restaurado.");
            window.location.reload();
        } catch (err) {
            console.error("Erro ao restaurar:", err);
            alert("Erro ao restaurar: " + (err && err.message ? err.message : "verifique as regras."));
            btnResetar.disabled = false;
        }
    });

    btnSair?.addEventListener("click", () => {
        ativarModoEdicao(false);
    });

    if (window.thiagoFirebase) {
        carregarDoFirestore();
    } else {
        window.addEventListener("thiago-firebase-pronto", carregarDoFirestore, { once: true });
    }
})();
