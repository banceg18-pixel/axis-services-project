//Pipeline test
function throttle(f, delay) {
  let timer = 0;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => f.apply(this, args), delay);
  };
}

const snakeCase = (s) => {
  return (
    s
      .replace(/\W+/g, " ")
      .split(/ |\B(?=[A-Z])/)
      .map((w) => w.toLowerCase())
      .join("_")
      .replace(/^\_+|\_+$/g, "") || ""
  );
};

async function loadWhenIdle(url) {
  return new Promise((resolve) => {
    let callback;
    if (typeof requestIdleCallback === "function") {
      // RequestIdleCallback available
      callback = async (deadline) => {
        try {
          const response = await fetch(url);
          const data = await response.json();
          resolve(data);
          deadline.didTimeout = false;
        } catch (err) {
          // handle error
        }
      };
    } else {
      // Fallback without RequestIdleCallback
      callback = async () => {
        try {
          const response = await fetch(url);
          const data = await response.json();
          resolve(data);
        } catch (err) {
          // handle error
        }
      };
    }
    callback();
  });
}

function playVideo(el) {
  let main = el.parentNode;
  main.querySelector("video").currentTime = 0;
  main.querySelector("video").play();

  main.classList.add("active");
  main.querySelector("video").addEventListener("ended", () => {
    main.classList.remove("active");
  });
}

//String replace for {{data.key}} templates
String.prototype.interpolate = function (d) {
  let t = String(this);
  Object.keys(d).forEach((k) => {
    t = t.split("{{" + k + "}}").join(d[k]);
  });
  return t.replace(/{{\w+}}/g, "");
};

String.prototype.interpolateArray = function (array) {
  return array.map((el) => String(this).interpolate(el)).join("");
};

function triggerFocusProxy() {
  document.querySelectorAll("[focus-proxy]").forEach((el) => {
    el.addEventListener("focus", (evt) => toggle(el, evt));
    el.addEventListener("blur", (evt) => toggle(el, evt));
    function toggle(el, evt) {
      setTimeout(() => {
        //Invisible timeout to let other handlers through
        document
          .querySelector(el.attributes["focus-proxy"].value)
          .classList[evt.type === "focus" ? "add" : "remove"]("active");
      }, 300);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelectorAll("[data-fancybox]").length > 0) {
    // Only bind if not already bound
    if (!Fancybox.getInstance) { 
      Fancybox.bind("[data-fancybox]", {});
    }
  }

  //GWK stepper
  document.querySelectorAll(".gwk-stepper").forEach((stepperRoot) => {
    //Main wrap - stepperRoot
    const stepperContentWrap = stepperRoot.querySelector(".gwk-stepper__content");
    const stepperIndicator = stepperRoot.querySelector(".gwk-stepper__step-indicator");
    const stepperContentSwiper = new Swiper(stepperContentWrap, {
      allowTouchMove: false,
      autoHeight: true,
    });
    // After creating Swiper instance
    stepperContentSwiper.on('slideChange', () => {
      const activeIndex = stepperContentSwiper.activeIndex;
      const allSteps = stepperRoot.querySelectorAll(".gwk-stepper__step");

      // Remove active class from all steps
      allSteps.forEach((stepButton) => stepButton.classList.remove("active"));

      // Add active class to the current step
      const currentStep = allSteps[activeIndex];
      if (currentStep) {
        currentStep.classList.add("active");
      }

      // Update the indicator
      setIndicator();
    });


    //Init Indicator
    if (stepperRoot.querySelector(".gwk-stepper__step.active") === null) {
      stepperRoot.querySelector(".gwk-stepper__step").classList.add("active");
    }
    function setIndicator() {
      let el = stepperRoot.querySelector(".gwk-stepper__step.active");
      stepperIndicator.style.width = (el.clientWidth || 100) + "px";
      stepperIndicator.style.transform = "translateX(" + el.offsetLeft + "px)";
    }
    setIndicator();

    let stepperObserver = new ResizeObserver(throttle(setIndicator, 64));
    stepperObserver.observe(stepperRoot);

    stepperRoot.querySelectorAll(".gwk-stepper__step").forEach((stepButton) => {
      stepButton.addEventListener("click", (e) => {
        stepperRoot.querySelectorAll(".gwk-stepper__step").forEach((stepButton) => stepButton.classList.remove("active"));
        stepButton.classList.add("active");
        setIndicator();
        let currentActiveIndex = Array.prototype.indexOf.call(stepperRoot.querySelector(".gwk-stepper__steps-inner").children,stepButton);
        //Connect to slider
        stepperContentSwiper.slideTo(currentActiveIndex, 400);
      });
    });
  });

  //Handler focus proxy
  if (document.querySelectorAll("[focus-proxy]").length > 0) {
    triggerFocusProxy();
  }

  //Handler for FAQ accordion
  if (document.querySelectorAll(".faq__item").length > 0) {
    document.querySelectorAll(".faq__item").forEach((el) =>
      el.addEventListener("click", () => {
        if (window.faqFreez !== undefined && window.faqFreez === true) return;
        window.faqFreez = true;
        setTimeout(() => { window.faqFreez = false; }, 620);
        let openFaq = !el.classList.contains("active");
        document.querySelectorAll(".faq__item").forEach((faq) => {
          faq.classList.remove("active");
          faq.querySelector(".faq__content").style.removeProperty("max-height");
          faq.querySelector(".faq__content").style.removeProperty("padding-top");
          faq.querySelector(".faq__content").style.removeProperty("padding-bottom");
        });

        if (window.faqObserver !== undefined) window.faqObserver.disconnect();

        if (openFaq) {
          el.querySelector(".faq__content").style.maxHeight = el.querySelector(".faq__content").scrollHeight + "px";
          el.querySelector(".faq__content").style.paddingTop = "15px";
          el.querySelector(".faq__content").style.paddingBottom = "15px";
          el.classList.add("active");
          window.faqObserver = new ResizeObserver(
            throttle((observerEl) => {
              el = observerEl[0].target;
              el.querySelector(".faq__content").style.maxHeight = el.querySelector(".faq__content").scrollHeight - 30 + "px";
            }, 50)
          );
          window.faqObserver.observe(el);
        }
      })
    );
  }

  // //Default dropdown
  // let jsDropdowns = document.querySelectorAll(".js-dropdown")
  // if (jsDropdowns.length > 0) {
  //   document.querySelectorAll(".js-dropdown:not(.active) .js-dropdown-content").forEach(el => el.style.maxHeight = "0px");
  //   document.querySelectorAll(".js-dropdown.active .js-dropdown-content").forEach(el => el.style.maxHeight = el.scrollHeight + "px");
  //   jsDropdowns.forEach((el) =>
  //     el.querySelector('.js-dropdown-head').addEventListener("click", () => {
  //       let content = el.querySelector(".js-dropdown-content")
  //       el.classList.toggle("active");
  //       content.style.maxHeight = (el.classList.contains("active") ) ? content.scrollHeight + "px" : 0;
  //     })
  //   );
  // }
  function toggleDropdown(dropdown) {
    dropdown.classList.toggle("active");
    let content = dropdown.querySelector(".js-dropdown-content");
    content.style.maxHeight = dropdown.classList.contains("active") ? content.scrollHeight + "px" : "0px";
  }

  document.querySelectorAll(".js-dropdown").forEach(dropdown => {
    let content = dropdown.querySelector(".js-dropdown-content");
    let items = [...content.children];

    if (items.length > 5) {
      let extraDropdown = document.createElement("div");
      extraDropdown.classList.add("js-dropdown", "sub-dropdown");
      extraDropdown.innerHTML = `
        <div class="js-dropdown-content"></div>
        <div class="js-dropdown-head">Meer opties...</div>
      `;

      let extraContent = extraDropdown.querySelector(".js-dropdown-content");
      extraContent.append(...items.splice(5));
      content.append(extraDropdown);

      let extraHead = extraDropdown.querySelector(".js-dropdown-head");
      extraHead.addEventListener("click", () => {
        extraDropdown.classList.toggle("active");
        extraContent.style.maxHeight = extraDropdown.classList.contains("active") ? extraContent.scrollHeight + "px" : "0px";
        extraHead.textContent = extraDropdown.classList.contains("active") ? "Minder opties" : "Meer opties";

        // Update de hoofd-dropdown max-height door beide scrollHeights op te tellen
        content.style.maxHeight = dropdown.classList.contains("active")
          ? content.scrollHeight + (extraDropdown.classList.contains("active") ? extraContent.scrollHeight : 0) + "px"
          : "0px";
      });
    }

    dropdown.querySelector(".js-dropdown-head").addEventListener("click", () => toggleDropdown(dropdown));
  });




  const externalSections = document.querySelectorAll("main section.js-tag_external");
  if (externalSections.length > 0) {
    // externalSections.forEach((el, index) => {
    //   const blokClass = Array.from(el.classList).find(c => c.startsWith("glb-"));
    //   const blokName = snakeCase(`${blokClass ? blokClass.replace("glb-", "") : "blok"}_${index + 1}`);
    //   el.querySelectorAll("a").forEach((ext) => {
    //     if (!ext.href) return;
    //     try {
    //       const curUrl = new URL(ext.href, window.location.origin);
    //       if (curUrl.host !== window.location.host) {
    //         curUrl.searchParams.set("utm_source", window.location.host.replace("www.", ""));
    //         curUrl.searchParams.set("utm_medium", "referral");
    //         curUrl.searchParams.set("utm_campaign", snakeCase(window.location.pathname));
    //         curUrl.searchParams.set("utm_content", blokName);
    //         ext.href = curUrl.href;
    //       }
    //     } catch (e) {
    //       console.warn(`Ongeldige URL overgeslagen: ${ext.href}`, e);
    //     }
    //   });
    // });
  }

  //Form submit

  // document.querySelectorAll('.js-form').forEach((form) => {
  //   form.addEventListener('submit', async (e) => {

  //     //if(form.classList.contains('loading')) return
  //     e.preventDefault()

  //     let form = e.target
  //     let endpoint = form.dataset.url
  //     let data = new FormData(form)

  //     data.append("nonce", form.dataset.nonce);
  //     data.append("action", 'save_form');
  //     form.classList.add('loading')
  //     form.querySelector('.errors').innerHTML = ''
  //     let output = (await (await fetch(endpoint, {
  //       method: 'POST',
  //       body: data
  //     })).json())

  //     if(output.errors){
  //       form.classList.remove('loading')
  //       output.errors.forEach(el => {
  //         form.querySelector('.errors').innerHTML += '<p>'+ el + '</p>'
  //       })
  //     } else {
  //       window.location = form.dataset.thanksurl
  //     }
  //   })
  // })

  //Handler for tabs

  //Handler for mobile navigation
  const mainMenu = document.querySelector(".main-menu");
  const mobileMenu = document.querySelector(".bottom-bar");
  const mobileMenuTrigger = document.querySelector(
    ".main-bar__mobile-menu-trigger"
  );
  const menuCloseButton = document.querySelector(".menu-mobile-button-close");
  const menuArrowButton = document.querySelector(".menu-mobile-button-arrow");
  const mobileMenuOverlay = document.querySelector(".overlay-mobile");
  const uspListMobileHeader = document.querySelector(".bottom-bar .usp-list");
  let subMenu;

  mobileMenuTrigger.addEventListener("click", () => {
    toggleMenu();
  });

  menuArrowButton.addEventListener("click", () => {
    hideSubMenu();
    uspListMobileHeader.style.display = 'flex';
  });

  menuCloseButton.addEventListener("click", () => {
    toggleMenu();
  });

  mobileMenuOverlay.addEventListener("click", () => {
    toggleMenu();
  });

  function toggleMenu() {
    mobileMenu.classList.toggle("active");
    mobileMenuOverlay.classList.toggle("active");
  }

  mainMenu.addEventListener("click", (e) => {
    if (!mobileMenu.classList.contains("active")) {
      return;
    }

    if (e.target.closest(".menu-item-has-children")) {
      const hasChildren = e.target.closest(".menu-item-has-children");
      showSubMenu(hasChildren);
    }
  });

  function showSubMenu(hasChildren) {
    subMenu = hasChildren.querySelector(".menu-item__list");
    subMenu.classList.add("active");
    subMenu.style.animation = "slideLeft 0.5s ease forwards";
    const menuTitle = hasChildren.querySelector("a").childNodes[0].textContent;
    document.querySelector(".menu-mobile-title").innerHTML = menuTitle;
    document.querySelector(".header-mobile-menu").classList.add("active");
    uspListMobileHeader.style.display = 'none';
  }

  function hideSubMenu() {
    subMenu.style.animation = "slideRight 0.5s ease forwards";
    setTimeout(() => {
      subMenu.classList.remove("active");
    }, 300);

    document.querySelector(".menu-mobile-title").innerHTML = "";
    document.querySelector(".header-mobile-menu").classList.remove("active");
    uspListMobileHeader.style.display = 'flex';
  }

  //On scroll header styling

  function resizeNewHeaderOnScroll() {
    const distanceY = window.scrollY || document.documentElement.scrollTop,
      shrinkOn = 200,
      headerEl = document.querySelector(".header");
    if (distanceY > shrinkOn) {
      headerEl.classList.add("header--small");
    } else {
      headerEl.classList.remove("header--small");
    }
  }

  window.addEventListener("scroll", resizeNewHeaderOnScroll);

  ///// Open Cookie popup

  document.querySelectorAll(".open-cookie-popup").forEach(function (element) {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      CookieScript.instance.show();
    });
  });

  ///// Language toggle VDR

  if (document.querySelector("#vdr-language-switch") !== null) {
    let checkboxValue = JSON.parse(localStorage.getItem("checkboxValue")) || {
      "vdr-language-switch": false,
    };
    const checkbox = document.querySelector(
      "#auction-language-switch-wrap input[type='checkbox']"
    );
    const menuNL = document.querySelectorAll(".vdr-menu-nl");
    const menuENG = document.querySelectorAll(".vdr-menu-eng");
    const langInput = document.querySelector('input[name="lang"]');
    const searchInput = document.querySelector(
      '#auction-language-switch-wrap input[type="text"]'
    );

    function updateUI(isChecked) {
      langInput.value = isChecked ? "en" : "nl";
      searchInput.placeholder = isChecked
        ? "Search in auctions"
        : "Zoeken in veilingen";
      if (isChecked) {
        menuNL.forEach((el) => el.classList.remove("show-vdr-menu"));
        menuENG.forEach((el) => el.classList.add("show-vdr-menu"));
      } else {
        menuNL.forEach((el) => el.classList.add("show-vdr-menu"));
        menuENG.forEach((el) => el.classList.remove("show-vdr-menu"));
      }
    }

    checkbox.addEventListener("change", function () {
      checkboxValue[this.id] = this.checked;
      localStorage.setItem("checkboxValue", JSON.stringify(checkboxValue));
      updateUI(this.checked);
    });

    // Initialiseren van de UI bij het laden van de pagina
    checkbox.checked = checkboxValue["vdr-language-switch"] || false;
    updateUI(checkbox.checked);
  }

  //Handler for footer accordion
  document.querySelectorAll(".footer__navigation-group").forEach((el) =>
    el.addEventListener("click", (e) => {
      // Prevent toggling when clicking inside form elements
      if (e.target.closest("form, input, button, textarea, label")) return;

      if (window.faqFreez) return;
      window.faqFreez = true;
      setTimeout(() => {
        window.faqFreez = false;
      }, 620);

      let open = !el.classList.contains("active");
      document
        .querySelectorAll(".footer__navigation-group")
        .forEach((nav) => nav.classList.remove("active"));
      if (open) {
        el.classList.add("active");
      }
    })
  );

  //Handler for simpleParallax
  if (document.querySelectorAll(".glb-parallax-section").length > 0) {
    let parallaxImages = document.querySelectorAll(".glb-parallax-section img");
    new simpleParallax(parallaxImages, { maxTransition: 99 });
  }
  //[TODO] make this primary parallax handler
  //[TODO] calculate if speed doesnt render parallax value greater than content
  //       so the content covers the container
  if (document.querySelectorAll(".gwk-parallax").length > 0) {
    let parallaxItems = [].slice.call(
      document.querySelectorAll(".gwk-parallax")
    );
    if (
      "IntersectionObserver" in window &&
      "IntersectionObserverEntry" in window
    ) {
      // Intersection Observer Configuration
      const observerOptions = {
        root: null,
        rootMargin: "0px 0px",
        threshold: 0,
      };
      let observer = new IntersectionObserver(handleIntersect, observerOptions);
      let el;
      function handleIntersect(entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            el = entry.target;
            window.addEventListener("scroll", parallax, false);
          } else {
            window.removeEventListener("scroll", parallax, false);
          }
        });
      }
      parallaxItems.forEach(function (parallaxItems) {
        observer.observe(parallaxItems);
      });
      let parallax = function () {
        requestAnimationFrame(() => {
          let speed = el.dataset?.speed || 0.2;
          let offset = 0;
          amount = Math.round(
            (el.parentNode.getBoundingClientRect().top -
              (window.innerHeight + offset)) *
            speed
          );
          el.style.webkitTransform = "translateY(-" + Math.abs(amount) + "px)";
        });
      };
    }
  }

  //Event Listener for footer newsletter block
  const form = document.getElementById('mailchimp-subscribe-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('footer-subscribe-input');
      const responseEl = document.querySelector('.footer__subscribe--response');
      const email = input.value.trim();

      // Clear previous state
      responseEl.innerHTML = '';
      responseEl.classList.remove('success', 'error');
      responseEl.style.display = 'none';

      fetch('/wp-admin/admin-ajax.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          action: 'subscribe_user',
          email: email
        }).toString()
      })
        .then(res => res.json())
        .then(response => {
          if (response.success) {
            input.value = '';
            input.disabled = true;
            responseEl.innerHTML = '<span class="gico gico-check-filled"></span> Bedankt voor je inschrijving!';
            responseEl.classList.add('success');
          } else {
            responseEl.innerHTML = '<span class="gico gico-cross"></span> ' + (response.data || 'Er ging iets mis. Probeer het opnieuw.');
            responseEl.classList.add('error');
          }
          responseEl.style.display = 'block';
        })
        .catch(error => {
          responseEl.innerHTML = '<span class="gico  gico-cross"></span> Er trad een netwerkfout op. Probeer het later opnieuw.';
          responseEl.classList.add('error');
          responseEl.style.display = 'block';
        });
    });
  }


  const uspLists = document.querySelectorAll('.usp-list');

  if(uspLists) {
    uspLists.forEach((list) => {

        const items = Array.from(list.querySelectorAll('li'));
        if (items.length <= 1) return;

        let currentIndex = 0;
        const visibleClass = 'is-visible';

        items.forEach((item, index) => {
            item.classList.toggle(visibleClass, index === 0);
        });

        setInterval(() => {
            items[currentIndex].classList.remove(visibleClass);
            currentIndex = (currentIndex + 1) % items.length;
            items[currentIndex].classList.add(visibleClass);
        }, 3000);

    });
  }

  const animationWrappers = document.querySelectorAll('.glb-tekstblok-met-media .animation-wrapper');
  if (animationWrappers.length > 0 && 'IntersectionObserver' in window) {
    const animObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          animObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    animationWrappers.forEach((wrapper) => animObserver.observe(wrapper));
  } else if (animationWrappers.length > 0) {
    animationWrappers.forEach((wrapper) => wrapper.classList.add('is-in-view'));
  }
});

