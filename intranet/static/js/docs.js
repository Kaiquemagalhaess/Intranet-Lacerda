document.addEventListener('DOMContentLoaded', function() {

    // --- 1. Dados dos Documentos (Edite aqui para adicionar novos) ---
    const listaDocumentos = [
        {
            titulo: "POPs e Termos",
            links: [
                { nome: "Configurar assinatura outlook", url: "/static/arquivos/Assinatura_outlook.pdf" },
            ]
        },
        {
            titulo: "Modelos",
            links: [
                { nome: "Modelos GPTW", url: "/static/arquivos/Materiais GPTW.zip" },      
            ]
        },
    ];

    // --- 2. Seleção de Elementos ---
    const btnDocs = document.getElementById('btn-docs');
    const modalDocs = document.getElementById('modal-docs');
    const btnCloseDocs = document.getElementById('close-modal-docs'); // O novo botão X
    const docsContainer = document.getElementById('docs-container');

    // Elementos do Modal de Preview
    const modalPreview = document.getElementById('modal-preview');
    const btnClosePreview = document.getElementById('close-modal-preview');
    const previewContainer = document.getElementById('preview-container');
    const previewTitle = document.getElementById('preview-title');

    // --- 3. Função para gerar o HTML dinamicamente ---
    function renderizarDocumentos() {
        // Limpa o container para não duplicar se a função for chamada 2x
        docsContainer.innerHTML = '';

        listaDocumentos.forEach(categoria => {
            // Cria a coluna
            const colunaDiv = document.createElement('div');
            colunaDiv.classList.add('docs-column');

            // Cria o título da coluna
            const tituloH4 = document.createElement('h4');
            tituloH4.classList.add('column-title');
            tituloH4.textContent = categoria.titulo;
            colunaDiv.appendChild(tituloH4);

            // Cria a lista UL
            const listaUl = document.createElement('ul');
            listaUl.classList.add('docs-list');

            // Cria os itens da lista LI e A
            categoria.links.forEach(doc => {
                const li = document.createElement('li');
                
                // Nome do documento (clicável para preview)
                const docName = document.createElement('span');
                docName.className = 'doc-link';
                docName.textContent = doc.nome;
                docName.onclick = () => openPreview(doc);

                // Container de Ações
                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'doc-actions';

                // Botão de Preview
                const btnPreview = document.createElement('button');
                btnPreview.className = 'btn-doc-action';
                btnPreview.title = 'Visualizar';
                btnPreview.innerHTML = '<i class="fa-solid fa-eye"></i>';
                btnPreview.onclick = (e) => {
                    e.stopPropagation(); // Evita conflitos
                    openPreview(doc);
                };

                // Botão de Download
                const btnDownload = document.createElement('a');
                btnDownload.className = 'btn-doc-action download';
                btnDownload.title = 'Baixar';
                btnDownload.innerHTML = '<i class="fa-solid fa-download"></i>';
                btnDownload.href = doc.url;
                btnDownload.download = ''; // Força download se possível
                if(doc.url !== '#') {
                    btnDownload.target = "_blank"; 
                }

                actionsDiv.appendChild(btnPreview);
                actionsDiv.appendChild(btnDownload);

                li.appendChild(docName);
                li.appendChild(actionsDiv);
                listaUl.appendChild(li);
            });

            colunaDiv.appendChild(listaUl);
            
            // Adiciona a coluna completa ao container do modal
            docsContainer.appendChild(colunaDiv);
        });
    }

    // --- Função de Preview ---
    async function openPreview(doc) {
        previewTitle.textContent = doc.nome;
        previewContainer.innerHTML = ''; // Limpa conteúdo anterior

        const extension = doc.url.split('.').pop().toLowerCase();
        
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) {
            const img = document.createElement('img');
            img.src = doc.url;
            img.style.maxWidth = '100%';
            img.style.maxHeight = '100%';
            img.style.objectFit = 'contain';
            img.style.borderRadius = '8px';
            img.style.boxShadow = '0 4px 10px rgba(0,0,0,0.1)';
            previewContainer.appendChild(img);
        } else if (extension === 'pdf') {
            const iframe = document.createElement('iframe');
            iframe.src = doc.url;
            iframe.style.width = '100%';
            iframe.style.height = '100%';
            iframe.style.border = 'none';
            iframe.style.borderRadius = '8px';
            previewContainer.appendChild(iframe);
        } else if (extension === 'zip') {
            // Loader
            previewContainer.innerHTML = `
                <div style="text-align: center;">
                    <i class="fa-solid fa-spinner fa-spin" style="font-size: 3rem; color: var(--primary-color);"></i>
                    <p style="margin-top: 15px; color: #666;">Carregando conteúdo do arquivo...</p>
                </div>
            `;

            try {
                // Busca o arquivo ZIP
                const response = await fetch(doc.url);
                if (!response.ok) throw new Error('Erro ao baixar o arquivo');
                const blob = await response.blob();
                
                // Carrega o ZIP usando JSZip
                const zip = await JSZip.loadAsync(blob);
                const files = [];
                
                // Filtra arquivos (ignora pastas e arquivos ocultos do sistema)
                zip.forEach((relativePath, zipEntry) => {
                    if (!zipEntry.dir && !relativePath.startsWith('__MACOSX') && !relativePath.split('/').pop().startsWith('.')) {
                        files.push(zipEntry);
                    }
                });

                if (files.length === 0) {
                    previewContainer.innerHTML = '<p style="text-align: center; color: #666;">O arquivo ZIP está vazio.</p>';
                    return;
                }

                // Verifica se há imagens no ZIP
                const imageFiles = files.filter(f => {
                    const ext = f.name.split('.').pop().toLowerCase();
                    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
                });

                if (imageFiles.length > 0) {
                    // Renderiza Galeria de Imagens
                    const gallery = document.createElement('div');
                    gallery.className = 'zip-gallery';

                    for (const file of imageFiles) {
                        const item = document.createElement('div');
                        item.className = 'zip-item';
                        item.title = "Clique para ampliar";
                        
                        const img = document.createElement('img');
                        // Placeholder enquanto carrega
                        img.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSIjZjhmOWZhIj48cmVjdCB3aWR0PSIxMDAlIiBoZWlnaHQ9IjEwMCUiIC8+PC9zdmc+'; 
                        
                        const name = document.createElement('div');
                        name.className = 'zip-item-name';
                        // Pega apenas o nome do arquivo, sem o caminho completo
                        name.textContent = file.name.split('/').pop();

                        item.appendChild(img);
                        item.appendChild(name);
                        gallery.appendChild(item);

                        // Carrega a imagem do ZIP em base64
                        file.async('base64').then(b64 => {
                            const ext = file.name.split('.').pop().toLowerCase();
                            // Correção para mime type jpg
                            let mime = ext === 'jpg' ? 'jpeg' : ext;
                            const imgSrc = `data:image/${mime};base64,${b64}`;
                            img.src = imgSrc;
                            
                            // Adiciona clique para ver imagem grande
                            item.onclick = () => {
                                const largeImg = document.createElement('img');
                                largeImg.src = imgSrc;
                                largeImg.style.maxWidth = '100%';
                                largeImg.style.maxHeight = '100%';
                                largeImg.style.objectFit = 'contain';
                                largeImg.style.borderRadius = '8px';
                                
                                previewContainer.innerHTML = '';
                                
                                // Botão Voltar
                                const backBtn = document.createElement('button');
                                backBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Voltar para Galeria';
                                backBtn.style.position = 'absolute';
                                backBtn.style.top = '20px';
                                backBtn.style.left = '20px';
                                backBtn.style.zIndex = '10';
                                backBtn.style.background = 'white';
                                backBtn.style.border = 'none';
                                backBtn.style.padding = '8px 15px';
                                backBtn.style.borderRadius = '50px';
                                backBtn.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
                                backBtn.style.cursor = 'pointer';
                                backBtn.style.fontWeight = '500';
                                backBtn.onclick = () => openPreview(doc); // Recarrega a visualização do ZIP
                                
                                previewContainer.appendChild(backBtn);
                                previewContainer.appendChild(largeImg);
                            };
                        });
                    }
                    previewContainer.innerHTML = '';
                    previewContainer.appendChild(gallery);

                } else {
                    // Lista simples para arquivos que não são imagens
                    const list = document.createElement('div');
                    list.className = 'zip-file-list';
                    
                    files.forEach(file => {
                        const item = document.createElement('div');
                        item.className = 'zip-file-item';
                        item.innerHTML = `
                            <i class="fa-solid fa-file zip-file-icon"></i>
                            <span>${file.name}</span>
                        `;
                        list.appendChild(item);
                    });
                    
                    previewContainer.innerHTML = '';
                    previewContainer.appendChild(list);
                }

            } catch (err) {
                console.error(err);
                previewContainer.innerHTML = `
                    <div style="text-align: center; padding: 20px;">
                        <i class="fa-solid fa-triangle-exclamation" style="font-size: 3rem; color: #ffc107; margin-bottom: 20px;"></i>
                        <p style="margin-top: 15px;">Não foi possível visualizar o conteúdo deste arquivo.</p>
                        <small style="color: #666;">${err.message}</small>
                        <br><br>
                        <a href="${doc.url}" download target="_blank" class="admin-btn-add" 
                           style="display: inline-block; text-decoration: none; background: var(--primary-color); color: white; padding: 10px 20px; border-radius: 6px;">
                            <i class="fa-solid fa-download"></i> Baixar Arquivo
                        </a>
                    </div>
                `;
            }

        } else {
            // Fallback para arquivos não visualizáveis
            previewContainer.innerHTML = `
                <div style="text-align: center; padding: 20px;">
                    <i class="fa-solid fa-file-circle-xmark" style="font-size: 4rem; color: #ccc; margin-bottom: 20px;"></i>
                    <p style="font-size: 1.1rem; margin-bottom: 20px;">Visualização não disponível para este formato (.${extension}).</p>
                    <a href="${doc.url}" download target="_blank" class="admin-btn-add" 
                       style="display: inline-block; text-decoration: none; background: var(--primary-color); color: white; padding: 10px 20px; border-radius: 6px;">
                        <i class="fa-solid fa-download"></i> Baixar Arquivo
                    </a>
                </div>
            `;
        }
        
        modalPreview.style.display = 'flex';
    }

    // --- 4. Eventos de Abrir e Fechar ---

    if (btnDocs) {
        btnDocs.addEventListener('click', function() {
            renderizarDocumentos(); // Gera o conteúdo ao abrir
            modalDocs.style.display = 'flex';
        });
    }

    if (btnCloseDocs) {
        btnCloseDocs.addEventListener('click', function() {
            modalDocs.style.display = 'none';
        });
    }

    if (btnClosePreview) {
        btnClosePreview.addEventListener('click', function() {
            modalPreview.style.display = 'none';
        });
    }

    // Fecha se clicar fora do conteúdo
    window.addEventListener('click', function(event) {
        if (event.target === modalDocs) {
            modalDocs.style.display = 'none';
        }
        if (event.target === modalPreview) {
            modalPreview.style.display = 'none';
        }
    });

});