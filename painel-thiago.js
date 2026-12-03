(function () {
    const USUARIO_CORRETO = "Thiago Rosa";
    const SENHA_CORRETA = "Thiago Rosa 2025@#";
    const DOC_PATH = ["siteConfig", "thiagoRosa"];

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
        const seletores = [
            "header h1",
            "header p",
            "#metodo h2",
            "#metodo p",
            "#evolucao h2",
            "#evolucao > p",
            "#depoimentos h2",
            "#depoimentos > p",
            "#faq h2"
        ];
        return Array.from(document.querySelectorAll(seletores.join(",")));
    }

    function aplicarCor(corHex) {
        if (!corHex) return;
        let styleEl = document.getElementById("estilo-dinamico-thiago");
        if (!styleEl) {
            styleEl = document.createElement("style");
            styleEl.id = "estilo-dinamico-thiago";
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = `
            .text-brand-400 { color: ${corHex} !important; }
            .bg-brand-600 { background-color: ${corHex} !important; }
            .border-brand-500, .border-brand-500\\/30, .border-brand-500\\/80 { border-color: ${corHex} !important; }
        `;
        if (inputCor) inputCor.value = corHex;
    }

    function adicionarCardEvolucao(imgSrc, legendaTexto, isNova = false) {
        const grid = document.querySelector("#evolucao .grid");
        if (!grid) return;

        const card = document.createElement("div");
        card.className = "glass-panel p-4 rounded-[2rem] hover:border-brand-500/40 transition-all duration-300 group h-full flex flex-col card-evolucao-custom";
        card.innerHTML = `
            <div class="w-full rounded-xl overflow-hidden bg-dark-800 relative shadow-2xl flex-grow flex items-center justify-center">
                <img src="${imgSrc}" alt="${legendaTexto || "Evolução"}" class="w-full h-auto group-hover:scale-105 transition-transform duration-700">
                <div class="absolute bottom-3 left-3 right-3 bg-dark-950/80 backdrop-blur-md px-4 py-2 rounded-lg border border-dark-700">
                    <p class="text-white font-bold text-xs legenda-custom">${legendaTexto || "Nova Evolução"}</p>
                </div>
            </div>
        `;
        grid.appendChild(card);

        if (isNova) {
            fotosEvolucaoPendentes.push({ imgEl: card.querySelector("img"), dataUrl: imgSrc, legenda: legendaTexto });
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

    async function carregarDoFirebase() {
        const fb = window.thiagoFirebase;
        if (!fb) return;

        try {
            const refDoc = fb.doc(fb.db, DOC_PATH[0], DOC_PATH[1]);
            const snap = await fb.getDoc(refDoc);
            if (!snap.exists()) return;

            const dados = snap.data();
            if (dados.cor) aplicarCor(dados.cor);

            if (Array.isArray(dados.textos)) {
                const blocos = getBlocosEditaveis();
                dados.textos.forEach((html, idx) => {
                    if (blocos[idx] && typeof html === "string") {
                        blocos[idx].innerHTML = html;
                    }
                });
            }

            if (dados.fotoPerfilUrl) {
                const fotoPerfilEl = document.querySelector('img[src*="thiagorosa.jpg"]');
                if (fotoPerfilEl) fotoPerfilEl.src = dados.fotoPerfilUrl;
            }

            if (Array.isArray(dados.extrasEvolucao)) {
                dados.extrasEvolucao.forEach((item) => {
                    if (item.url) adicionarCardEvolucao(item.url, item.legenda, false);
                });
            }
        } catch (err) {
            console.warn("Erro ao carregar dados do Firebase:", err);
        }
    }

    async function salvarNoFirebase() {
        const fb = window.thiagoFirebase;
        if (!fb) {
            alert("Firebase ainda não carregou.");
            return;
        }

        btnSalvar.disabled = true;
        btnSalvar.textContent = "Salvando...";

        try {
            const fotoPerfilEl = document.querySelector('img[src*="thiagorosa.jpg"]');
            let fotoPerfilUrl = fotoPerfilEl ? fotoPerfilEl.src : null;

            if (fotoPerfilPendenteDataUrl) {
                fotoPerfilUrl = await enviarImagemStorage(fotoPerfilPendenteDataUrl, "thiago-rosa/perfil.jpg");
                if (fotoPerfilEl) fotoPerfilEl.src = fotoPerfilUrl;
                fotoPerfilPendenteDataUrl = null;
            }

            for (let i = 0; i < fotosEvolucaoPendentes.length; i++) {
                const item = fotosEvolucaoPendentes[i];
                const url = await enviarImagemStorage(item.dataUrl, `thiago-rosa/evolucao_${Date.now()}_${i}.jpg`);
                item.imgEl.src = url;
                item.dataUrl = null;
            }
            fotosEvolucaoPendentes.length = 0;

            const extrasEvolucao = Array.from(document.querySelectorAll(".card-evolucao-custom")).map((card) => {
                const img = card.querySelector("img");
                const legenda = card.querySelector(".legenda-custom");
                return {
                    url: img ? img.src : "",
                    legenda: legenda ? legenda.textContent : "Evolução"
                };
            }).filter((item) => item.url && !item.url.startsWith("data:"));

            const payload = {
                cor: inputCor ? inputCor.value : "#f59e0b",
                textos: getBlocosEditaveis().map((el) => el.innerHTML),
                fotoPerfilUrl,
                extrasEvolucao,
                atualizadoEm: new Date().toISOString()
            };

            const refDoc = fb.doc(fb.db, DOC_PATH[0], DOC_PATH[1]);
            await fb.setDoc(refDoc, payload, { merge: true });
            alert("Alterações salvas no Firebase!");
        } catch (err) {
            console.error("Erro ao salvar no Firebase:", err);
            alert("Erro ao salvar. Confira se Firestore e Storage estão ativados e com regras permitidas.");
        } finally {
            btnSalvar.disabled = false;
            btnSalvar.textContent = "Salvar Alterações";
        }
    }

    function ativarModoEdicao(ativo) {
        const blocos = getBlocosEditaveis();
        blocos.forEach((el) => {
            el.contentEditable = ativo ? "true" : "false";
            el.classList.toggle("outline-dashed", ativo);
            el.classList.toggle("outline-1", ativo);
            el.classList.toggle("outline-amber-400/60", ativo);
        });

        if (painel) {
            painel.classList.toggle("hidden", !ativo);
        }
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
            const fotoPerfilEl = document.querySelector('img[src*="thiagorosa.jpg"]');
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

    btnSalvar?.addEventListener("click", salvarNoFirebase);

    btnResetar?.addEventListener("click", async () => {
        const fb = window.thiagoFirebase;
        if (!fb || !confirm("Deseja realmente restaurar o padrão original no Firebase?")) return;
        const refDoc = fb.doc(fb.db, DOC_PATH[0], DOC_PATH[1]);
        await fb.setDoc(refDoc, { cor: "#f59e0b", textos: null, fotoPerfilUrl: null, extrasEvolucao: [] });
        window.location.reload();
    });

    btnSair?.addEventListener("click", () => {
        ativarModoEdicao(false);
    });

    if (window.thiagoFirebase) {
        carregarDoFirebase();
    } else {
        window.addEventListener("thiago-firebase-pronto", carregarDoFirebase, { once: true });
    }
})();
