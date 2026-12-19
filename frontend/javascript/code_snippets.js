import JSONEditor from "jsoneditor";

const LANGUAGE_NAMES = {
  bash: 'Bash',
  java: 'Java',
  json: 'JSON',
  objc: 'Objective-C',
  ruby: 'Ruby',
  swift: 'Swift',
  xml: 'XML',
};

const COPY_ICON = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const COPIED_ICON = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

// Returns the language the author wrote on the code block, or null. Never use
// the language hljs detects: it is often wrong, especially for shell commands.
function authoredLanguage(block) {
  // Kramdown puts the class on a wrapper <div> for fenced blocks. Hand-written
  // HTML has it on the <code> itself.
  const element = block.closest('[class*="language-"]');
  return element?.className.match(/(?:^|\s)language-(\S+)/)?.[1] ?? null;
}

export function enableCodeHighlighting() {
  document.querySelectorAll('pre code').forEach(block => {
    block.textContent = block.textContent.trim();

    // hljs doesn't look at the wrapper <div>, so tell it the language here.
    // This must run before highlighting, which adds its own language class.
    const language = authoredLanguage(block);
    if (language) {
      block.dataset.language = language;
      block.classList.add(`language-${language}`);
    }
  });
  hljs.highlightAll();
}

export function copyHeadingDirectLinks() {
  const headings = document.querySelectorAll('article h2, article h3, article h4, article h5, article h6, main h2, main h3, main h4, main h5, main h6');

  headings.forEach(function (heading) {
    const linkIcon = document.createElement('span');
    linkIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 22 22" id="direct-heading-link"><g fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round"><g stroke="#34D399" stroke-width="2" transform="translate(-981 -1753)"><g transform="translate(982 1754)"><path d="M8 11a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07L9.75 3.18"></path><path d="M12 9a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></g></g></g></svg>`
    linkIcon.style.cursor = 'pointer';
    linkIcon.style.position = 'relative';
    linkIcon.style.left = '10px';
    linkIcon.style.display = 'none';

    heading.appendChild(linkIcon);

    linkIcon.addEventListener('click', function (event) {
      event.stopPropagation();
      const id = heading.getAttribute('id');
      const url = window.location.href.split('#')[0] + '#' + id;
      navigator.clipboard.writeText(url);

      // Replace the link icon with a checkmark icon
      linkIcon.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5.5 12.5L10.150 17L19.5 8" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`

      // Automatically revert the checkmark to the link icon after 2 seconds
      setTimeout(function () {
        linkIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 22 22" id="direct-heading-link"><g fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round"><g stroke="#34D399" stroke-width="2" transform="translate(-981 -1753)"><g transform="translate(982 1754)"><path d="M8 11a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07L9.75 3.18"></path><path d="M12 9a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></g></g></g></svg>`
      }, 2000);
    });

    heading.addEventListener('mouseover', function () {
      linkIcon.style.display = 'inline-block'; // Show the link icon on hover
    });

    heading.addEventListener('mouseout', function () {
      linkIcon.style.display = 'none'; // Hide the link icon when not hovering
    });
  });
}

export function insertCodeSnippetCopyButtons() {
  document.querySelectorAll('pre code').forEach(block => {
    const pre = block.parentNode;

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    const header = document.createElement('div');
    header.className = 'code-block-header';

    const label = document.createElement('span');
    const language = block.dataset.language;
    if (language) {
      label.textContent = LANGUAGE_NAMES[language] ?? language;
    }

    header.append(label, createCopyButton(block));
    pre.replaceWith(wrapper);
    wrapper.append(header, pre);
  });
}

function createCopyButton(block) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';

  const icon = document.createElement('span');
  const text = document.createElement('span');
  text.setAttribute('aria-live', 'polite');
  button.append(icon, text);

  const show = (iconMarkup, message) => {
    icon.innerHTML = iconMarkup;
    text.textContent = message;
  };
  show(COPY_ICON, 'Copy');

  let resetTimer;
  button.addEventListener('click', async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(block.textContent);
    } catch (error) {
      console.error('Failed to copy code snippet:', error);
      copied = false;
    }

    button.classList.toggle('copied', copied);
    show(copied ? COPIED_ICON : COPY_ICON, copied ? 'Copied' : 'Copy failed');

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      button.classList.remove('copied');
      show(COPY_ICON, 'Copy');
    }, 2000);
  });

  return button;
}

export function initializeJSONEditor() {
  // Does the page have JSON data?
  const jsonTextElt = document.getElementById("json-data");
  if (!jsonTextElt) {
    return;
  }

  // Can we turn it into a JS object?
  const jsonData = JSON.parse(jsonTextElt.innerText);
  if (!jsonData) {
    return;
  }

  // create the editor
  const container = document.getElementById("json-editor");
  const options = {
    mode: 'code',
    modes: ['code', 'view'], // allowed modes
  }
  const editor = new JSONEditor(container, options);
  editor.set(jsonData);
}
