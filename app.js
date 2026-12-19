/* BK Exchange — ứng dụng tĩnh, không có kết nối mạng hay giao dịch thật. */
(() => {
  'use strict';

  const DATA = window.BK_DATA;
  const STORAGE_KEY = 'bk-exchange-demo-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
  const dialog = $('#app-dialog');
  const sidebarScroller = $('#sidebar-scroll-area');
  const sidebarThumb = $('#sidebar-scroll-thumb');
  const dialogContent = $('#dialog-content');
  let dialogScrollbars = [];
  const customSelects = new Map();
  let activeSelect = null;
  const filters = { search: '', category: 'all', condition: 'all', type: 'all', sort: 'newest' };
  let view = 'explore';
  let state = loadState();
  let pendingAction = null;
  let activeResourceId = null;
  let toastTimer;
  let storageWarning = false;

  // Dùng chung tay kéo ngắn, không ray cho trang, menu và các vùng cuộn trong dialog.
  function createCompactScrollbar(scroller, thumb, inset = 24) {
    scroller.classList.add('compact-scroll-area');
    thumb.classList.add('compact-scroll-thumb');
    const pageScroller = scroller === document.documentElement;
    const scrollTarget = pageScroller ? document : scroller;
    let frame;
    let stopDrag = () => {};
    const update = () => {
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      thumb.hidden = maxScroll <= 1 || scroller.clientHeight === 0;
      const thumbHeight = Math.min(44, Math.max(20, scroller.clientHeight / 4));
      thumb.style.height = `${thumbHeight}px`;
      const travel = Math.max(0, scroller.clientHeight - inset * 2 - thumbHeight);
      const progress = maxScroll > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / maxScroll)) : 0;
      thumb.style.transform = `translateY(${progress * travel}px)`;
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const startDrag = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      stopDrag();
      const startY = event.clientY;
      const startScroll = scroller.scrollTop;
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const travel = Math.max(1, scroller.clientHeight - inset * 2 - thumb.offsetHeight);
      thumb.setPointerCapture(event.pointerId);
      const drag = (move) => {
        scroller.scrollTop = startScroll + (move.clientY - startY) * maxScroll / travel;
      };
      stopDrag = () => {
        thumb.removeEventListener('pointermove', drag);
        thumb.removeEventListener('lostpointercapture', stopDrag);
      };
      thumb.addEventListener('pointermove', drag);
      thumb.addEventListener('lostpointercapture', stopDrag);
    };
    scrollTarget.addEventListener('scroll', schedule, { passive: true });
    if (pageScroller) window.addEventListener('resize', schedule);
    scroller.addEventListener('input', schedule);
    thumb.addEventListener('pointerdown', startDrag);
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(scroller);
    const mutationObserver = new MutationObserver(schedule);
    mutationObserver.observe(scroller, { childList: true, subtree: true, characterData: true });
    schedule();
    return {
      update: schedule,
      destroy() {
        stopDrag();
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        mutationObserver.disconnect();
        scrollTarget.removeEventListener('scroll', schedule);
        if (pageScroller) window.removeEventListener('resize', schedule);
        scroller.removeEventListener('input', schedule);
        thumb.removeEventListener('pointerdown', startDrag);
      },
    };
  }

  const sidebarScrollbar = createCompactScrollbar(sidebarScroller, sidebarThumb);
  createCompactScrollbar(document.documentElement, $('#page-scroll-thumb'));
  const dialogScrollbar = createCompactScrollbar(dialogContent, $('#dialog-scroll-thumb'));

  function updateSidebarScrollbar() {
    sidebarScrollbar.update();
  }

  function setupDialogScrollbars() {
    dialogContent.querySelectorAll('.chat-thread, textarea').forEach((scroller) => {
      const panel = document.createElement('div');
      panel.className = scroller.matches('textarea') ? 'textarea-scroll-panel' : 'chat-scroll-panel';
      const thumb = document.createElement('div');
      thumb.className = 'compact-scroll-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      thumb.hidden = true;
      scroller.before(panel);
      panel.append(scroller, thumb);
      dialogScrollbars.push(createCompactScrollbar(scroller, thumb, 14));
    });
    dialogScrollbar.update();
  }

  // Giữ select gốc cho FormData, dùng menu riêng để đồng bộ hình thức và bàn phím.
  function enhanceSelects(root = document) {
    customSelects.forEach((control, select) => {
      if (!select.isConnected) { control.destroy(); customSelects.delete(select); }
    });
    root.querySelectorAll('select').forEach((select) => {
      if (!customSelects.has(select)) customSelects.set(select, createSelectControl(select));
      customSelects.get(select).sync();
    });
  }

  function createSelectControl(select) {
    const wrapper = document.createElement('div');
    wrapper.className = `custom-select${select.id === 'sort-select' ? ' sort-select-control' : ''}`;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'select-trigger';
    trigger.id = `${select.id}-trigger`;
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `${select.id}-menu`);
    const label = select.labels?.[0];
    if (select.hasAttribute('aria-label')) trigger.setAttribute('aria-label', select.getAttribute('aria-label'));
    else if (label) {
      label.id ||= `${select.id}-label`;
      trigger.setAttribute('aria-labelledby', label.id);
      label.htmlFor = trigger.id;
    }
    const menu = document.createElement('div');
    menu.className = 'select-menu';
    menu.setAttribute('popover', 'manual');
    menu.innerHTML = `<div class="select-menu-scroll" id="${escapeHTML(select.id)}-menu" role="listbox"></div><div class="compact-scroll-thumb" aria-hidden="true" hidden></div>`;
    const list = $('.select-menu-scroll', menu);
    list.setAttribute('aria-label', trigger.getAttribute('aria-label') || label?.textContent.trim() || 'Lựa chọn');
    select.before(wrapper);
    select.hidden = true;
    wrapper.append(select, trigger, menu);
    const scrollbar = createCompactScrollbar(list, $('.compact-scroll-thumb', menu), 12);
    let highlighted = 0;
    let typeBuffer = '';
    let typeTime = 0;
    const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';
    const options = () => [...select.options];
    const position = () => {
      if (!isOpen()) return;
      const rect = trigger.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, 240), innerWidth - 24);
      const below = innerHeight - rect.bottom - 20;
      const above = rect.top - 20;
      const openAbove = below < 210 && above > below;
      const height = Math.max(64, Math.min(280, (openAbove ? above : below) - 16));
      menu.style.width = `${width}px`;
      list.style.maxHeight = `${height}px`;
      const left = select.id === 'sort-select' ? rect.right - width : rect.left;
      menu.style.left = `${Math.max(12, Math.min(left, innerWidth - width - 12))}px`;
      menu.style.top = `${openAbove ? Math.max(12, rect.top - menu.offsetHeight - 8) : rect.bottom + 8}px`;
      scrollbar.update();
    };
    const highlight = (index) => {
      const items = options();
      highlighted = Math.max(0, Math.min(index, items.length - 1));
      list.querySelectorAll('[role="option"]').forEach((item, i) => item.classList.toggle('highlighted', i === highlighted));
      const target = list.children[highlighted];
      if (target && isOpen()) {
        trigger.setAttribute('aria-activedescendant', target.id);
        target.scrollIntoView({ block: 'nearest' });
      }
    };
    const sync = () => {
      const items = options();
      trigger.disabled = select.disabled;
      trigger.innerHTML = `<span class="select-value">${escapeHTML(items[select.selectedIndex]?.textContent || '')}</span>${icon('chevron', 'select-chevron')}`;
      wrapper.classList.toggle('has-value', select.value !== 'all' && select.id !== 'sort-select');
      list.innerHTML = items.map((option, index) => `<div class="select-option${option.selected ? ' selected' : ''}" id="${escapeHTML(select.id)}-option-${index}" role="option" aria-selected="${option.selected}" data-index="${index}"${option.disabled ? ' aria-disabled="true"' : ''}><span>${escapeHTML(option.textContent)}</span>${icon('check')}</div>`).join('');
      if (isOpen()) { position(); highlight(select.selectedIndex); }
    };
    const close = () => {
      if (isOpen()) menu.hidePopover();
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
      wrapper.classList.remove('open');
      if (activeSelect === control) activeSelect = null;
    };
    const open = () => {
      if (trigger.disabled) return;
      activeSelect?.close();
      activeSelect = control;
      trigger.setAttribute('aria-expanded', 'true');
      wrapper.classList.add('open');
      menu.showPopover();
      position();
      highlight(select.selectedIndex);
    };
    const choose = (index) => {
      if (!options()[index] || options()[index].disabled) return;
      select.selectedIndex = index;
      close();
      sync();
      trigger.focus({ preventScroll: true });
      select.dispatchEvent(new Event('change', { bubbles: true }));
      enhanceSelects();
    };
    trigger.addEventListener('click', () => isOpen() ? close() : open());
    trigger.addEventListener('keydown', (event) => {
      const key = event.key;
      if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape'].includes(key)) {
        if (key === 'Escape' && !isOpen()) return;
        event.preventDefault();
        event.stopPropagation();
        if (key === 'Escape') return close();
        if (key === 'Enter' || key === ' ') return isOpen() ? choose(highlighted) : open();
        const wasOpen = isOpen();
        if (!wasOpen) open();
        if (key === 'Home') highlight(0);
        else if (key === 'End') highlight(options().length - 1);
        else if (wasOpen) highlight(highlighted + (key === 'ArrowDown' ? 1 : -1));
      } else if (key === 'Tab') close();
      else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        typeBuffer = Date.now() - typeTime > 700 ? key : typeBuffer + key;
        typeTime = Date.now();
        const index = options().findIndex((option) => option.textContent.toLocaleLowerCase('vi').startsWith(typeBuffer.toLocaleLowerCase('vi')));
        if (index !== -1) { if (!isOpen()) open(); highlight(index); }
      }
    });
    list.addEventListener('pointerdown', (event) => event.preventDefault());
    list.addEventListener('click', (event) => {
      const option = event.target.closest('[data-index]');
      if (option) choose(Number(option.dataset.index));
    });
    select.addEventListener('change', sync);
    const control = { wrapper, menu, sync, close, position, destroy() { close(); scrollbar.destroy(); select.removeEventListener('change', sync); } };
    return control;
  }

  document.addEventListener('pointerdown', (event) => {
    if (activeSelect && !activeSelect.wrapper.contains(event.target)) activeSelect.close();
  });
  document.addEventListener('scroll', (event) => {
    if (activeSelect && !activeSelect.menu.contains(event.target)) activeSelect.position();
  }, true);
  window.addEventListener('resize', () => activeSelect?.position());

  function initialState() {
    return { version: 1, resources: DATA.createResources(), favorites: [], user: null, profile: { ...DATA.demoProfile }, messages: [] };
  }

  // localStorage có thể bị chặn hoặc bị chỉnh sửa. Kiểm tra trước khi sử dụng.
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return initialState();
      const saved = JSON.parse(raw);
      const validProfile = saved.profile && saved.profile.id === DATA.demoProfile.id
        && ['name', 'studentId', 'faculty', 'year', 'email', 'bio'].every((key) => typeof saved.profile[key] === 'string');
      const validResource = (resource) => resource && typeof resource.id === 'string'
        && ['title', 'description', 'location', 'rentUnit'].every((key) => typeof resource[key] === 'string')
        && DATA.categories.some((item) => item.id === resource.category)
        && DATA.types.some((item) => item.id !== 'all' && item.id === resource.type)
        && Object.hasOwn(DATA.conditions, resource.condition)
        && DATA.illustrations.some((item) => item.id === resource.image)
        && Number.isFinite(resource.price) && resource.price >= 0 && Number.isFinite(resource.createdAt)
        && ['available', 'completed'].includes(resource.status)
        && resource.owner && ['id', 'name', 'faculty', 'year'].every((key) => typeof resource.owner[key] === 'string');
      if (saved.version !== 1 || !validProfile || !Array.isArray(saved.resources) || !saved.resources.every(validResource)
        || new Set(saved.resources.map((resource) => resource.id)).size !== saved.resources.length
        || !Array.isArray(saved.favorites) || !saved.favorites.every((id) => typeof id === 'string')
        || !Array.isArray(saved.messages) || !saved.messages.every((message) => message && typeof message.resourceId === 'string'
          && ['sent', 'received'].includes(message.direction) && typeof message.text === 'string' && Number.isFinite(message.createdAt))) {
        throw new Error('Invalid demo data');
      }
      saved.user = saved.user === DATA.demoProfile.id ? saved.user : null;
      saved.favorites = [...new Set(saved.favorites)].filter((id) => saved.resources.some((resource) => resource.id === id));
      return saved;
    } catch {
      // Không xóa dữ liệu của website khác; chỉ khởi tạo lại trạng thái trong bộ nhớ.
      return initialState();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      if (!storageWarning) {
        storageWarning = true;
        toast('Trình duyệt không cho lưu dữ liệu. Bạn vẫn có thể dùng demo trong phiên này.', true);
      }
    }
  }

  function toast(message, error = false) {
    clearTimeout(toastTimer);
    $('#toast-container').innerHTML = `<div class="toast ${error ? 'error' : ''}">${icon(error ? 'info' : 'check')}<span>${escapeHTML(message)}</span></div>`;
    toastTimer = setTimeout(() => { $('#toast-container').innerHTML = ''; }, 4200);
  }

  function initials(name) {
    return name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase();
  }

  function ownerOf(resource) {
    return resource.owner.id === state.profile.id ? state.profile : resource.owner;
  }

  function avatar(person, index = 0) {
    const color = [...person.id].reduce((sum, char) => sum + char.charCodeAt(0), index) % 5;
    return `<span class="avatar avatar-${color}" aria-hidden="true">${escapeHTML(initials(person.name))}</span>`;
  }

  function timeAgo(timestamp) {
    const hours = Math.max(0, Math.floor((Date.now() - timestamp) / 3600000));
    if (hours === 0) return 'Vừa đăng';
    if (hours < 24) return `${hours} giờ trước`;
    return `${Math.floor(hours / 24)} ngày trước`;
  }

  function priceHTML(resource) {
    if (resource.type === 'gift') return 'Tặng miễn phí';
    if (resource.type === 'borrow') return 'Mượn miễn phí';
    if (resource.type === 'exchange') return 'Trao đổi linh hoạt';
    return `${currency.format(resource.price)}${resource.type === 'rent' ? ` <span class="price-unit">/ ${escapeHTML(resource.rentUnit)}</span>` : ''}`;
  }

  function typeTag(typeId) {
    const type = DATA.types.find((item) => item.id === typeId);
    return `<span class="type-tag type-${type.id}">${icon(type.icon)}${type.name}</span>`;
  }

  function saveButton(resource) {
    const saved = state.favorites.includes(resource.id);
    return `<button class="save-button ${saved ? 'saved' : ''}" data-action="save" data-id="${escapeHTML(resource.id)}" aria-label="${saved ? 'Bỏ lưu' : 'Lưu'} ${escapeHTML(resource.title)}" aria-pressed="${saved}">${icon('heart')}</button>`;
  }

  function cardHTML(resource) {
    const owner = ownerOf(resource);
    const category = DATA.categories.find((item) => item.id === resource.category);
    const owned = state.user === resource.owner.id;
    return `<article class="resource-card" data-resource="${escapeHTML(resource.id)}">
      <div class="card-picture">
        <a class="card-picture-link" href="#resource/${encodeURIComponent(resource.id)}" aria-label="Xem ${escapeHTML(resource.title)}"><img src="assets/${resource.image}.svg" alt="Minh họa ${escapeHTML(resource.title)}" loading="lazy" width="480" height="320" /></a>
        <span class="condition-tag">${DATA.conditions[resource.condition]}</span>
        ${saveButton(resource)}
        <span class="card-open-hint" aria-hidden="true">Xem chi tiết ${icon('arrow')}</span>
        ${resource.status === 'completed' ? '<div class="sold-overlay"><span>Đã giao dịch</span></div>' : ''}
      </div>
      <div class="card-body">
        <div class="card-meta">${typeTag(resource.type)}<span class="card-category">${category.name}</span></div>
        <h3 class="card-title"><a href="#resource/${encodeURIComponent(resource.id)}" title="${escapeHTML(resource.title)}">${escapeHTML(resource.title)}</a></h3>
        <p class="card-price ${['gift', 'borrow'].includes(resource.type) ? 'free' : resource.type === 'exchange' ? 'exchange' : ''}">${priceHTML(resource)}</p>
        <p class="card-location">${icon('pin')}${escapeHTML(resource.location)}</p>
        <div class="card-footer"><span class="card-owner">${avatar(owner)}<span>${escapeHTML(owner.name)}</span></span><time class="card-time" datetime="${new Date(resource.createdAt).toISOString()}">${timeAgo(resource.createdAt)}</time></div>
      </div>
      ${view === 'mine' && owned ? `<div class="card-manage"><button data-action="edit" data-id="${escapeHTML(resource.id)}">Chỉnh sửa</button><button data-action="status" data-id="${escapeHTML(resource.id)}">${resource.status === 'available' ? 'Đã giao dịch' : 'Đăng lại'}</button><button data-action="delete" data-id="${escapeHTML(resource.id)}" aria-label="Xóa ${escapeHTML(resource.title)}">${icon('trash')}</button></div>` : ''}
    </article>`;
  }

  function filteredResources() {
    const query = filters.search.trim().toLocaleLowerCase('vi');
    return state.resources.filter((resource) => {
      if (view === 'mine' && (!state.user || resource.owner.id !== state.user)) return false;
      if (view === 'favorites' && !state.favorites.includes(resource.id)) return false;
      if (view === 'explore' && resource.status === 'completed') return false;
      if (filters.category !== 'all' && resource.category !== filters.category) return false;
      if (filters.condition !== 'all' && resource.condition !== filters.condition) return false;
      if (filters.type !== 'all' && resource.type !== filters.type) return false;
      const searchable = [resource.title, resource.description, resource.location, ownerOf(resource).name,
        DATA.categories.find((category) => category.id === resource.category).name].join(' ').toLocaleLowerCase('vi');
      return !query || searchable.includes(query);
    }).sort((a, b) => filters.sort === 'price-asc' ? a.price - b.price || b.createdAt - a.createdAt
      : filters.sort === 'price-desc' ? b.price - a.price || b.createdAt - a.createdAt : b.createdAt - a.createdAt);
  }

  function renderNavigation() {
    requestAnimationFrame(updateSidebarScrollbar);
    $('#saved-count').textContent = state.favorites.length;
    $('#mine-count').textContent = state.user ? state.resources.filter((resource) => resource.owner.id === state.user).length : 0;
    $('#account-name').textContent = state.user ? state.profile.name.split(' ').slice(-2).join(' ') : 'Đăng nhập';
    $('.avatar', $('#account-button')).innerHTML = state.user ? escapeHTML(initials(state.profile.name)) : icon('user');
    document.querySelectorAll('[data-view]').forEach((link) => {
      const active = link.dataset.view === view;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    $('#category-nav').innerHTML = DATA.categories.map((category) => {
      const count = state.resources.filter((resource) => resource.category === category.id && resource.status === 'available').length;
      return `<button class="category-link ${filters.category === category.id ? 'active' : ''}" data-action="category" data-id="${category.id}" aria-pressed="${filters.category === category.id}">${icon(category.icon)}${category.name}<span>${count}</span></button>`;
    }).join('');
  }

  function render() {
    renderNavigation();
    $('.intro-bento').hidden = view !== 'explore';
    $('#hero').hidden = view !== 'explore';
    $('#value-strip').hidden = view !== 'explore';
    $('#breadcrumb-current').textContent = { explore: 'Khám phá', favorites: 'Tin đã lưu', mine: 'Tin của tôi' }[view];
    $('#section-title').innerHTML = { explore: 'Dành cho ý tưởng tiếp theo của bạn<span class="heading-dot">.</span>', favorites: 'Những tài nguyên bạn quan tâm<span class="heading-dot">.</span>', mine: 'Góc chia sẻ của bạn<span class="heading-dot">.</span>' }[view];
    $('#section-eyebrow').textContent = { explore: 'TÌM KIẾM. KẾT NỐI. BẮT ĐẦU.', favorites: 'LƯU LẠI HÔM NAY. BẮT ĐẦU NGÀY MAI.', mine: 'TÀI NGUYÊN CỦA BẠN. CƠ HỘI CHO MỌI NGƯỜI.' }[view];
    $('#view-description').hidden = view === 'explore';
    $('#view-description').textContent = view === 'favorites' ? 'Các tin bạn đã lưu trên trình duyệt này. Bạn có thể xem lại bất cứ lúc nào.' : 'Quản lý tin đăng và theo dõi những tài nguyên đã được kết nối.';
    $('#mine-create').hidden = view !== 'mine';
    $('#type-filters').innerHTML = DATA.types.map((type) => `<button class="filter-chip ${filters.type === type.id ? 'active' : ''}" data-action="type" data-id="${type.id}" aria-pressed="${filters.type === type.id}">${type.icon ? icon(type.icon) : ''}${type.name}</button>`).join('');
    $('#search-input').value = filters.search;
    $('#category-filter').value = filters.category;
    $('#condition-filter').value = filters.condition;
    $('#sort-select').value = filters.sort;
    const hasFilters = filters.search || filters.category !== 'all' || filters.type !== 'all' || filters.condition !== 'all';
    $('#clear-filters').hidden = !hasFilters;
    const resources = filteredResources();
    $('#resource-grid').classList.toggle('bento-featured', view === 'explore' && !hasFilters);
    $('#results-count').innerHTML = `<strong>${resources.length} tài nguyên</strong>${hasFilters ? ' phù hợp' : view === 'mine' ? ' của bạn' : ' đang chờ kết nối'}`;
    $('#resource-grid').innerHTML = resources.map(cardHTML).join('');
    $('#empty-state').hidden = resources.length > 0;
    $('#end-of-list').hidden = !resources.length;
    if (!resources.length) {
      const loginNeeded = view === 'mine' && !state.user;
      const title = loginNeeded ? 'Góc chia sẻ đang chờ bạn' : hasFilters ? 'Chưa tìm thấy tài nguyên phù hợp' : view === 'favorites' ? 'Lưu một chút cảm hứng cho lần sau' : 'Bắt đầu với tài nguyên đầu tiên';
      const description = loginNeeded ? 'Đăng nhập bằng tài khoản demo để xem và quản lý các tin mẫu của bạn.' : hasFilters ? 'Thử từ khóa khác hoặc bỏ bớt bộ lọc để khám phá thêm tài nguyên.' : view === 'favorites' ? 'Nhấn biểu tượng trái tim trên tài nguyên bạn thích. Các tin sẽ được lưu ngay tại đây.' : 'Chia sẻ một món đồ, một bộ tài liệu hoặc một ý tưởng với cộng đồng Bách khoa.';
      $('#empty-state').innerHTML = `${icon(loginNeeded ? 'user' : view === 'favorites' ? 'heart' : 'search')}<h3>${title}</h3><p>${description}</p><button class="button primary" data-action="${loginNeeded ? 'login' : hasFilters ? 'clear' : view === 'favorites' ? 'explore' : 'create'}">${loginNeeded ? 'Dùng tài khoản demo' : hasFilters ? 'Xóa bộ lọc' : view === 'favorites' ? 'Khám phá tài nguyên' : 'Đăng tin đầu tiên'}</button>`;
    }
    enhanceSelects();
  }

  function resetFilters() {
    Object.assign(filters, { search: '', category: 'all', condition: 'all', type: 'all', sort: 'newest' });
  }

  function closeMenu() {
    const wasOpen = $('#sidebar').classList.contains('open');
    $('#sidebar').classList.remove('open');
    $('#sidebar-overlay').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    $('.app-shell').inert = false;
    $('#sidebar').inert = matchMedia('(max-width: 760px)').matches;
    if (wasOpen && matchMedia('(max-width: 760px)').matches) $('#menu-toggle').focus({ preventScroll: true });
  }

  function setView(next) {
    const changed = view !== next;
    view = next;
    if (changed) resetFilters();
    closeMenu();
    render();
    if (changed) window.scrollTo(0, 0);
  }

  function openDialog(title, content, footer = '', subtitle = '') {
    activeSelect?.close();
    dialogScrollbars.forEach((scrollbar) => scrollbar.destroy());
    dialogScrollbars = [];
    $('#dialog-content').innerHTML = `<div class="dialog-header"><div><h2 id="dialog-title">${escapeHTML(title)}</h2>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div><button class="icon-button" data-action="close" aria-label="Đóng cửa sổ">${icon('close')}</button></div>${content}${footer}`;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    dialogContent.scrollTop = 0;
    setupDialogScrollbars();
    enhanceSelects(dialogContent);
    const focusTarget = $('[autofocus]', dialog) || $('[data-action="close"]', dialog);
    focusTarget.focus({ preventScroll: true });
  }

  function closeDialog() {
    activeSelect?.close();
    const wasDetail = Boolean(activeResourceId);
    activeResourceId = null;
    pendingAction = null;
    dialog.close();
    dialogScrollbars.forEach((scrollbar) => scrollbar.destroy());
    dialogScrollbars = [];
    document.body.classList.remove('modal-open');
    if (wasDetail && location.hash.startsWith('#resource/')) history.replaceState(null, '', `#${view}`);
  }

  function notice(text = 'Đây là bản demo. Mọi tài khoản, liên hệ và giao dịch đều được giả lập trên trình duyệt của bạn.') {
    return `<div class="demo-notice">${icon('info')}<span>${text}</span></div>`;
  }

  function requireLogin(callback) {
    if (state.user) return callback();
    pendingAction = callback;
    showLogin();
  }

  function showLogin() {
    const profile = state.profile;
    openDialog('Chào bạn, người Bách khoa!', `<div class="dialog-body"><div class="auth-intro"><div class="auth-symbol">${icon('layers')}</div><h3>Kết nối bắt đầu từ sẻ chia.</h3><p>Trải nghiệm BK Exchange bằng tài khoản sinh viên mẫu.</p></div><div class="auth-card">${avatar(profile)}<div><strong>${escapeHTML(profile.name)}</strong><p>${escapeHTML(profile.year)} · ${escapeHTML(profile.faculty)} · Tài khoản mẫu</p></div>${icon('check')}</div>${notice('Không cần mật khẩu hay tài khoản thật. Đăng nhập chỉ mở một hồ sơ hư cấu có sẵn để bạn thử các tính năng.')}<button class="button primary full-width" data-action="confirm-login" autofocus>Tiếp tục với tài khoản demo ${icon('arrow')}</button><p class="dialog-footnote">Không thu thập hay xác thực thông tin cá nhân.</p></div>`);
  }

  function login() {
    const callback = pendingAction;
    state.user = state.profile.id;
    persist();
    closeDialog();
    render();
    toast(`Xin chào ${state.profile.name.split(' ').slice(-2).join(' ')}! Bạn đang dùng tài khoản demo.`);
    if (callback) callback();
  }

  function showDetail(id) {
    const resource = state.resources.find((item) => item.id === id);
    if (!resource) {
      history.replaceState(null, '', `#${view}`);
      toast('Tin này không còn tồn tại. Hãy chọn một tài nguyên khác.', true);
      return;
    }
    activeResourceId = id;
    const owner = ownerOf(resource);
    const owned = state.user === resource.owner.id;
    const category = DATA.categories.find((item) => item.id === resource.category);
    const actions = owned
      ? `<button class="button secondary" data-action="edit" data-id="${escapeHTML(id)}">${icon('pencil')}Chỉnh sửa</button><button class="button primary" data-action="status" data-id="${escapeHTML(id)}">${icon('check')}${resource.status === 'available' ? 'Đánh dấu đã giao dịch' : 'Đăng lại tài nguyên'}</button><button class="icon-button" data-action="delete" data-id="${escapeHTML(id)}" aria-label="Xóa tin đăng">${icon('trash')}</button>`
      : `<button class="button primary" data-action="contact" data-id="${escapeHTML(id)}" ${resource.status === 'completed' ? 'disabled' : ''}>${icon('chat')}${resource.status === 'completed' ? 'Tài nguyên đã giao dịch' : 'Liên hệ người đăng'}</button>`;
    openDialog('Chi tiết tài nguyên', `<div class="detail-picture"><img src="assets/${resource.image}.svg" alt="Minh họa ${escapeHTML(resource.title)}" width="480" height="320" />${saveButton(resource)}</div><div class="dialog-body"><div class="detail-meta">${typeTag(resource.type)}<span>${category.name}</span></div><h3 class="detail-title">${escapeHTML(resource.title)}</h3><p class="detail-price">${priceHTML(resource)}</p><div class="detail-facts"><span>${icon('box')}${DATA.conditions[resource.condition]}</span><span>${icon('pin')}${escapeHTML(resource.location)}</span><span>${icon('clock')}${timeAgo(resource.createdAt)}</span><span>${icon('check')}${resource.status === 'completed' ? 'Đã giao dịch' : 'Sẵn sàng kết nối'}</span></div><h4 class="detail-label">Một chút về tài nguyên</h4><p class="detail-description">${escapeHTML(resource.description)}</p><div class="seller-box">${avatar(owner)}<div><strong>${escapeHTML(owner.name)}</strong><small>Sinh viên ${escapeHTML(owner.year)} · ${escapeHTML(owner.faculty)}</small></div><span class="seller-demo">Hồ sơ giả lập</span></div></div>`, `<div class="dialog-body" style="padding-top:0"><div class="detail-actions">${actions}</div><p class="dialog-footnote">Hình minh họa · Dữ liệu mẫu · Không phát sinh giao dịch thật</p></div>`);
  }

  function optionsHTML(options, selected) {
    return options.map((option) => `<option value="${escapeHTML(option.id)}" ${option.id === selected ? 'selected' : ''}>${escapeHTML(option.name)}</option>`).join('');
  }

  function showResourceForm(id) {
    const existing = id ? state.resources.find((item) => item.id === id) : null;
    if (id && (!existing || existing.owner.id !== state.user)) return toast('Bạn chỉ có thể sửa tin của tài khoản demo.', true);
    // Đóng URL chi tiết khi chuyển sang trình chỉnh sửa.
    if (activeResourceId) history.replaceState(null, '', `#${view}`);
    activeResourceId = null;
    const resource = existing || { title: '', category: 'components', type: 'sell', price: '', condition: 'like-new', image: 'arduino', location: 'Thư viện Tạ Quang Bửu', description: '', rentUnit: 'ngày' };
    openDialog(existing ? 'Chỉnh sửa tin đăng' : 'Chia sẻ một tài nguyên', `<form id="resource-form" data-edit-id="${escapeHTML(id || '')}"><div class="dialog-body">${notice('Chỉ nhập nội dung mẫu để trình diễn. Tin đăng được lưu trên trình duyệt này và không được gửi đến người dùng khác.')}<div class="form-grid">
      <div class="form-field full"><label for="post-title">Tên tài nguyên <span>*</span></label><input id="post-title" name="title" required minlength="3" maxlength="80" placeholder="Ví dụ: Arduino Uno R3 + cáp USB" value="${escapeHTML(resource.title)}" autofocus /></div>
      <div class="form-field"><label for="post-category">Danh mục <span>*</span></label><select id="post-category" name="category">${optionsHTML(DATA.categories, resource.category)}</select></div>
      <div class="form-field"><label for="post-type">Hình thức kết nối <span>*</span></label><select id="post-type" name="type">${optionsHTML(DATA.types.filter((type) => type.id !== 'all'), resource.type)}</select></div>
      <div class="form-field" id="price-field"><label for="post-price" id="price-label">Giá bán (VNĐ) <span>*</span></label><input id="post-price" type="number" name="price" min="1000" max="100000000" step="1000" value="${resource.price || ''}" placeholder="Ví dụ: 120000" /><small>Nhập số, tối thiểu 1.000đ, bước 1.000đ.</small></div>
      <div class="form-field" id="rent-unit-field" hidden><label for="post-rent-unit">Đơn vị thuê</label><select id="post-rent-unit" name="rentUnit">${['ngày', 'tuần', 'tháng'].map((unit) => `<option ${unit === resource.rentUnit ? 'selected' : ''}>${unit}</option>`).join('')}</select></div>
      <div class="form-field"><label for="post-condition">Tình trạng <span>*</span></label><select id="post-condition" name="condition">${optionsHTML(Object.entries(DATA.conditions).map(([key, name]) => ({ id: key, name })), resource.condition)}</select></div>
      <div class="form-field full"><label for="post-location">Địa điểm trong trường <span>*</span></label><input id="post-location" name="location" required minlength="2" maxlength="80" value="${escapeHTML(resource.location)}" placeholder="Ví dụ: Nhà C1, Thư viện Tạ Quang Bửu..." /></div>
      <div class="form-field full"><label for="post-description">Mô tả tài nguyên <span>*</span></label><textarea id="post-description" name="description" required minlength="10" maxlength="2000" rows="4" placeholder="Chia sẻ tình trạng, phụ kiện kèm theo, thời gian hoặc mong muốn trao đổi...">${escapeHTML(resource.description)}</textarea><small>Từ 10 đến 2.000 ký tự. Hãy dùng thông tin hư cấu cho bản demo.</small></div>
      <div class="form-field full"><label for="post-image">Hình minh họa</label><div class="illustration-picker"><img id="post-image-preview" src="assets/${resource.image}.svg" alt="Xem trước hình minh họa" /><div><select id="post-image" name="image">${optionsHTML(DATA.illustrations, resource.image)}</select><p>Chọn từ bộ hình có sẵn của BK Exchange.</p></div></div></div>
    </div></div><div class="dialog-footer"><button class="button secondary" type="button" data-action="close">Hủy</button><button class="button primary" type="submit">${icon(existing ? 'check' : 'plus')}${existing ? 'Lưu thay đổi' : 'Đăng tin demo'}</button></div></form>`, '', 'Một món đồ được sẻ chia, một ý tưởng có thể bắt đầu.');
    updatePriceField();
  }

  function updatePriceField() {
    const type = $('#post-type').value;
    const paid = ['sell', 'rent'].includes(type);
    $('#price-field').hidden = !paid;
    $('#post-price').required = paid;
    $('#post-price').disabled = !paid;
    $('#price-label').innerHTML = `${type === 'rent' ? 'Giá cho thuê' : 'Giá bán'} (VNĐ) <span>*</span>`;
    $('#rent-unit-field').hidden = type !== 'rent';
  }

  function submitResource(form) {
    if (!state.user) return requireLogin(() => showResourceForm());
    const values = new FormData(form);
    const id = form.dataset.editId;
    const existing = state.resources.find((resource) => resource.id === id);
    if (id && (!existing || existing.owner.id !== state.user)) return toast('Không tìm thấy tin của bạn.', true);
    const resource = {
      id: existing ? existing.id : `bk-user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: String(values.get('title')).trim(), category: String(values.get('category')), type: String(values.get('type')),
      condition: String(values.get('condition')), location: String(values.get('location')).trim(),
      description: String(values.get('description')).trim(), image: String(values.get('image')),
      price: ['sell', 'rent'].includes(values.get('type')) ? Number(values.get('price')) : 0,
      rentUnit: String(values.get('rentUnit') || 'ngày'), owner: { ...state.profile },
      status: existing ? existing.status : 'available', createdAt: existing ? existing.createdAt : Date.now(),
    };
    if (resource.title.length < 3 || resource.location.length < 2 || resource.description.length < 10) {
      return toast('Vui lòng điền đủ tên, địa điểm và mô tả; nội dung không chỉ chứa khoảng trắng.', true);
    }
    if (existing) state.resources = state.resources.map((item) => item.id === id ? resource : item);
    else state.resources.unshift(resource);
    persist();
    closeDialog();
    resetFilters();
    history.replaceState(null, '', '#mine');
    setView('mine');
    toast(existing ? 'Đã lưu thay đổi tin đăng.' : 'Đã đăng tin demo! Tài nguyên của bạn đã sẵn sàng kết nối.');
  }

  function toggleSave(id) {
    if (!state.resources.some((resource) => resource.id === id)) return;
    const saved = state.favorites.includes(id);
    if (saved) state.favorites = state.favorites.filter((item) => item !== id);
    else state.favorites.push(id);
    persist();
    render();
    if (dialog.open && activeResourceId === id) {
      const button = $('.save-button', dialog);
      if (button) {
        button.classList.toggle('saved', !saved);
        button.setAttribute('aria-pressed', String(!saved));
        button.setAttribute('aria-label', `${saved ? 'Lưu' : 'Bỏ lưu'} ${state.resources.find((resource) => resource.id === id).title}`);
      }
    }
    toast(saved ? 'Đã bỏ lưu tài nguyên.' : 'Đã thêm vào Tin đã lưu.');
  }

  function changeStatus(id) {
    const resource = state.resources.find((item) => item.id === id);
    if (!resource || resource.owner.id !== state.user) return;
    resource.status = resource.status === 'available' ? 'completed' : 'available';
    persist();
    render();
    if (dialog.open && activeResourceId === id) showDetail(id);
    toast(resource.status === 'completed' ? 'Đã đánh dấu giao dịch hoàn tất. Tin được ẩn khỏi Khám phá.' : 'Tài nguyên đã xuất hiện lại trên Khám phá.');
  }

  function confirmDelete(id) {
    const resource = state.resources.find((item) => item.id === id);
    if (!resource || resource.owner.id !== state.user) return;
    if (activeResourceId) history.replaceState(null, '', `#${view}`);
    activeResourceId = null;
    openDialog('Xóa tin đăng?', `<div class="dialog-body"><p class="confirm-copy">Bạn sắp xóa tin <strong>${escapeHTML(resource.title)}</strong>. Tin và cuộc trò chuyện giả lập liên quan sẽ bị xóa khỏi trình duyệt này.</p><p class="confirm-copy">Bạn có thể tạo tin mới bất cứ lúc nào.</p></div>`, `<div class="dialog-footer"><button class="button secondary" data-action="close" autofocus>Giữ lại</button><button class="button danger" data-action="confirm-delete" data-id="${escapeHTML(id)}">${icon('trash')}Xóa tin</button></div>`);
  }

  function deleteResource(id) {
    const resource = state.resources.find((item) => item.id === id);
    if (!resource || resource.owner.id !== state.user) return;
    state.resources = state.resources.filter((item) => item.id !== id);
    state.favorites = state.favorites.filter((item) => item !== id);
    state.messages = state.messages.filter((item) => item.resourceId !== id);
    persist();
    closeDialog();
    render();
    toast('Đã xóa tin đăng.');
  }

  function showProfile() {
    const profile = state.profile;
    const mine = state.resources.filter((resource) => resource.owner.id === state.user);
    openDialog('Hồ sơ sinh viên demo', `<form id="profile-form"><div class="dialog-body"><div class="profile-heading">${avatar(profile)}<div><strong>${escapeHTML(profile.name)}</strong><small>Hồ sơ hư cấu · Không xác thực với HUST</small></div></div>${notice('Bạn có thể chỉnh sửa hồ sơ để trình diễn. Vui lòng dùng tên và thông tin hư cấu. Không nhập thông tin cá nhân thật.')}<div class="profile-stats"><div><strong>${mine.length}</strong><span>Tin đăng</span></div><div><strong>${mine.filter((resource) => resource.status === 'completed').length}</strong><span>Đã giao dịch</span></div><div><strong>${state.favorites.length}</strong><span>Tin đã lưu</span></div></div><div class="form-grid">
      <div class="form-field full"><label for="profile-name">Họ và tên mẫu</label><input id="profile-name" name="name" value="${escapeHTML(profile.name)}" required minlength="2" maxlength="50" /></div>
      <div class="form-field"><label for="profile-student-id">Mã sinh viên mẫu</label><input id="profile-student-id" name="studentId" value="${escapeHTML(profile.studentId)}" required pattern="[0-9]{8}" maxlength="8" title="Nhập 8 chữ số mẫu" /></div>
      <div class="form-field"><label for="profile-year">Khóa</label><select id="profile-year" name="year">${['K65', 'K66', 'K67', 'K68', 'K69', 'K70', 'K71'].map((year) => `<option ${year === profile.year ? 'selected' : ''}>${year}</option>`).join('')}</select></div>
      <div class="form-field full"><label for="profile-faculty">Trường / ngành học</label><input id="profile-faculty" name="faculty" value="${escapeHTML(profile.faculty)}" required minlength="2" maxlength="80" /></div>
      <div class="form-field full"><label for="profile-email">Email mẫu (cố định)</label><input id="profile-email" value="${escapeHTML(profile.email)}" readonly /><small>Địa chỉ .invalid không nhận email và chỉ để minh họa.</small></div>
      <div class="form-field full"><label for="profile-bio">Một chút về bạn</label><textarea id="profile-bio" name="bio" maxlength="300" rows="3">${escapeHTML(profile.bio)}</textarea></div>
    </div></div><div class="dialog-footer"><button class="profile-logout" type="button" data-action="logout">${icon('logout')}Đăng xuất</button><button class="button primary" type="submit">${icon('check')}Lưu hồ sơ</button></div></form>`);
  }

  function saveProfile(form) {
    if (!state.user) return;
    const values = new FormData(form);
    const name = String(values.get('name')).trim();
    const faculty = String(values.get('faculty')).trim();
    if (name.length < 2 || faculty.length < 2) return toast('Tên và ngành học cần ít nhất 2 ký tự.', true);
    Object.assign(state.profile, { name, faculty, studentId: String(values.get('studentId')), year: String(values.get('year')), bio: String(values.get('bio')).trim() });
    persist();
    closeDialog();
    render();
    toast('Đã cập nhật hồ sơ demo và thông tin trên các tin của bạn.');
  }

  function showContact(id) {
    const resource = state.resources.find((item) => item.id === id);
    if (!resource || resource.status === 'completed') return toast('Tài nguyên này không còn sẵn sàng kết nối.', true);
    if (resource.owner.id === state.user) return toast('Đây là tin của bạn. Bạn có thể chỉnh sửa trong Tin của tôi.');
    if (activeResourceId) history.replaceState(null, '', `#${view}`);
    activeResourceId = null;
    const owner = ownerOf(resource);
    openDialog('Liên hệ giả lập', `<div class="dialog-body">${notice('Tin nhắn chỉ được lưu trong trình duyệt. Không có người nhận thật, không gửi email, không thanh toán hay đặt cọc.')}<div class="contact-resource"><img src="assets/${resource.image}.svg" alt="Minh họa tài nguyên" /><div><strong>${escapeHTML(resource.title)}</strong><span>Trao đổi với ${escapeHTML(owner.name)} · ${escapeHTML(owner.year)}</span></div></div><div class="chat-thread" id="chat-thread" role="log" aria-live="polite" aria-label="Cuộc trò chuyện demo"></div><form id="contact-form" class="contact-form" data-id="${escapeHTML(id)}"><div class="form-field"><label for="contact-message">Lời nhắn của bạn</label><textarea id="contact-message" name="message" required maxlength="500" rows="2" placeholder="Chào bạn, tài nguyên này còn không?" autofocus></textarea><small>Tối đa 500 ký tự · Chỉ dùng nội dung mẫu</small></div><button class="button primary" type="submit">${icon('chat')}Gửi giả lập</button></form></div>`);
    renderMessages(id);
  }

  function renderMessages(id) {
    const messages = state.messages.filter((message) => message.resourceId === id);
    $('#chat-thread').innerHTML = messages.length ? messages.map((message) => `<div class="chat-message ${message.direction === 'sent' ? 'sent' : ''}">${escapeHTML(message.text)}<small>${message.direction === 'sent' ? 'Bạn · Đã lưu cục bộ' : 'Phản hồi tự động · Giả lập'}</small></div>`).join('') : '<p class="chat-empty">Bắt đầu cuộc trò chuyện demo của bạn.<br />Bạn sẽ nhận được một phản hồi mẫu tự động.</p>';
    $('#chat-thread').scrollTop = $('#chat-thread').scrollHeight;
  }

  function sendMessage(form) {
    if (!state.user) return;
    const text = String(new FormData(form).get('message')).trim();
    if (!text) return toast('Hãy nhập một lời nhắn mẫu trước khi gửi.', true);
    const resource = state.resources.find((item) => item.id === form.dataset.id);
    if (!resource || resource.status !== 'available') return toast('Tin này không còn sẵn sàng.', true);
    const firstMessage = !state.messages.some((message) => message.resourceId === resource.id);
    state.messages.push({ resourceId: resource.id, direction: 'sent', text, createdAt: Date.now() });
    const reply = firstMessage
      ? `Chào bạn! Tài nguyên “${resource.title}” vẫn còn nhé. Mình có thể trao đổi thêm và hẹn gặp tại ${resource.location}. Đây là phản hồi mẫu tự động, không có người nhận thật.`
      : 'Mình đã nhận được lời nhắn mẫu của bạn. Chúng mình có thể thống nhất thời gian gặp trong khuôn viên trường. Cuộc hội thoại này hoàn toàn giả lập nhé!';
    state.messages.push({ resourceId: resource.id, direction: 'received', text: reply, createdAt: Date.now() });
    persist();
    renderMessages(resource.id);
    form.reset();
    $('#contact-message').focus();
    toast('Đã lưu tin nhắn giả lập. Không có thông tin được gửi ra ngoài.');
  }

  function confirmReset() {
    if (activeResourceId) history.replaceState(null, '', `#${view}`);
    activeResourceId = null;
    openDialog('Khôi phục dữ liệu demo?', `<div class="dialog-body"><p class="confirm-copy">Website sẽ trở về <strong>20 tài nguyên mẫu ban đầu</strong>. Các tin tự tạo, thay đổi hồ sơ, tin đã lưu và cuộc trò chuyện giả lập sẽ bị xóa. Tài khoản demo sẽ đăng xuất.</p><p class="confirm-copy">Thao tác chỉ ảnh hưởng dữ liệu BK Exchange trên trình duyệt này.</p></div>`, `<div class="dialog-footer"><button class="button secondary" data-action="close" autofocus>Giữ dữ liệu hiện tại</button><button class="button primary" data-action="confirm-reset">${icon('refresh')}Khôi phục demo</button></div>`);
  }

  function handleRoute() {
    const hash = location.hash.slice(1);
    if (hash.startsWith('resource/')) {
      let id;
      try { id = decodeURIComponent(hash.slice(9)); } catch { return; }
      showDetail(id);
      return;
    }
    if (['explore', 'favorites', 'mine'].includes(hash)) {
      if (dialog.open) closeDialog();
      setView(hash);
    } else if (!hash) setView('explore');
    // #resource-section là liên kết cuộn gốc, không chuyển màn hình.
  }

  document.addEventListener('click', (event) => {
    const card = event.target.closest('.resource-card');
    if (card && !event.target.closest('button, a, input, select, textarea') && !window.getSelection()?.toString()) {
      location.hash = `resource/${encodeURIComponent(card.dataset.resource)}`;
    }
    const element = event.target.closest('[data-action]');
    if (!element || element.disabled) return;
    const action = element.dataset.action;
    const id = element.dataset.id;
    if (action === 'close') closeDialog();
    if (action === 'create') { closeMenu(); requireLogin(() => showResourceForm()); }
    if (action === 'login') requireLogin(() => render());
    if (action === 'confirm-login') login();
    if (action === 'save') toggleSave(id);
    if (action === 'clear') { resetFilters(); render(); }
    if (action === 'explore') { history.replaceState(null, '', '#explore'); setView('explore'); }
    if (action === 'type') { filters.type = id; render(); }
    if (action === 'category') {
      if (view !== 'explore') { history.replaceState(null, '', '#explore'); view = 'explore'; resetFilters(); }
      filters.category = filters.category === id ? 'all' : id;
      closeMenu();
      render();
      $('#resource-section').scrollIntoView({ block: 'start' });
    }
    if (action === 'edit') requireLogin(() => showResourceForm(id));
    if (action === 'status') changeStatus(id);
    if (action === 'delete') confirmDelete(id);
    if (action === 'confirm-delete') deleteResource(id);
    if (action === 'contact') requireLogin(() => showContact(id));
    if (action === 'logout') {
      state.user = null;
      persist();
      closeDialog();
      render();
      toast('Đã đăng xuất tài khoản demo.');
    }
    if (action === 'reset') { closeMenu(); confirmReset(); }
    if (action === 'confirm-reset') {
      state = initialState();
      persist();
      closeDialog();
      resetFilters();
      history.replaceState(null, '', '#explore');
      setView('explore');
      toast('Đã khôi phục 20 tài nguyên và hồ sơ demo ban đầu.');
    }
  });

  // Chặn điều hướng trùng hash để liên kết vẫn hoạt động khi bấm nhiều lần.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-view], a.card-picture-link, .card-title a, a.brand');
    if (link && link.hash === location.hash) {
      event.preventDefault();
      handleRoute();
    }
  });

  document.addEventListener('submit', (event) => {
    if (!['resource-form', 'profile-form', 'contact-form'].includes(event.target.id)) return;
    event.preventDefault();
    if (event.target.id === 'resource-form') submitResource(event.target);
    if (event.target.id === 'profile-form') saveProfile(event.target);
    if (event.target.id === 'contact-form') sendMessage(event.target);
  });

  $('#search-input').addEventListener('input', (event) => { filters.search = event.target.value; render(); });
  $('#category-filter').addEventListener('change', (event) => { filters.category = event.target.value; render(); });
  $('#condition-filter').addEventListener('change', (event) => { filters.condition = event.target.value; render(); });
  $('#sort-select').addEventListener('change', (event) => { filters.sort = event.target.value; render(); });
  $('#clear-filters').addEventListener('click', () => { resetFilters(); render(); });
  $('#account-button').addEventListener('click', () => state.user ? showProfile() : showLogin());
  $('#menu-toggle').addEventListener('click', () => {
    const open = !$('#sidebar').classList.contains('open');
    $('#sidebar').classList.toggle('open', open);
    $('#sidebar-overlay').classList.toggle('open', open);
    $('#menu-toggle').setAttribute('aria-expanded', String(open));
    $('.app-shell').inert = open;
    $('#sidebar').inert = !open;
    if (open) $('.brand').focus();
  });
  $('#sidebar-overlay').addEventListener('click', closeMenu);
  $('#sidebar-close').addEventListener('click', closeMenu);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !dialog.open) closeMenu();
    if (event.key === '/' && !dialog.open && !activeSelect && !event.ctrlKey && !event.metaKey && !event.altKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $('#search-input').focus();
    }
  });
  document.addEventListener('change', (event) => {
    if (event.target.id === 'post-type') updatePriceField();
    if (event.target.id === 'post-image') $('#post-image-preview').src = `assets/${event.target.value}.svg`;
    if (event.target.id === 'post-category') {
      const defaults = { components: 'arduino', equipment: 'tools', books: 'books', projects: 'robot', supplies: 'notebook' };
      const image = defaults[event.target.value];
      $('#post-image').value = image;
      $('#post-image-preview').src = `assets/${image}.svg`;
    }
    if (event.target.matches('select')) enhanceSelects();
  });
  // Escape hoạt động giống nút Đóng; click ra ngoài vùng nội dung cũng đóng dialog.
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog();
  });
  window.addEventListener('hashchange', handleRoute);
  matchMedia('(max-width: 760px)').addEventListener('change', closeMenu);

  $('#category-filter').insertAdjacentHTML('beforeend', optionsHTML(DATA.categories, 'all'));
  persist();
  closeMenu();
  render();
  handleRoute();
})();
