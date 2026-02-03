// Configuração da API
const API_URL = '/api';

// Estado da aplicação
let isAdmin = false;
let currentUser = null;
let marketingData = []; // Store fetched data

// Verificar autenticação ao carregar a página
document.addEventListener('DOMContentLoaded', async () => {
    setupLoginModal();
    await checkAuth();
    await loadMarketingContent();
});

// Resize listener for responsive carousel
window.addEventListener('resize', () => {
    renderCarousel();
});

// Verificar se o usuário está autenticado
async function checkAuth() {
    try {
        const response = await fetch(`${API_URL}/check-auth`, {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (data.authenticated) {
            isAdmin = true;
            currentUser = data.username;
            showAdminControls();
        }
    } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
    }
}

// Configurar modal de login (clique discreto no título)
function setupLoginModal() {
    const titleElement = document.querySelector('.title-intranet h2');
    
    // Criar modal de login
    const loginModal = document.createElement('div');
    loginModal.id = 'login-modal';
    loginModal.className = 'modal-overlay';
    loginModal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h3>Login Administrativo</h3>
                <span class="close-modal">&times;</span>
            </div>
            <div style="padding: 20px;">
                <form id="login-form">
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: 600;">Usuário:</label>
                        <input type="text" id="login-username" required 
                               style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px;">
                    </div>
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: 600;">Senha:</label>
                        <input type="password" id="login-password" required
                               style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px;">
                    </div>
                    <div id="login-error" style="color: red; margin-bottom: 10px; display: none;"></div>
                    <button type="submit" style="width: 100%; padding: 12px; background: var(--primary-color); 
                            color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">
                        Entrar
                    </button>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(loginModal);

    // Evento de clique no título (3 cliques rápidos)
    let clickCount = 0;
    let clickTimer = null;
    
    titleElement.addEventListener('click', () => {
        clickCount++;
        
        if (clickCount === 1) {
            clickTimer = setTimeout(() => {
                clickCount = 0;
            }, 800);
        }
        
        if (clickCount === 3) {
            clearTimeout(clickTimer);
            clickCount = 0;
            
            if (!isAdmin) {
                loginModal.style.display = 'block';
            } else {
                if (confirm(`Você está logado como ${currentUser}. Deseja fazer logout?`)) {
                    logout();
                }
            }
        }
    });

    // Fechar modal
    loginModal.querySelector('.close-modal').addEventListener('click', () => {
        loginModal.style.display = 'none';
        document.getElementById('login-form').reset();
        document.getElementById('login-error').style.display = 'none';
    });

    // Submit do formulário
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleLogin();
    });
}

// Processar login
async function handleLogin() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            isAdmin = true;
            currentUser = data.username;
            document.getElementById('login-modal').style.display = 'none';
            document.getElementById('login-form').reset();
            errorDiv.style.display = 'none';
            showAdminControls();
            alert('Login realizado com sucesso!');
        } else {
            errorDiv.textContent = data.error || 'Erro ao fazer login';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'Erro de conexão com o servidor';
        errorDiv.style.display = 'block';
    }
}

// Logout
async function logout() {
    try {
        await fetch(`${API_URL}/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        
        isAdmin = false;
        currentUser = null;
        hideAdminControls();
        alert('Logout realizado com sucesso!');
        location.reload();
    } catch (error) {
        console.error('Erro ao fazer logout:', error);
    }
}

// Carregar conteúdo de marketing
async function loadMarketingContent() {
    try {
        const response = await fetch(`${API_URL}/marketing-content`);
        marketingData = await response.json();
        renderCarousel();
    } catch (error) {
        console.error('Erro ao carregar conteúdo:', error);
    }
}

function renderCarousel() {
    const container = document.querySelector('.mkt-body');
    const section = document.querySelector('section.mkt');
    
    // Limpar controles antigos se existirem
    const oldAdminAdd = document.getElementById('admin-add-card');
    if (oldAdminAdd) oldAdminAdd.remove();
    
    if (isAdmin) {
        const addBtn = document.createElement('button');
        addBtn.id = 'admin-add-card';
        addBtn.className = 'admin-btn-add';
        addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Adicionar Card';
        addBtn.onclick = () => addNewCard();
        section.parentNode.insertBefore(addBtn, section);
    }

    container.innerHTML = '';
    
    if (marketingData.length === 0) return;

    // Determine items per slide
    const itemsPerSlide = getItemsPerSlide();
    
    // Chunk data
    const chunks = [];
    for (let i = 0; i < marketingData.length; i += itemsPerSlide) {
        chunks.push(marketingData.slice(i, i + itemsPerSlide));
    }

    // Build Carousel
    const carouselId = 'marketingCarousel';
    const carouselDiv = document.createElement('div');
    carouselDiv.id = carouselId;
    carouselDiv.className = 'carousel slide';
    carouselDiv.setAttribute('data-bs-ride', 'carousel');
    carouselDiv.setAttribute('data-bs-interval', '10000');
    
    const carouselInner = document.createElement('div');
    carouselInner.className = 'carousel-inner';

    chunks.forEach((chunk, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = `carousel-item ${index === 0 ? 'active' : ''}`;
        
        const rowDiv = document.createElement('div');
        rowDiv.className = 'd-flex justify-content-start';
        rowDiv.style.gap = '20px';
        
        chunk.forEach(content => {
            const contentDiv = document.createElement('div');
            contentDiv.className = 'mkt-content';
            
            // Calculate width based on items per slide to ensure consistent sizing
            // Subtract gap space: (itemsPerSlide - 1) * gap / itemsPerSlide
            const gap = 20;
            const widthPercentage = `calc((100% - ${(itemsPerSlide - 1) * gap}px) / ${itemsPerSlide})`;
            
            contentDiv.style.flex = `0 0 ${widthPercentage}`;
            contentDiv.style.maxWidth = widthPercentage; // Ensure it doesn't grow
            contentDiv.dataset.id = content.id;
            
            // Handle image URL
            const imgUrl = content.image_url.startsWith('/') ? content.image_url : content.image_url;
            
            contentDiv.innerHTML = `
                <div class="mkt-image-container">
                    <img id="img-mkt" src="${imgUrl.startsWith('/') ? window.location.origin + imgUrl : imgUrl}" style="width: 100%; height: 280px; object-fit: cover;">
                </div>
                <h2>${content.title}</h2>
                <div class="mkt-desc-container">
                    <p>${content.description}</p>
                </div>
                ${isAdmin ? `
                    <div class="admin-controls" style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
                        <button onclick="editContent(${content.id})" class="admin-btn">
                            <i class="fa-solid fa-edit"></i> Editar
                        </button>
                        <button onclick="changeImage(${content.id})" class="admin-btn">
                            <i class="fa-solid fa-image"></i> Imagem
                        </button>
                        ${marketingData.length > 3 ? `
                            <button onclick="deleteContent(${content.id})" class="admin-btn delete" style="background: #dc3545;">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                ` : ''}
            `;
            rowDiv.appendChild(contentDiv);
        });
        
        itemDiv.appendChild(rowDiv);
        carouselInner.appendChild(itemDiv);
    });

    carouselDiv.appendChild(carouselInner);

    // Controls
    if (chunks.length > 1) {
        carouselDiv.innerHTML += `
            <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev" style="width: 2%; left: -3%;">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next" style="width: 2%; right: -3%;">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Next</span>
            </button>
        `;
    }

    container.appendChild(carouselDiv);
}

function getItemsPerSlide() {
    if (window.innerWidth <= 767) return 1;
    if (window.innerWidth <= 1566) return 2;
    return 3;
}

// Adicionar novo card
window.addNewCard = async function() {
    if (!confirm('Deseja adicionar um novo card?')) return;
    
    try {
        const response = await fetch(`${API_URL}/marketing-content`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: 'Novo Título',
                description: 'Descrição do novo conteúdo.'
            })
        });
        
        if (response.ok) {
            await loadMarketingContent();
        } else {
            const data = await response.json();
            alert(data.error || 'Erro ao adicionar card');
        }
    } catch (error) {
        alert('Erro de conexão com o servidor');
    }
}

// Excluir card
window.deleteContent = async function(id) {
    if (!confirm('Tem certeza que deseja excluir este card?')) return;
    
    try {
        const response = await fetch(`${API_URL}/marketing-content/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            await loadMarketingContent();
        } else {
            const data = await response.json();
            alert(data.error || 'Erro ao excluir card');
        }
    } catch (error) {
        alert('Erro de conexão com o servidor');
    }
}

// Mostrar controles de admin
function showAdminControls() {
    loadMarketingContent();
    
    // Adicionar indicador de admin no header
    const userProfile = document.querySelector('.user-profile');
    if (!document.getElementById('admin-indicator')) {
        const indicator = document.createElement('span');
        indicator.id = 'admin-indicator';
        indicator.innerHTML = `<i class="fa-solid fa-user-shield"></i> ${currentUser}`;
        indicator.style.cssText = 'color: var(--primary-color); font-weight: 600; margin-right: 10px;';
        userProfile.insertBefore(indicator, userProfile.firstChild);
    }
}

// Esconder controles de admin
function hideAdminControls() {
    const indicator = document.getElementById('admin-indicator');
    if (indicator) indicator.remove();
    loadMarketingContent();
}

// Editar conteúdo
window.editContent = function(id) {
    const contentDiv = document.querySelector(`[data-id="${id}"]`);
    const title = contentDiv.querySelector('h2').textContent;
    const description = contentDiv.querySelector('p').textContent;

    const modal = document.getElementById('modal-generico');
    const modalTitle = document.getElementById('modal-titulo');
    const modalBody = document.getElementById('modal-body');

    modalTitle.textContent = 'Editar Conteúdo';
    modalBody.innerHTML = `
        <form id="edit-form">
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 600;">Título:</label>
                <input type="text" id="edit-title" value="${title}" required
                       style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px;">
            </div>
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 600;">Descrição:</label>
                <textarea id="edit-description" rows="5" required
                          style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px;">${description}</textarea>
            </div>
            <button type="submit" style="padding: 10px 20px; background: var(--primary-color); 
                    color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">
                Salvar Alterações
            </button>
        </form>
    `;

    modal.style.display = 'block';

    document.getElementById('edit-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveContent(id);
    });
}

// Salvar conteúdo editado
async function saveContent(id) {
    const title = document.getElementById('edit-title').value;
    const description = document.getElementById('edit-description').value;

    try {
        const response = await fetch(`${API_URL}/marketing-content/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ title, description })
        });

        const data = await response.json();

        if (response.ok) {
            document.getElementById('modal-generico').style.display = 'none';
            await loadMarketingContent();
            alert('Conteúdo atualizado com sucesso!');
        } else {
            alert(data.error || 'Erro ao atualizar conteúdo');
        }
    } catch (error) {
        alert('Erro de conexão com o servidor');
    }
}

// Trocar imagem
window.changeImage = function(id) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch(`${API_URL}/upload-image/${id}`, {
                method: 'POST',
                credentials: 'include',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                await loadMarketingContent();
                alert('Imagem atualizada com sucesso!');
            } else {
                alert(data.error || 'Erro ao atualizar imagem');
            }
        } catch (error) {
            alert('Erro de conexão com o servidor');
        }
    });

    input.click();
}

// Fechar modal genérico
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('close-modal')) {
        e.target.closest('.modal-overlay').style.display = 'none';
    }
});
