document.addEventListener('DOMContentLoaded', function() {
    
    // --- Elementos Globais ---
    const modal = document.getElementById('modal-generico');
    const modalTitle = document.getElementById('modal-titulo');
    const modalBody = document.getElementById('modal-body');
    const spanClose = document.querySelector('.close-modal');
    
    // Botões de Ação
    const btnViagens = document.getElementById('btn-viagens');
    const btnVisuAll = document.getElementById('btn-visuAll');
    const btnCabines = document.getElementById('btn-cabines');
    const btnSalas = document.getElementById('btn-salas');

    // ==========================================
    // Lógica para Abrir Modal de VIAGENS (OUTLOOK)
    // ==========================================
    if (btnViagens) {
        btnViagens.addEventListener('click', function(e) {
            e.preventDefault();
            
            modalTitle.textContent = 'Agenda de Viagens';
            modalBody.innerHTML = '';

            const calendarWrapper = document.createElement('div');
            calendarWrapper.classList.add('outlook-calendar-wrapper');
            
            const calendarContainer = document.createElement('div');
            calendarContainer.classList.add('outlook-calendar-container');
            
            const iframe = document.createElement('iframe');
            iframe.src = 'https://outlook.office365.com/owa/calendar/d03ce0555eb241fdbd0720b15f3ee7bc@lacerdadiniz.com.br/0a8f7afe1faf419c89140c184147476d11296758841873535548/calendar.html'; 
            iframe.title = 'Calendário de Viagens';
            iframe.style.width = '100%';
            iframe.style.height = '100%';
            iframe.style.border = 'none';
            
            calendarContainer.appendChild(iframe);
            calendarWrapper.appendChild(calendarContainer);
            modalBody.appendChild(calendarWrapper);
            
            modal.style.display = 'block';
        });
    }

    const listaSalas = [
        { nome: "Belo Horizonte", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/0c97f7e504a146eba8fe18914459cb1a13858458187241417491/calendar.html" },
        { nome: "Cuiabá", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/0e88180da86c4405bf7778d5fb63e0a113782420984026786725/calendar.html" },
        { nome: "São Paulo", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/050d04e111844481bfa6561d0fb7695a9996352240169072667/calendar.html" },
        { nome: "Sinop", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/a15e3ead800442bea9047ae0d0ab995f2628507050615536099/calendar.html" },
        { nome: "Sorriso", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/3c0facc5af4e4b249df66e882ede7ea33367783412831952304/calendar.html" },
        { nome: "Pouso Alegre", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/54fc3ee7fb3f417ba9fdf6a51c6e58d98852595682150070535/calendar.html" }
    ]
    // ==========================================
    // Lógica para Abrir Modal de SALAS DE REUNIÃO
    // ==========================================
    // ==========================================
    // Lógica para Abrir Modal de SALAS DE REUNIÃO
    // ==========================================
    if (btnSalas) {
        btnSalas.addEventListener('click', function(e) {
            e.preventDefault();

            modalTitle.textContent = 'Salas de Reunião';
            modalBody.innerHTML = ''; 

            // --- LIMPEZA DE SEGURANÇA DO HEADER ---
            const oldNav = document.getElementById('header-nav-salas');
            if (oldNav) oldNav.remove();

            // 1. Cria container para os botões no HEADER
            const headerMenu = document.createElement('div');
            headerMenu.id = 'header-nav-salas';
            headerMenu.style.display = 'flex';
            headerMenu.style.gap = '8px';
            headerMenu.style.marginLeft = '20px';
            headerMenu.style.marginRight = 'auto'; 
            headerMenu.style.alignItems = 'center';

            // 2. Estrutura do Calendário baseada no SEU CSS
            // Cria o Wrapper (.outlook-calendar-wrapper)
            const wrapper = document.createElement('div');
            wrapper.classList.add('outlook-calendar-wrapper');

            // Cria o Container (.outlook-calendar-container)
            const container = document.createElement('div');
            container.classList.add('outlook-calendar-container');

            // Monta a estrutura inicial (wrapper > container)
            wrapper.appendChild(container);
            modalBody.appendChild(wrapper);

            // Função para carregar o iframe dentro do container correto
            function carregarSala(url) {
                container.innerHTML = ''; // Limpa o container
                
                const iframe = document.createElement('iframe');
                iframe.src = url;
                iframe.title = 'Calendário da Sala';
                // O CSS '.outlook-calendar-container iframe' já cuida do width/height/border
                
                container.appendChild(iframe);
            }

            // 3. Criação dos Botões
            listaSalas.forEach((sala, index) => {
                const btn = document.createElement('button');
                btn.textContent = sala.nome;
                
                // Estilo dos botões do Header
                btn.style.padding = '5px 12px';
                btn.style.cursor = 'pointer';
                btn.style.backgroundColor = 'transparent';
                btn.style.border = '1px solid #ddd';
                btn.style.borderRadius = '20px';
                btn.style.fontSize = '13px';
                btn.style.whiteSpace = 'nowrap';
                btn.style.color = '#333';
                btn.style.transition = 'all 0.2s';

                btn.addEventListener('click', function() {
                    // Reset visual dos botões
                    Array.from(headerMenu.children).forEach(b => {
                        b.style.backgroundColor = 'transparent';
                        b.style.color = '#333';
                        b.style.borderColor = '#ddd';
                    });
                    
                    // Ativa o botão clicado
                    this.style.backgroundColor = '#4A148C'; // Roxo
                    this.style.color = '#fff';
                    this.style.borderColor = '#4A148C';
                    
                    carregarSala(sala.url);
                });

                headerMenu.appendChild(btn);

                // Carrega a primeira sala automaticamente
                if (index === 0) btn.click(); 
            });

            // 4. Insere o menu no Header (antes do botão de fechar)
            const modalHeader = document.querySelector('.modal-header');
            const closeBtn = document.querySelector('.close-modal');
            
            if(modalHeader && closeBtn) {
                modalHeader.insertBefore(headerMenu, closeBtn);
                modalHeader.style.display = 'flex';
                modalHeader.style.alignItems = 'center';
            }

            modal.style.display = 'block';
        });
    }

    const listaCabines = [
        { nome: "1 - Gente que faz", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/ba43007760cf4efabc7b9f82e7a2f6424937643475293159944/calendar.html" },
        { nome: "2 - Paixão", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/9c4ef5aa3de24bf0a48463fabd01974c13647467731467961560/calendar.html" },
        { nome: "3 - Bem estar", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/e962f457bf22412d8e0fbb9343ace64013736899214767714085/calendar.html" },
        { nome: "4 - Solidariedade", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/b0535de0543c41dda1ae8063b30e33819232216681207061064/calendar.html" },
        { nome: "5 - Parceiros", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/868bd6a2790e4ebda360f43378432b1214662858323527471948/calendar.html" },
        { nome: "6 - Inclusão", url: "https://outlook.office365.com/calendar/published/62dbf718deb54fecb138e719aae6274f@lacerdadiniz.com.br/789fa583f899453984a402231bab3d207405244420442888177/calendar.html" }
    ];

    // ==========================================
    // Lógica para Abrir Modal de CABINES
    // ==========================================
    if (btnCabines) {
        btnCabines.addEventListener('click', function(e) {
            e.preventDefault();

            modalTitle.textContent = 'Cabines';
            modalBody.innerHTML = '';

            // --- LIMPEZA DE SEGURANÇA ---
            // Remove menus anteriores (tanto de salas quanto de cabines se houver lixo)
            const oldNavSalas = document.getElementById('header-nav-salas');
            if (oldNavSalas) oldNavSalas.remove();
            
            const oldNavCabines = document.getElementById('header-nav-cabines');
            if (oldNavCabines) oldNavCabines.remove();

            // 1. Cria container para os botões no HEADER
            const headerMenu = document.createElement('div');
            headerMenu.id = 'header-nav-cabines'; // ID Único para Cabines
            headerMenu.style.display = 'flex';
            headerMenu.style.gap = '8px';
            headerMenu.style.marginLeft = '20px';
            headerMenu.style.marginRight = 'auto';
            headerMenu.style.alignItems = 'center';
            // Permite que os botões quebrem linha se a tela for pequena
            headerMenu.style.flexWrap = 'wrap'; 

            // 2. Estrutura CSS (Wrapper > Container)
            const wrapper = document.createElement('div');
            wrapper.classList.add('outlook-calendar-wrapper');

            const container = document.createElement('div');
            container.classList.add('outlook-calendar-container');

            wrapper.appendChild(container);
            modalBody.appendChild(wrapper);

            // Função para carregar o iframe
            function carregarCabine(url) {
                container.innerHTML = '';
                
                const iframe = document.createElement('iframe');
                iframe.src = url;
                iframe.title = 'Visualização da Cabine';
                // O CSS .outlook-calendar-container iframe já define width/height
                
                container.appendChild(iframe);
            }

            // 3. Criação dos Botões
            listaCabines.forEach((cabine, index) => {
                const btn = document.createElement('button');
                btn.textContent = cabine.nome;
                
                // Estilo igual ao das Salas
                btn.style.padding = '5px 12px';
                btn.style.cursor = 'pointer';
                btn.style.backgroundColor = 'transparent';
                btn.style.border = '1px solid #ddd';
                btn.style.borderRadius = '20px';
                btn.style.fontSize = '13px';
                btn.style.whiteSpace = 'nowrap';
                btn.style.color = '#333';
                btn.style.transition = 'all 0.2s';
                btn.style.marginTop = '2px'; // Margem de segurança para telas pequenas

                btn.addEventListener('click', function() {
                    // Reset visual
                    Array.from(headerMenu.children).forEach(b => {
                        b.style.backgroundColor = 'transparent';
                        b.style.color = '#333';
                        b.style.borderColor = '#ddd';
                    });
                    
                    // Ativa este botão
                    this.style.backgroundColor = '#4A148C';
                    this.style.color = '#fff';
                    this.style.borderColor = '#4A148C';
                    
                    carregarCabine(cabine.url);
                });

                headerMenu.appendChild(btn);

                // Carrega a primeira cabine ao abrir
                if (index === 0) btn.click();
            });

            // 4. Inserção no Header
            const modalHeader = document.querySelector('.modal-header');
            const closeBtn = document.querySelector('.close-modal');
            
            if(modalHeader && closeBtn) {
                modalHeader.insertBefore(headerMenu, closeBtn);
                modalHeader.style.display = 'flex';
                modalHeader.style.alignItems = 'center';
            }

            modal.style.display = 'block';
        });
    }

    // ===============================================
    // Lógica para Abrir Modal de TRIBUNAIS (Dinâmico)
    // ===============================================
    if (btnVisuAll) {
        btnVisuAll.addEventListener('click', function(e) {
            e.preventDefault();

            modalTitle.textContent = 'Tribunais';
            modalBody.innerHTML = '';

            const categoriasTribunais = [
                {
                    titulo: "PJE",
                    id: "pje-links",
                    links: [
                        { nome: "Pje MG", url: "https://www.tjmg.jus.br/pje/" },
                        { nome: "PJE TRT3 1° grau", url: "https://pje.trt3.jus.br/" },
                        { nome: "PJE TRT3 2° grau", url: "https://pje.trt3.jus.br/segundograu/login.seam" },
                        { nome: "PJE TJSP", url: "https://pje.tjsp.jus.br/" },
                        { nome: "PJE TJRS", url: "https://pje.tjrs.jus.br/" },
                        { nome: "PJE TJBA", url: "https://pje.tjba.jus.br/" },
                        { nome: "PJE TJMG", url: "https://pje.tjmg.jus.br/" }
                    ]
                },
                {
                    titulo: "EPROC",
                    id: "eproc-links",
                    links: [
                        { nome: "EPROC MG", url: "https://www.tjmg.jus.br/portal-tjmg/processos/eproc/eproc.htm" },
                        { nome: "EPROC TJSP", url: "https://eproc.tjsp.jus.br/" },
                        { nome: "EPROC TJRS", url: "https://eproc.tjrs.jus.br/" },
                        { nome: "EPROC TJBA", url: "https://eproc.tjba.jus.br/" }
                    ]
                },
                {
                    titulo: "Outros",
                    id: "outros-links",
                    links: [
                        { nome: "Jusbrasil", url: "https://www.jusbrasil.com.br/" },
                        { nome: "Conjur", url: "https://www.conjur.com.br/" },
                        { nome: "STF", url: "https://www.stf.jus.br/portal/principal/principal.asp" },
                        { nome: "STJ", url: "https://www.stj.jus.br/sites/portalp/Paginas/In%C3%ADcio.aspx" }
                    ]
                }
            ];

            const divTribunaisAll = document.createElement('div');
            divTribunaisAll.classList.add('tribunaisALL');

            categoriasTribunais.forEach(categoria => {
                const divCategoria = document.createElement('div');
                divCategoria.id = categoria.id;

                const h4 = document.createElement('h4');
                h4.classList.add('title-trib');
                h4.textContent = categoria.titulo;
                divCategoria.appendChild(h4);

                const ul = document.createElement('ul');

                categoria.links.forEach(linkItem => {
                    const li = document.createElement('li');
                    const a = document.createElement('a');
                    
                    a.href = linkItem.url;
                    a.target = "_blank";
                    a.textContent = linkItem.nome;

                    li.appendChild(a);
                    ul.appendChild(li);
                });

                divCategoria.appendChild(ul);
                divTribunaisAll.appendChild(divCategoria);
            });

            modalBody.appendChild(divTribunaisAll);
            modal.style.display = 'block';
        });
    }
    
    // ==========================================
    // Lógica Comum de Fechamento
    // ==========================================
    
    if (spanClose) {
        spanClose.addEventListener('click', closeModal);
    }

    window.addEventListener('click', function(event) {
        if (event.target == modal) {
            closeModal();
        }
    });

    // Exemplo da limpeza necessária no closeModal:
function closeModal() {
        if (modal) {
            modal.style.display = 'none';
            modalBody.innerHTML = ''; 
            
            // Remove menu de SALAS se existir
            const navSalas = document.getElementById('header-nav-salas');
            if (navSalas) navSalas.remove();

            // Remove menu de CABINES se existir (NOVO)
            const navCabines = document.getElementById('header-nav-cabines');
            if (navCabines) navCabines.remove();
        }
    }

    // --- Data do dia (Header) ---
    const dataElement = document.getElementById('data-dia');
    if(dataElement) {
        const hoje = new Date();
        const opcoes = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dataElement.textContent = hoje.toLocaleDateString('pt-BR', opcoes);
    }
});