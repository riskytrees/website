(function() {
  var menu = document.querySelector('[data-test="header-menu"]');
  var toggles = Array.prototype.slice.call(
    document.querySelectorAll('[data-test="header-burger"]')
  );
  if (!menu || !toggles.length) {
    return;
  }

  var rootFolder = menu.querySelector('.header-menu-nav-folder[data-folder="root"]');
  var companyFolder = menu.querySelector('.header-menu-nav-folder[data-folder="/company"]');
  var navList = menu.querySelector('.header-menu-nav-list');
  var companyTrigger = menu.querySelector('[data-folder-id="/company"]');
  var activeToggle;
  var isOpen = false;
  var isCompanyOpen = false;

  menu.id = menu.id || 'mobile-navigation';
  if (rootFolder && companyFolder && navList && companyFolder.parentElement !== navList) {
    navList.appendChild(companyFolder);
  }
  menu.inert = true;
  menu.setAttribute('aria-hidden', 'true');

  toggles.forEach(function(toggle) {
    toggle.setAttribute('aria-controls', menu.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  });

  function setFolderInert(folder, inert) {
    if (!folder) {
      return;
    }
    folder.inert = inert;
    folder.setAttribute('aria-hidden', inert ? 'true' : 'false');
  }

  function focusableElements(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function(element) {
      return !element.closest('[inert]') && element.getClientRects().length > 0;
    });
  }

  function focusElement(element) {
    if (!element) {
      return;
    }
    window.requestAnimationFrame(function() {
      if (element.isConnected && !element.closest('[inert]')) {
        element.focus();
      }
    });
  }

  function setCompanyOpen(open) {
    isCompanyOpen = open;
    if (rootFolder) {
      rootFolder.classList.toggle('header-menu-nav-folder--open', open);
      setFolderInert(rootFolder, open);
    }
    if (companyFolder) {
      companyFolder.classList.toggle('header-menu-nav-folder--active', open);
      setFolderInert(companyFolder, !open);
    }
    if (companyTrigger) {
      companyTrigger.setAttribute('role', 'button');
      companyTrigger.setAttribute('aria-controls', 'mobile-company-submenu');
      companyTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (companyFolder) {
      companyFolder.id = 'mobile-company-submenu';
    }
  }

  function setMenuOpen(open, restoreFocus) {
    isOpen = open;
    document.body.classList.toggle('header--menu-open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggles.forEach(function(toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    if (!open) {
      setCompanyOpen(false);
      if (restoreFocus && activeToggle) {
        activeToggle.focus();
      }
      return;
    }
    setCompanyOpen(false);
    var firstItem = focusableElements(menu)[0];
    focusElement(firstItem);
  }

  setCompanyOpen(false);

  window.addEventListener('resize', function() {
    if (window.matchMedia('(min-width: 768px)').matches && isOpen) {
      setMenuOpen(false, false);
    }
  });

  toggles.forEach(function(toggle) {
    toggle.addEventListener('click', function() {
      activeToggle = toggle;
      setMenuOpen(!isOpen, true);
    });
  });

  menu.addEventListener('click', function(event) {
    var target = event.target;
    var folderLink = target.closest('[data-folder-id="/company"]');
    var backLink = target.closest('[data-action="back"]');

    if (folderLink) {
      event.preventDefault();
      setCompanyOpen(true);
      var firstCompanyItem = focusableElements(companyFolder)[0];
      focusElement(firstCompanyItem);
      return;
    }
    if (backLink) {
      event.preventDefault();
      setCompanyOpen(false);
      focusElement(companyTrigger);
      return;
    }
    if (target === menu.querySelector('.header-menu-bg')) {
      setMenuOpen(false, true);
      return;
    }
    if (target.closest('a[href]')) {
      setMenuOpen(false, false);
    }
  });

  document.addEventListener('keydown', function(event) {
    if (!isOpen) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (isCompanyOpen) {
        setCompanyOpen(false);
        focusElement(companyTrigger);
      } else {
        setMenuOpen(false, true);
      }
      return;
    }
    if (event.target === companyTrigger && (event.key === ' ' || event.key === 'Spacebar')) {
      event.preventDefault();
      companyTrigger.click();
      return;
    }
    if (event.key === 'Tab') {
      var items = focusableElements(menu);
      if (!items.length) {
        event.preventDefault();
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !menu.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !menu.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
