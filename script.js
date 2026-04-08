// 1. Initialisation du panier
let cart = [];
// On récupère les données enregistrées par l'admin via la clé 'menuUAuben'
let menuData = JSON.parse(localStorage.getItem('menuUAuben')) || [];

function chargerMenuClient() {
    // IDs des listes <ul> dans ton test.html
    const listes = {
        africain: document.getElementById('list-africain'),
        occidental: document.getElementById('list-occidental'),
        dessert: document.getElementById('list-dessert'),
        boisson: document.getElementById('list-boisson'),
        grignoter: document.getElementById('list-grignoter')
    };

    // On vide les listes pour éviter les doublons
    Object.values(listes).forEach(ul => { if (ul) ul.innerHTML = ""; });

    menuData.forEach(plat => {
        const estFini = !plat.disponible;
        
        const html = `
            <li class="menu-item" style="display: flex; align-items: center; justify-content: space-between; background: white; margin-bottom: 12px; padding: 12px; border-radius: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); ${estFini ? 'opacity: 0.7;' : ''}">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <img src="${plat.image}" alt="${plat.nom}" style="width: 70px; height: 70px; object-fit: cover; border-radius: 10px; ${estFini ? 'filter: grayscale(1);' : ''}" onerror="this.src='https://via.placeholder.com/70'">
                    <div>
                        <span style="display: block; font-weight: bold; font-size: 1.1em;">${plat.nom}</span>
                        <span style="color: #27ae60; font-weight: bold;">${plat.prix} FCFA</span>
                        ${estFini ? '<span style="display: block; color: #e74c3c; font-size: 0.8em; font-weight: bold;">⚠️ ÉPUISÉ</span>' : ''}
                    </div>
                </div>
                <button class="add-btn" 
                    ${estFini ? 'disabled' : ''} 
                    onclick="addToCart('${plat.nom.replace(/'/g, "\\'")}', ${plat.prix})"
                    style="background: ${estFini ? '#ccc' : '#2d3d76'}; color: white; border: none; padding: 10px 15px; border-radius: 8px; cursor: ${estFini ? 'not-allowed' : 'pointer'};">
                    ${estFini ? 'Fini' : 'Ajouter +'}
                </button>
            </li>`;

        // On injecte le HTML dans la bonne catégorie
        if (listes[plat.categorie]) {
            listes[plat.categorie].innerHTML += html;
        }
    });
}

// --- GESTION DU PANIER & WHATSAPP ---
let panier = [];

function addToCart(nom, prix) {
    panier.push({ nom, prix });
    updateCartDisplay();
}

function updateCartDisplay() {
    const listElement = document.getElementById('cart-items-list');
    const totalElement = document.getElementById('final-total');
    const countElement = document.getElementById('final-count');
    
    if (!listElement) return;

    listElement.innerHTML = "";
    let total = 0;

    panier.forEach((item, index) => {
        total += item.prix;
        listElement.innerHTML += `<li style="display:flex; justify-content:space-between; padding:5px 0; border-bottom:1px dashed #eee;">${item.nom} <span>${item.prix}f <button onclick="removeFromCart(${index})" style="color:red; background:none; border:none; cursor:pointer;">[x]</button></span></li>`;
    });

    if (panier.length === 0) listElement.innerHTML = '<li>Votre panier est vide</li>';
    totalElement.innerText = total;
    countElement.innerText = panier.length;
}

function removeFromCart(index) {
    panier.splice(index, 1);
    updateCartDisplay();
}

document.getElementById('whatsapp-order-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    if (panier.length === 0) return alert("Panier vide !");

    const nom = document.getElementById('cust-name').value;
    const quartier = document.getElementById('cust-district').value;
    const precision = document.getElementById('cust-precision').value;
    
    let msg = `*COMMANDE RESTAURANT U-AUBEN BOBO*%0A👤 Client: ${nom}%0A📍 Quartier: ${quartier}%0A🏠 Détails: ${precision}%0A🍴 Articles:%0A`;
    panier.forEach(it => msg += `- ${it.nom} (${it.prix}f)%0A`);
    msg += `%0A*TOTAL: ${document.getElementById('final-total').innerText} FCFA*`;
    
    window.open(`https://wa.me/22655726838?text=${msg}`, '_blank');
});

// Charger le menu au démarrage
window.addEventListener('load', chargerMenuClient);

document.addEventListener("DOMContentLoaded", () => {
    // Animation au scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('show');
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section').forEach(section => observer.observe(section));

    // Scroll fluide bouton découvrir
    const discoverBtn = document.getElementById('discover-btn');
    if(discoverBtn) {
        discoverBtn.onclick = () => document.querySelector('#about').scrollIntoView({ behavior: 'smooth' });
    }

    // Gestion de l'envoi WhatsApp
    const orderForm = document.getElementById('whatsapp-order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (cart.length === 0) return alert("Votre panier est vide !");

            const name = document.getElementById('cust-name').value;
            const phone = document.getElementById('cust-phone').value;
            const district = document.getElementById('cust-district').value;
            const precision = document.getElementById('cust-precision').value;

            // REGROUPEMENT pour WhatsApp
            let listePlats = "";
            let totalFinal = 0;
            const summary = {};
            
            cart.forEach(item => {
                summary[item.name] = (summary[item.name] || 0) + 1;
                totalFinal += item.price;
            });

            for (const [nom, qty] of Object.entries(summary)) {
                listePlats += `%0A- ${qty} x ${nom}`;
            }

            const message = `*NOUVELLE COMMANDE restaurantU-Auben-Bobo*%0A--------------------------%0A👤 *Client :* ${name}%0A📞 *Tél :* ${phone}%0A📍 *Quartier :* ${district}%0A🏠 *Détails :* ${precision}%0A--------------------------%0A🍱 *Articles :*${listePlats}%0A%0A💰 *TOTAL : ${totalFinal} FCFA*`;

            window.open(`https://wa.me/22655726838?text=${message}`, '_blank');
        });
    }
});

// 2. AJOUT AU PANIER (Prix Unique)
function addToCart(name, price) {
    cart.push({ name: name, price: price });
    updateBill();
}

// 3. AJOUT AU PANIER (Prix Multiples via Select)
function addWithPrice(baseName, selectId) {
    const select = document.getElementById(selectId);
    const price = parseInt(select.value);
    const model = select.options[select.selectedIndex].text.split(' (')[0];
    addToCart(`${baseName} (${model})`, price);
}

// 4. MISE À JOUR VISUELLE (Regroupement)
function updateBill() {
    const list = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('final-total');
    const countEl = document.getElementById('final-count');
    
    if (!list) return;
    list.innerHTML = "";
    let totalSomme = 0;

    // Regroupement par nom pour l'affichage
    const summary = {};
    cart.forEach(item => {
        totalSomme += item.price;
        if (!summary[item.name]) {
            summary[item.name] = { qty: 1, total: item.price };
        } else {
            summary[item.name].qty++;
            summary[item.name].total += item.price;
        }
    });

    for (const [name, data] of Object.entries(summary)) {
        const li = document.createElement("li");
        li.innerHTML = `<span><strong>${data.qty}x</strong> ${name}</span> <span>${data.total}f</span>`;
        list.appendChild(li);
    }

    if(totalEl) totalEl.innerText = totalSomme;
    if(countEl) countEl.innerText = cart.length;
}