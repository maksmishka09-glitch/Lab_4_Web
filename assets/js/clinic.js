/* ЛР4, вариант 5. Туров Максим Викторович, ИВТ-3.
   Mobilekit отвечает за слайдер, stories, Bootstrap-модальные окна и таймер.
   Этот небольшой модуль реализует учебную корзину и установку на desktop. */
const money = n => n.toLocaleString('ru-RU')+' ₽';
const byId = id => PRODUCTS.find(p=>p.id===id);
const read = (key,fallback) => {try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}};
const write = (key,value) => localStorage.setItem(key,JSON.stringify(value));
let cart = read('vetclinic-cart',{});
function saveCart(){write('vetclinic-cart',cart);updateBadges();renderCart();renderCheckout();}
function updateBadges(){document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=Object.values(cart).reduce((a,b)=>a+b,0));}
function total(){return Object.entries(cart).reduce((sum,[id,q])=>sum+(byId(id)?.price||0)*q,0)}
function notify(text){document.querySelector('.clinic-notice')?.remove();const n=document.createElement('div');n.className='clinic-notice';n.setAttribute('role','status');n.textContent=text;document.body.append(n);setTimeout(()=>n.remove(),2500)}
function image(p,cls=''){return '<div role="img" aria-label="'+p.name+'" class="photo photo--'+p.pic+' '+cls+'"></div>'}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-add],[data-increment],[data-decrement],[data-remove]');if(!b)return;
 const id=b.dataset.add||b.dataset.increment||b.dataset.decrement||b.dataset.remove;if(!byId(id))return;
 if(b.dataset.remove) delete cart[id];
 else if(b.dataset.decrement){cart[id]=(cart[id]||1)-1;if(cart[id]<=0)delete cart[id]}
 else {cart[id]=Math.min(99,(cart[id]||0)+1);if(b.dataset.add)notify('Добавлено в корзину')}
 saveCart();
});
function renderCart(){const el=document.querySelector('#cart-items');if(!el)return;
 const entries=Object.entries(cart).filter(([id])=>byId(id));
 el.innerHTML=entries.length?entries.map(([id,q])=>{const p=byId(id);return `<article class="cart-item">${image(p,'cart-item__photo')}<div><a class="cart-item__name" href="product.html?id=${id}">${p.name}</a><div class="cart-item__controls"><button data-decrement="${id}" aria-label="Уменьшить количество">−</button><span>${q}</span><button data-increment="${id}" aria-label="Увеличить количество">+</button></div></div><div><strong>${money(p.price*q)}</strong><button class="cart-item__remove" data-remove="${id}">Удалить</button></div></article>`}).join(''):'<div class="empty-state"><h2>Корзина пока пуста</h2><p>Выберите товары или услуги.</p><a href="catalog.html" class="btn clinic-button">В каталог</a></div>';
 document.querySelector('#cart-summary').innerHTML=`<h2>Ваш заказ</h2><div class="order-summary__total"><span>Итого</span><span>${money(total())}</span></div>${entries.length?'<a class="btn clinic-button w-100" href="checkout.html">Оформить заказ</a>':'<button class="btn clinic-button w-100" disabled>Оформить заказ</button>'}`;
}
function renderCheckout(){const el=document.querySelector('#checkout-summary');if(!el)return;el.innerHTML='<h2>Состав заказа</h2>'+Object.entries(cart).filter(([id])=>byId(id)).map(([id,q])=>`<div class="order-summary__line"><span>${byId(id).name} × ${q}</span><strong>${money(byId(id).price*q)}</strong></div>`).join('')+`<div class="order-summary__total"><span>Итого</span><span>${money(total())}</span></div>`;document.querySelector('#order-submit').disabled=total()===0;}
const params=new URLSearchParams(location.search);
const detail=document.querySelector('#product-detail');if(detail){const p=byId(params.get('id'))||PRODUCTS[0];detail.innerHTML=`<article class="product-detail">${image(p,'product-detail__photo')}<div class="product-detail__content"><span class="hero__eyebrow">${p.category} · ${p.unit}</span><h1>${p.name}</h1><p>${p.desc}</p><div class="product-detail__price">${money(p.price)}</div><button type="button" data-add="${p.id}" class="btn clinic-button">Добавить в корзину</button> <a href="cart.html" class="btn clinic-button clinic-button--outline">Корзина</a></div></article>`}
const grid=document.querySelector('#catalog-grid');
if(grid){const buttons=[...document.querySelectorAll('[data-filter]')];let category=params.get('category')||'Все';if(!buttons.some(b=>b.dataset.filter===category))category='Все';
 const search=document.querySelector('#catalog-search');function filter(){let count=0;grid.querySelectorAll('[data-category]').forEach(c=>{const visible=(category==='Все'||c.dataset.category===category)&&c.dataset.name.includes(search.value.toLowerCase().trim());c.hidden=!visible;if(visible)count++});buttons.forEach(b=>{b.classList.toggle('filter-button--active',b.dataset.filter===category);b.setAttribute('aria-pressed',b.dataset.filter===category)});document.querySelector('#catalog-empty').hidden=count!==0}
 buttons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;filter()}));search.addEventListener('input',filter);filter();
}
document.querySelectorAll('[data-feedback]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const messages=read('vetclinic-feedback',[]);messages.push(Object.fromEntries(new FormData(f)));write('vetclinic-feedback',messages);f.reset();f.querySelector('[role=status]').textContent='Сообщение сохранено в браузере (учебный режим).'}));
const checkout=document.querySelector('#checkout-form');if(checkout){const delivery=document.querySelector('#delivery');const address=document.querySelector('#address');delivery.addEventListener('change',()=>{const on=delivery.selectedIndex===1;document.querySelector('#address-wrap').hidden=!on;address.required=on});checkout.addEventListener('submit',e=>{e.preventDefault();if(!total())return;const orders=read('vetclinic-orders',[]);const number=Date.now().toString().slice(-7);orders.push({number,details:Object.fromEntries(new FormData(checkout)),items:{...cart},total:total()});write('vetclinic-orders',orders);cart={};saveCart();checkout.reset();delivery.dispatchEvent(new Event('change'));document.querySelector('#order-status').textContent='Заказ №'+number+' сохранён в браузере. Реальный заказ не отправлен.';});}
updateBadges();renderCart();renderCheckout();
// PWA installation: a real native prompt when supported, otherwise browser instructions.
let deferredPrompt=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const installModal=new bootstrap.Modal(document.querySelector('#install-modal'));
const confirmInstall=document.querySelector('#install-confirm');
function openInstall(){if(isStandalone()){notify('Приложение уже установлено');return}installModal.show()}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;confirmInstall.textContent='Установить приложение'});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;installModal.hide();notify('Приложение установлено')});
document.querySelector('#install-button').addEventListener('click',openInstall);
confirmInstall.addEventListener('click',async()=>{if(deferredPrompt){const prompt=deferredPrompt;deferredPrompt=null;installModal.hide();await prompt.prompt();await prompt.userChoice;}else{document.querySelector('#install-help').textContent='В Chrome/Edge: ⋮ → «Установить приложение» (если доступно). На iPhone: Safari → «Поделиться» → «На экран Домой».';confirmInstall.textContent='Понятно';confirmInstall.setAttribute('data-bs-dismiss','modal');}});
if(location.pathname.endsWith('/index.html')||location.pathname.endsWith('/')){if(!isStandalone()&&!localStorage.getItem('vetclinic-install-seen')){localStorage.setItem('vetclinic-install-seen','1');setTimeout(openInstall,1500)}}
