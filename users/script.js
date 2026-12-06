// 1. Toggle Light / Dark Mode
const htmlElement = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

if (themeToggle && themeIcon) {
  themeToggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-bs-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    htmlElement.setAttribute('data-bs-theme', newTheme);

    if (newTheme === 'dark') {
      themeIcon.classList.replace('bi-sun-fill', 'bi-moon-stars');
    } else {
      themeIcon.classList.replace('bi-moon-stars', 'bi-sun-fill');
    }
  });
}

// Helper: Penyimpanan Wishlist di localStorage
const STORAGE_KEY = 'perpusku_wishlist';

function getSavedWishlist() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    // Data awal sesuai ikon hati aktif di dashboard.html
    const defaultData = [
      {
        title: 'Teknologi IoT dan Smart Farming, Berbasis Arduino',
        author: 'Prof. Dr. Ir. Widodo Budiharto, S.Si., M.Kom., SMIEEE. dkk.',
        category: 'Teknologi & IT',
        cover: 'https://image.gramedia.net/rs:fit:0:0/f:webp/plain/https://cdn.gramedia.com/uploads/product-metas/ie7sabrsae.jpg',
        statusText: 'Sedang Dipinjam (Kembali 25 Nov)',
        isAvailable: false
      }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(raw);
}

function saveWishlist(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// 2. Interaksi & Sinkronisasi Tombol Wishlist di Beranda (dashboard.html)
const bookCards = document.querySelectorAll('.book-card');
if (bookCards.length > 0) {
  let wishlist = getSavedWishlist();

  bookCards.forEach((card) => {
    const title = card.querySelector('h3')?.textContent.trim();
    const author = card.querySelector('p.text-muted')?.textContent.trim();
    const category = card.querySelector('span.text-primary')?.textContent.trim();
    const cover = card.querySelector('img')?.getAttribute('src');
    const stockSpan = card.querySelector('.mt-auto span');
    const stockText = stockSpan ? stockSpan.textContent.trim() : '';
    const isAvailable = stockText.startsWith('Tersedia');
    const btn = card.querySelector('.btn-wishlist');
    const icon = btn?.querySelector('i');

    if (!btn || !icon || !title) return;

    // Sinkronkan tampilan hati saat halaman dimuat
    const isSaved = wishlist.some((item) => item.title === title);
    icon.classList.toggle('bi-heart-fill', isSaved);
    icon.classList.toggle('text-danger', isSaved);
    icon.classList.toggle('bi-heart', !isSaved);
    btn.setAttribute('title', isSaved ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist');

    btn.addEventListener('click', () => {
      wishlist = getSavedWishlist();
      const idx = wishlist.findIndex((item) => item.title === title);

      if (idx === -1) {
        wishlist.push({
          title,
          author,
          category,
          cover,
          statusText: isAvailable ? stockText : `Tidak Tersedia (${stockText})`,
          isAvailable
        });
        icon.classList.replace('bi-heart', 'bi-heart-fill');
        icon.classList.add('text-danger');
        btn.setAttribute('title', 'Hapus dari Wishlist');
      } else {
        wishlist.splice(idx, 1);
        icon.classList.replace('bi-heart-fill', 'bi-heart');
        icon.classList.remove('text-danger');
        btn.setAttribute('title', 'Tambah ke Wishlist');
      }

      saveWishlist(wishlist);
    });
  });
}

// 3. Pencarian Buku di Beranda (dashboard.html)
const searchForm = document.querySelector(".search-box form");
if (searchForm) {
  const searchInput = searchForm.querySelector("input");

  function cariBuku() {
    const kataKunci = searchInput.value.toLowerCase();
    bookCards.forEach((card) => {
      const teksBuku = card.textContent.toLowerCase();
      card.parentElement.classList.toggle("d-none", !teksBuku.includes(kataKunci));
    });
  }

  searchInput.addEventListener("input", cariBuku);
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    cariBuku();
  });
}

// 4. Filter Tab & Pencarian di Riwayat (riwayat.html)
const filterTabs = document.getElementById("filterTabs");
const searchRiwayat = document.getElementById("searchRiwayat");
const riwayatTableBody = document.getElementById("riwayatTableBody");
const emptyMessage = document.getElementById("emptyMessage");

if (filterTabs && riwayatTableBody) {
  let activeFilter = "semua";

  function filterRiwayat() {
    const keyword = searchRiwayat ? searchRiwayat.value.toLowerCase() : "";
    const rows = riwayatTableBody.querySelectorAll("tr");
    let visibleCount = 0;

    rows.forEach((row) => {
      const status = row.getAttribute("data-status");
      const text = row.textContent.toLowerCase();
      const matchStatus = activeFilter === "semua" || status === activeFilter;
      const matchSearch = text.includes(keyword);

      const isVisible = matchStatus && matchSearch;
      row.classList.toggle("d-none", !isVisible);
      if (isVisible) visibleCount++;
    });

    if (emptyMessage) {
      emptyMessage.classList.toggle("d-none", visibleCount > 0);
    }
  }

  filterTabs.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      filterTabs.querySelectorAll("button").forEach((b) => {
        b.classList.remove("btn-navy");
        b.classList.add("btn-outline-custom");
      });
      btn.classList.remove("btn-outline-custom");
      btn.classList.add("btn-navy");

      activeFilter = btn.getAttribute("data-filter");
      filterRiwayat();
    });
  });

  if (searchRiwayat) {
    searchRiwayat.addEventListener("input", filterRiwayat);
  }
}

// 5. Render, Pencarian & Hapus Item di Wishlist (wishlist.html)
const wishlistContainer = document.getElementById("wishlistContainer");
const searchWishlist = document.getElementById("searchWishlist");
const emptyWishlist = document.getElementById("emptyWishlist");

if (wishlistContainer) {
  function renderWishlist() {
    const wishlist = getSavedWishlist();
    const keyword = searchWishlist ? searchWishlist.value.toLowerCase() : "";

    let tersediaCount = 0;
    let kosongCount = 0;
    wishlist.forEach((item) => {
      if (item.isAvailable) tersediaCount++;
      else kosongCount++;
    });

    const badgeTotal = document.getElementById("badgeTotal");
    const badgeTersedia = document.getElementById("badgeTersedia");
    const badgeKosong = document.getElementById("badgeKosong");

    if (badgeTotal) badgeTotal.textContent = wishlist.length;
    if (badgeTersedia) badgeTersedia.textContent = tersediaCount;
    if (badgeKosong) badgeKosong.textContent = kosongCount;

    const filtered = wishlist.filter((item) =>
      `${item.title} ${item.author} ${item.category}`.toLowerCase().includes(keyword)
    );

    wishlistContainer.innerHTML = filtered
      .map(
        (item) => `
        <div class="card stat-card rounded-3 p-3 wishlist-item" data-title="${item.title}">
          <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3">
              <img src="${item.cover}" alt="Cover Buku" class="rounded-2 object-fit-cover flex-shrink-0" width="64" height="88">
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <span class="text-primary fw-semibold" style="font-size: 0.72rem;">${item.category}</span>
                  <span class="badge ${
                    item.isAvailable
                      ? 'bg-success-subtle text-success border border-success-subtle'
                      : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
                  }" style="font-size: 0.68rem;">${item.statusText}</span>
                </div>
                <h3 class="h6 fw-bold mb-1">${item.title}</h3>
                <p class="text-muted small mb-0">${item.author}</p>
              </div>
            </div>

            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              ${
                item.isAvailable
                  ? '<a href="#" class="btn btn-sm btn-navy px-3 rounded-2 fw-medium">Pinjam</a>'
                  : '<button type="button" class="btn btn-sm btn-secondary px-3 rounded-2 fw-medium" disabled>Dipinjam</button>'
              }
              <button type="button" class="btn btn-sm btn-outline-danger rounded-2 btn-delete-wish" title="Hapus dari Wishlist">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </div>`
      )
      .join('');

    if (emptyWishlist) {
      emptyWishlist.classList.toggle("d-none", filtered.length > 0);
    }
  }

  renderWishlist();

  if (searchWishlist) {
    searchWishlist.addEventListener("input", renderWishlist);
  }

  wishlistContainer.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest(".btn-delete-wish");
    if (deleteBtn) {
      const card = deleteBtn.closest(".wishlist-item");
      const titleToRemove = card?.getAttribute("data-title");
      const updated = getSavedWishlist().filter((item) => item.title !== titleToRemove);
      saveWishlist(updated);
      renderWishlist();
    }
  });
}