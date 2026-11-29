/* =========================================================
   Hoàng Thị Bích Ngọc — Portfolio Interactivity
   ========================================================= */
(() => {
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const toast = document.getElementById('toast');

  // 1. Scroll progress & sticky header shadow
  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (header) header.classList.toggle('scrolled', scrollTop > 20);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // 2. Mobile menu toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Scroll reveal animation
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => entry.target.classList.add('visible'), delay);
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // 4. Active nav link highlighting
  const sections = document.querySelectorAll('main section[id], footer[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navAnchors.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 5. Satellite Channel Tabs
  const tabBtns = document.querySelectorAll('.sat-tab');
  const panels = document.querySelectorAll('.sat-panel');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        const show = target === 'all' || panel.dataset.panel === target;
        panel.classList.toggle('hidden', !show);
      });
    });
  });

  // 6. Lightbox modal for zoomable previews
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lightboxImg) lightboxImg.src = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = trigger.dataset.lightbox;
      lightboxImg.alt = trigger.dataset.caption || '';
      lightboxCaption.textContent = trigger.dataset.caption || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // 7. Copy-to-clipboard with toast
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Đã sao chép: ${val}`);
      } catch {
        showToast(`Thông tin: ${val}`);
      }
    });
  });

  // 8. Phone click -> reveal Call button
  const phoneTrigger = document.getElementById('phoneTrigger');
  const phoneActionBox = document.getElementById('phoneActionBox');
  if (phoneTrigger && phoneActionBox) {
    phoneTrigger.addEventListener('click', () => {
      const willOpen = phoneActionBox.hasAttribute('hidden');
      if (willOpen) {
        phoneActionBox.removeAttribute('hidden');
      } else {
        phoneActionBox.setAttribute('hidden', '');
      }
      phoneTrigger.setAttribute('aria-expanded', String(willOpen));
    });
  }

  // 9. Email click -> focus & highlight mail compose box
  const emailTrigger = document.getElementById('emailTrigger');
  const mailBox = document.getElementById('mailBox');
  const senderNameInput = document.getElementById('senderName');
  let focusHighlightTimer;
  if (emailTrigger && mailBox) {
    emailTrigger.addEventListener('click', () => {
      mailBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      mailBox.classList.add('active-focus');
      emailTrigger.setAttribute('aria-expanded', 'true');
      clearTimeout(focusHighlightTimer);
      focusHighlightTimer = setTimeout(() => mailBox.classList.remove('active-focus'), 2200);
      if (senderNameInput) {
        setTimeout(() => senderNameInput.focus(), 320);
      }
    });
  }

  // 10. Contact form -> compose & jump to email
  const contactForm = document.getElementById('contactForm');
  const mailStatus = document.getElementById('mailStatus');
  const gmailFallbackBtn = document.getElementById('gmailFallbackBtn');
  const recipientEmail = 'hoangbichngoc0703@gmail.com';

  const buildMailLinks = () => {
    const name = document.getElementById('senderName')?.value.trim() || '';
    const contact = document.getElementById('senderContact')?.value.trim() || '';
    const rawSubject = document.getElementById('mailSubject')?.value.trim() || '';
    const message = document.getElementById('mailMessage')?.value.trim() || '';

    const subject = rawSubject || `Liên hệ từ Portfolio — ${name || 'Khách ghé thăm'}`;
    const bodyLines = [
      `Họ và tên: ${name || '(Chưa nhập)'}`,
      `Thông tin liên hệ: ${contact || '(Chưa nhập)'}`,
      '',
      'Nội dung lời nhắn:',
      message || '(Không có nội dung)',
    ];
    const body = bodyLines.join('\n');

    const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { mailtoUrl, gmailUrl, name, contact, message };
  };

  if (contactForm) {
    contactForm.addEventListener('input', () => {
      if (gmailFallbackBtn) {
        gmailFallbackBtn.href = buildMailLinks().gmailUrl;
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { mailtoUrl, gmailUrl, name, contact, message } = buildMailLinks();

      if (!name || !contact || !message) {
        if (mailStatus) {
          mailStatus.removeAttribute('hidden');
          mailStatus.textContent = 'Vui lòng điền đầy đủ Họ và tên, Email/SĐT liên hệ và Nội dung lời nhắn trước khi gửi.';
        }
        showToast('Vui lòng nhập đầy đủ thông tin bắt buộc');
        return;
      }

      if (gmailFallbackBtn) gmailFallbackBtn.href = gmailUrl;

      // Trigger default mail app
      const mailAnchor = document.createElement('a');
      mailAnchor.href = mailtoUrl;
      mailAnchor.style.display = 'none';
      document.body.appendChild(mailAnchor);
      mailAnchor.click();
      mailAnchor.remove();

      if (mailStatus) {
        mailStatus.removeAttribute('hidden');
        mailStatus.innerHTML = '';
        const textNode = document.createTextNode('Đang mở ứng dụng Email với thông tin của bạn. Nếu trình duyệt chưa tự mở, bạn có thể bấm ');
        const fallbackA = document.createElement('a');
        fallbackA.href = gmailUrl;
        fallbackA.target = '_blank';
        fallbackA.rel = 'noopener noreferrer';
        fallbackA.textContent = 'Gửi nhanh qua Gmail Web ↗';
        mailStatus.appendChild(textNode);
        mailStatus.appendChild(fallbackA);
      }
      showToast('Đã tạo nội dung email tới Bích Ngọc');
    });
  }
})();
