// Clicking a sidebar item scrolls its heading to this distance from the top.
const CURRENT_HEADING_OFFSET = 100;
// One pixel lower, so a heading scrolled to the offset counts as current.
const CURRENT_HEADING_LINE = CURRENT_HEADING_OFFSET + 1;

export function enableScrollToTop() {
  const scrollToTopBtn = document.getElementById('scrollToTopBtn');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      scrollToTopBtn.classList.remove('hidden');
    } else {
      scrollToTopBtn.classList.add('hidden');
    }
  });

  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

export function setupSidebar() {
  const h1Elements = document.querySelectorAll('h1');
  const h2Elements = document.querySelectorAll('article h2');

  if (h2Elements.length == 0) {
    return;
  }

  h1Elements.forEach(function (element) {
    appendSidebarItem(element, 'h1');
  });

  const sidebarItems = new Map();
  h2Elements.forEach(function (element) {
    sidebarItems.set(element, appendSidebarItem(element, 'h2'));
  });

  setupSidebarItems(sidebarItems);
}

function setupSidebarItems(sidebarItems) {
  const headings = Array.from(sidebarItems.keys());
  let clickedHeading = null;

  function updateHighlight() {
    const windowBottom = window.scrollY + window.innerHeight;
    const scrolledToEnd = Math.ceil(windowBottom) >= document.documentElement.scrollHeight;
    let currentHeading = null;

    if (!scrolledToEnd) {
      clickedHeading = null;
    }

    // Headings near the end of the page can't scroll up to the line, so there
    // highlight the clicked heading, or else the last one.
    if (scrolledToEnd && clickedHeading) {
      currentHeading = clickedHeading;
    } else if (scrolledToEnd && window.scrollY > 0) {
      currentHeading = headings[headings.length - 1];
    } else {
      headings.forEach(function (heading) {
        if (heading.getBoundingClientRect().top < CURRENT_HEADING_LINE) {
          currentHeading = heading;
        }
      });
    }

    sidebarItems.forEach(function (item, heading) {
      item.classList.toggle('sidebar-item-active', heading === currentHeading);
    });
  }

  // Fire as an element starts and finishes crossing the line.
  const observer = new IntersectionObserver(updateHighlight, {
    rootMargin: `-${CURRENT_HEADING_LINE}px 0px 0px 0px`,
    threshold: [0, 1]
  });

  // Watch the content around the headings too. A scrollbar jump can move a
  // heading past the line without it ever coming into view.
  const containers = new Set(headings.map(function (heading) {
    return heading.parentElement;
  }));
  containers.forEach(function (container) {
    Array.from(container.children).forEach(function (element) {
      observer.observe(element);
    });
  });

  // The footer ends the page, so it is only fully in view at the very end.
  const footer = document.querySelector('footer');
  if (footer) {
    observer.observe(footer);
  }

  sidebarItems.forEach(function (item, heading) {
    item.addEventListener('click', function () {
      window.scrollTo(0, heading.offsetTop - CURRENT_HEADING_OFFSET);
      clickedHeading = heading;
      updateHighlight();
    });
  });
}

export function saveAndRestoreNavigationPosition() {
  var scrollPosition = sessionStorage.getItem('scrollPosition');
  if (scrollPosition !== undefined) {
    document.querySelector('#navigation-sidebar').scrollTop = parseInt(scrollPosition);
  }
  document.querySelector('#navigation-sidebar').addEventListener('click', function() {
    var scrollPosition = document.querySelector('#navigation-sidebar').scrollTop;
    sessionStorage.setItem('scrollPosition', scrollPosition);
    console.log('clicked')
  });
};

function appendSidebarItem(heading, tagName) {
  const sidebar = document.querySelector('.sidebar');
  const newItem = document.createElement('a');
  newItem.textContent = heading.textContent;
  if (tagName === 'h1') {
    newItem.classList.add('sidebar-item', 'text-green-500', 'block');
  }
  else if (tagName === 'h2') {
    newItem.classList.add('sidebar-item-h2', 'text-gray-500', 'hover:text-green-400', 'ml-4', 'block', 'cursor-pointer');
  }
  sidebar.appendChild(newItem);

  return newItem;
}
