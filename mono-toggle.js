(async function MonoStereoToggle() {
  const BTN_ID = "spicetify-mono-toggle-btn";
  if (window.__monoToggleInitialized) return;
  window.__monoToggleInitialized = true;

  while (!Spicetify?.Platform?.SettingsAPI?.playback?.monoAudio) {
    await new Promise((r) => setTimeout(r, 200));
  }

  const monoAudio = Spicetify.Platform.SettingsAPI.playback.monoAudio;
  let isMono = false;
  let isBusy = false;

  const makeIcon = (mono) => {
    const color = mono ? "#1ed760" : "var(--spice-subtext, #b3b3b3)";
    const letter = mono ? "M" : "S";
    const dot = mono ? `<circle cx="8" cy="14.7" r="1.2" fill="#1ed760"/>` : "";
    return `
      <svg viewBox="0 0 16 16" width="16" height="16" style="display:block;">
        <rect x="1.5" y="1" width="13" height="11.5" rx="2.5" fill="none" stroke="${color}" stroke-width="1.4"/>
        <text x="8" y="9.3" text-anchor="middle" fill="${color}" font-size="7.8" font-weight="700" font-family="system-ui, sans-serif">${letter}</text>
        ${dot}
      </svg>`;
  };

  function updateButtonUI(btn) {
    if (!btn) return;
    btn.innerHTML = makeIcon(isMono);
    const label = isMono
      ? "Audio: Mono (click to switch to Stereo)"
      : "Audio: Stereo (click to switch to Mono)";
    btn.title = label;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("aria-pressed", String(isMono));
  }

  async function handleToggle(e) {
    e.stopPropagation();
    if (isBusy) return;
    isBusy = true;

    try {
      const next = !isMono;
      await monoAudio.setValue(next);
      const verified = await monoAudio.getValue();
      isMono = typeof verified === "boolean" ? verified : next;
      updateButtonUI(document.getElementById(BTN_ID));
      Spicetify.showNotification?.(`Audio mode: ${isMono ? "Mono" : "Stereo"}`);
    } catch (err) {
      console.error("[MonoToggle] Toggle failed:", err);
      Spicetify.showNotification?.(
        "Failed to toggle Mono / Stereo, please check the console",
        true
      );
    } finally {
      isBusy = false;
    }
  }

  function createButton() {
    const btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.type = "button";
    btn.style.cssText = [
      "display:inline-flex",
      "align-items:center",
      "justify-content:center",
      "width:32px",
      "height:32px",
      "padding:0",
      "margin:0",
      "background:transparent",
      "border:none",
      "cursor:pointer",
      "flex-shrink:0",
      "opacity:0.9",
    ].join(";");
    btn.addEventListener("mouseenter", () => (btn.style.opacity = "1"));
    btn.addEventListener("mouseleave", () => (btn.style.opacity = "0.9"));
    btn.addEventListener("click", handleToggle);
    updateButtonUI(btn);
    return btn;
  }

  const ANCHOR_SELECTORS = [
    'button[data-testid="control-button-queue"]',
    'button[data-testid="lyrics-button"]',
    'button[data-testid="fullscreen-mode-button"]',
    '[data-testid="volume-bar"]',
    'button[data-testid="control-button-npv"]',
  ];

  function findInsertionTarget() {
    for (const sel of ANCHOR_SELECTORS) {
      let node = document.querySelector(sel);
      if (!node) continue;

      let steps = 0;
      while (
        node.parentElement &&
        node.parentElement.children.length <= 1 &&
        steps < 3
      ) {
        node = node.parentElement;
        steps++;
      }
      if (node.parentElement) return { parent: node.parentElement, before: node };
    }
    return null;
  }

  function mountButton() {
    if (document.getElementById(BTN_ID)) return true;
    const target = findInsertionTarget();
    if (!target) return false;

    target.parent.insertBefore(createButton(), target.before);
    console.log("[MonoToggle] Button mounted to:", target.parent);
    return true;
  }

  try {
    isMono = Boolean(await monoAudio.getValue());
  } catch (err) {
    console.warn("[MonoToggle] getValue failed, using cached value:", err);
    isMono = Boolean(monoAudio.value);
  }

  mountButton();

  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled || document.getElementById(BTN_ID)) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      mountButton();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });

  if (typeof monoAudio.subValue === "function") {
    try {
      monoAudio.subValue((payload) => {
        const next =
          typeof payload === "boolean"
            ? payload
            : typeof payload?.value === "boolean"
              ? payload.value
              : typeof monoAudio.value === "boolean"
                ? monoAudio.value
                : null;

        if (next !== null && next !== isMono) {
          isMono = next;
          updateButtonUI(document.getElementById(BTN_ID));
        }
      });
    } catch (err) {
      console.warn("[MonoToggle] subValue subscription failed:", err);
    }
  }
})();
