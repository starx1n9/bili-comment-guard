// ==UserScript==
// @name         B站评论装扮防误点
// @namespace    local.bili.comment
// @version      2.0.0
// @description  隐藏视频评论右侧的装扮卡片及透明点击区域。
// @match        https://www.bilibili.com/video/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const card = 'bili-comment-user-sailing-card';
  const fallback = 'a[href*="/h5/mall/equity-link/collect-home"][href*="part=card_bg"][href*="from=reply"]:has(> .cardBgRoot)';
  const watched = new WeakSet();
  const pending = new WeakSet();

  function inspect(el) {
    const name = el.localName;
    if (name === card || (el.id === 'ornament' &&
        (el.getRootNode().host?.localName.startsWith('bili-comment') || el.querySelector(card))) ||
        (name === 'a' && el.matches(fallback))) {
      const box = name === card && el.parentElement?.id === 'ornament' ? el.parentElement : el;
      box.style.setProperty('display', 'none', 'important');
      return;
    }
    if (!name.startsWith('bili-')) return;
    if (el.shadowRoot) watch(el.shadowRoot);
    else if (!pending.has(el) && name.startsWith('bili-comment')) {
      pending.add(el);
      customElements.whenDefined(name).then(() => {
        if (el.isConnected && el.shadowRoot) watch(el.shadowRoot);
      });
    }
  }

  function scan(node) {
    if (node.nodeType === 1) inspect(node);
    for (const el of node.querySelectorAll('*')) inspect(el);
  }

  function watch(root) {
    if (watched.has(root)) return;
    watched.add(root);
    new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType === 1 && node.isConnected) scan(node);
        }
      }
    }).observe(root, { childList: true, subtree: true });
    scan(root);
  }

  watch(document);
})();
