/* Edit team members here. Keep image paths inside imgs/team/. */
(() => {
  'use strict';
  const team = {
    owners: [
      { name: 'Abo Meshal', discord: '65nw', image: 'imgs/team/abo.jpg', role: 'OWNER', caption: 'NC OWNER' },
      { name: 'ابو شراره', discord: '.nc.4', image: 'imgs/team/nc4.jpg', role: 'OWNER', caption: 'NC OWNER' }
    ],
    founders: [
      { name: '3bady', discord: '.3ba.', image: 'imgs/team/3ba.jpg', role: 'FOUNDER', caption: 'NC FOUNDER' },
      { name: 'Al-Juhani', discord: 'mr7san', image: 'imgs/team/jhni.jpg', role: 'FOUNDER', caption: 'NC FOUNDER' }
    ],
    creative: [
      { name: 'Lord7sn', discord: '7sna', image: 'imgs/team/7sn.jpg', role: 'CREATIVE TEAM', caption: 'CREATIVE TEAM' }
    ],
    /* Add staff members by copying one object, then change the details. */
    staff: [
      { placeholder: true }, { placeholder: true }, { placeholder: true },
      { placeholder: true }, { placeholder: true }, { placeholder: true }
    ]
  };

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function card(member, index, featured) {
    if (member.placeholder) {
      return `<article class="member-card placeholder"><div class="member-visual"><span class="member-number">${String(index + 1).padStart(2,'0')}</span><span class="member-monogram">NC</span></div><div class="member-copy"><span class="member-role">STAFF MEMBER</span><h3>يُضاف الاسم لاحقًا</h3><span class="member-caption">مكان مخصص لأحد أعضاء الإدارة</span></div></article>`;
    }
    const initials = esc(member.name.trim().slice(0,2).toUpperCase());
    return `<article class="member-card ${featured ? 'featured' : ''}">
      <div class="member-visual"><span class="member-number">${String(index + 1).padStart(2,'0')}</span><span class="member-monogram">${initials}</span>
      <img src="${esc(member.image)}" alt="${esc(member.name)}" loading="lazy" onerror="this.remove()"></div>
      <div class="member-copy"><span class="member-role">${esc(member.role)}</span><h3>${esc(member.name)}</h3>
      <span class="member-handle">${esc(member.discord)}</span><span class="member-rule"></span><span class="member-caption">${esc(member.caption || member.role)}</span></div>
    </article>`;
  }
  function render(id, members, featured = false) {
    const root = document.getElementById(id);
    if (root) root.innerHTML = members.map((m, i) => card(m, i, featured)).join('');
  }
  render('ownersGrid', team.owners, true);
  render('foundersGrid', team.founders, true);
  render('creativeGrid', team.creative);
  render('staffGrid', team.staff);
  const count = document.getElementById('staffCount');
  if (count) count.textContent = String(team.staff.length).padStart(2,'0');
})();