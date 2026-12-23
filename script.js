(function () {
  function initChristmasGift() {
    const introScreen = document.getElementById('intro-screen');
    const openGiftBtn = document.getElementById('open-gift-btn');
    const openGiftLabel = document.getElementById('open-gift-label');
    const mainContent = document.getElementById('main-content');
    const bouquetSection = document.getElementById('bouquet-section');
    const heroSection = document.querySelector('.hero-section');
    const messageSection = document.querySelector('.message-section');
    const closingSection = document.querySelector('.closing-section');
    const snowContainer = document.getElementById('snow-container');
    const sparkleContainer = document.getElementById('sparkle-container');
    const bgMusic = document.getElementById('bg-music');

    if (!openGiftBtn || !mainContent || !bouquetSection) {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let activeScrollId = null;
    let isGiftOpened = false;
    let revealSetupDone = false;
    let musicStarted = false;

    function removeMusicUnlockListeners() {
      document.removeEventListener('touchend', unlockMusicOnFirstInteraction);
      document.removeEventListener('click', unlockMusicOnFirstInteraction);
      document.removeEventListener('keydown', unlockMusicOnFirstInteraction);
    }

    function addMusicUnlockListeners() {
      document.addEventListener('touchend', unlockMusicOnFirstInteraction, { passive: true });
      document.addEventListener('click', unlockMusicOnFirstInteraction);
      document.addEventListener('keydown', unlockMusicOnFirstInteraction);
    }

    function tryPlayMusic() {
      if (!bgMusic || musicStarted) return;

      if (!bgMusic.paused) {
        musicStarted = true;
        removeMusicUnlockListeners();
        return;
      }

      bgMusic.volume = 0.5;

      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(function () {
            musicStarted = true;
            removeMusicUnlockListeners();
          })
          .catch(function () {});
      } else {
        musicStarted = true;
        removeMusicUnlockListeners();
      }
    }

    function unlockMusicOnFirstInteraction() {
      tryPlayMusic();
    }

    function getScrollTop() {
      return (
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0
      );
    }

    function setScrollTop(y) {
      try {
        window.scrollTo({ top: y, left: 0, behavior: 'auto' });
      } catch (err) {
        window.scrollTo(0, y);
      }
    }

    function createSnowflakes() {
      if (prefersReducedMotion || !snowContainer) return;

      const snowflakeCount = 22;

      for (let i = 0; i < snowflakeCount; i++) {
        const flake = document.createElement('span');
        flake.classList.add('snowflake');

        const size = Math.random() * 4 + 2.5;
        const startLeft = Math.random() * 100;
        const duration = Math.random() * 8 + 11;
        const delay = Math.random() * 10;

        flake.style.width = `${size}px`;
        flake.style.height = `${size}px`;
        flake.style.left = `${startLeft}vw`;
        flake.style.animationDuration = `${duration}s`;
        flake.style.animationDelay = `${delay}s`;

        snowContainer.appendChild(flake);
      }
    }

    function createSparkleBurst(originX, originY) {
      if (prefersReducedMotion || !sparkleContainer) return;

      const sparkleCount = 20;

      for (let i = 0; i < sparkleCount; i++) {
        const sparkle = document.createElement('span');
        sparkle.classList.add('sparkle');

        if (i % 3 === 0) {
          sparkle.classList.add('rose-sparkle');
        }

        sparkle.style.left = `${originX}px`;
        sparkle.style.top = `${originY}px`;

        const angle = (Math.PI * 2 * i) / sparkleCount;
        const distance = 65 + Math.random() * 85;
        const moveX = Math.cos(angle) * distance;
        const moveY = Math.sin(angle) * distance;

        sparkle.style.setProperty('--tx', `${moveX}px`);
        sparkle.style.setProperty('--ty', `${moveY}px`);

        sparkleContainer.appendChild(sparkle);

        setTimeout(function () {
          sparkle.remove();
        }, 1300);
      }
    }

    function cancelAutoScroll() {
      if (activeScrollId !== null) {
        cancelAnimationFrame(activeScrollId);
        activeScrollId = null;
      }
    }

    function slowSmoothScrollTo(targetElement, duration) {
      if (!targetElement) return;

      const currentY = getScrollTop();
      const targetRect = targetElement.getBoundingClientRect();
      const maxScroll = Math.max(
        0,
        (document.documentElement.scrollHeight || document.body.scrollHeight) -
          window.innerHeight
      );
      const targetY = Math.min(Math.max(0, targetRect.top + currentY), maxScroll);

      if (prefersReducedMotion || Math.abs(targetY - currentY) < 2) {
        setScrollTop(targetY);
        return;
      }

      cancelAutoScroll();

      let startTime = null;
      const distance = targetY - currentY;

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function step(currentTime) {
        if (startTime === null) {
          startTime = currentTime;
        }

        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutCubic(progress);

        setScrollTop(currentY + distance * eased);

        if (progress < 1) {
          activeScrollId = requestAnimationFrame(step);
        } else {
          activeScrollId = null;
        }
      }

      activeScrollId = requestAnimationFrame(step);
    }

    function revealVisibleSections() {
      const targets = [messageSection, closingSection].filter(Boolean);
      targets.forEach(function (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.94) {
          section.classList.add('reveal');
        }
      });
    }

    function setupScrollReveal() {
      if (revealSetupDone) return;
      revealSetupDone = true;

      const targets = [messageSection, closingSection].filter(Boolean);

      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        targets.forEach(function (section) {
          section.classList.add('reveal');
        });
        return;
      }

      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('reveal');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );

      targets.forEach(function (section) {
        observer.observe(section);
      });

      window.addEventListener('scroll', revealVisibleSections, { passive: true });
    }

    function handleOpenGift() {
      tryPlayMusic();

      const rect = openGiftBtn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      createSparkleBurst(centerX, centerY);

      if (!isGiftOpened) {
        isGiftOpened = true;
        openGiftBtn.classList.add('is-opened');
        if (openGiftLabel) {
          openGiftLabel.textContent = 'View Your Bouquet ↓';
        }
        if (introScreen) {
          introScreen.classList.add('opened');
        }
        mainContent.classList.remove('hidden');
        mainContent.removeAttribute('aria-hidden');

        void mainContent.offsetHeight;

        setupScrollReveal();

        requestAnimationFrame(function () {
          if (heroSection) {
            heroSection.classList.add('reveal');
          }
          revealVisibleSections();
        });
      }

      setTimeout(function () {
        slowSmoothScrollTo(bouquetSection, 2400);
      }, 220);
    }

    window.addEventListener('wheel', cancelAutoScroll, { passive: true });
    window.addEventListener('touchmove', cancelAutoScroll, { passive: true });

    if (bgMusic) {
      bgMusic.volume = 0.5;
      addMusicUnlockListeners();
      tryPlayMusic();
    }

    createSnowflakes();
    openGiftBtn.addEventListener('click', handleOpenGift);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChristmasGift);
  } else {
    initChristmasGift();
  }
})();