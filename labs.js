/* 송쌤과학 티처스테이션 — 홈의 두 묶음 목차. shell.js 가 window.SuiteLabs(S) 로 부른다. S = 껍데기가 빌려 주는 함수들. */
window.SuiteLabs = function (S) {
  'use strict';
  var el = S.el;
  S.groups.forEach(function (g) { var box = document.querySelector('[data-part="' + g.id + '"] .ss-index'); g.tools.forEach(function (t, i) {
    var name = S.short(t.id), li = el('li', 'ss-index__row sh-lab'), mid = el('span', 'sh-lab__text'), sub = el('span', 'sh-lab__sub'), acts = el('span', 'sh-lab__acts'), b = el('button', 'ss-btn', '열기');
    li.setAttribute('data-ss-tool', t.id); li.setAttribute('data-id', t.id); li.setAttribute('data-open', '');
    li.appendChild(el('span', 'ss-index__no', '0' + (i + 1))); li.appendChild(S.mark(t.id));
    mid.appendChild(el('span', 'ss-index__name', name)); sub.id = 'lab-sub-' + t.id; sub.appendChild(el('span', 'sh-lab__desc', t.tagline)); mid.appendChild(sub); li.appendChild(mid);
    b.type = 'button'; b.setAttribute('aria-label', name + ' 열기'); b.title = name + ' 열기'; b.setAttribute('aria-describedby', sub.id); acts.appendChild(b); li.appendChild(acts);
    li.addEventListener('click', function () { S.navigate(t.id); });
    box.appendChild(li);
  }); });
  return { paint: function () {} };
};
