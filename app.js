$(function () { // jQuery DOM-ready to run the new features

  // dynamic nav rendering + smooth scroll
  const menu = [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'Education', href: '#education' }
  ]; // build the menu model used to render the header links
  const $navList = $('#navList'); // anchor container to inject items
  $navList.empty(); // clear any leftover items
  menu.forEach(m => { // add each item and enable smooth scrolling on click
    const $a = $('<a/>', { href: m.href, text: m.label });
    $a.on('click', function (e) {
      e.preventDefault();
      const target = $(this.getAttribute('href'));
      if (!target.length) return;
      $('html, body').animate({ scrollTop: target.offset().top - 12 }, 400);
    });
    $navList.append($a);
  });

  // skills array + CRUD with validation, callbacks, and animations
  const $skillsUl = $('#skills ul.skills');
  const $skillInput = $('#skillInput');
  const $skillForm = $('#skillForm');
  const $skillSearch = $('#skillSearch'); // live search field above the list

  let skills = $skillsUl.find('li').map(function(){ return $(this).text().trim(); }).get();

  const renderSkills = (list) => { // draw the list with edit/remove actions
    $skillsUl.empty();
    list.forEach((name, idx) => {
      const $li = $('<li/>');
      const $title = $('<span/>', { text: name, css: { marginRight: '8px' }});
      const $edit = $('<button/>', { text: 'Edit', class: 'btn btn-secondary', css:{padding:'4px 8px',marginRight:'6px'}});
      const $del = $('<button/>', { text: 'Delete', class: 'btn btn', css:{padding:'4px 8px'}});
      $li.append($title, $edit, $del).hide().slideDown(150);
      $li.attr('data-index', idx);
      $skillsUl.append($li);
    });
  };

  const exists = (name) => skills.some(s => s.toLowerCase() === name.toLowerCase());

  const addSkill = (name, onOk, onFail) => { // higher-order add with callbacks
    if (!name || exists(name)) return onFail && onFail();
    skills = [...skills, name];
    onOk && onOk();
  };

  const updateSkill = (idx, name, onOk, onFail) => { // update with validation
    if (!name || exists(name)) return onFail && onFail();
    skills[idx] = name;
    onOk && onOk();
  };

  const removeSkill = (idx, onOk) => { // remove by index
    skills.splice(idx, 1);
    onOk && onOk();
  };

  renderSkills(skills);

  $('#addSkillBtn').on('click', function () { // add action
    const val = $skillInput.val().trim();
    addSkill(val,
      () => { renderSkills(filterSkills($skillSearch.val())); $skillInput.val(''); },
      () => { $skillInput.stop(true,true).fadeOut(80).fadeIn(80); }
    );
  });

  $skillInput.on('keydown', function (e) { // keyboard: Enter to add, Esc to clear
    if (e.key === 'Enter') { e.preventDefault(); $('#addSkillBtn').click(); }
    if (e.key === 'Escape') { $(this).val(''); $skillSearch.val(''); renderSkills(skills); }
  });

  $skillsUl.on('click', 'button:contains("Edit")', function () { // edit action
    const idx = $(this).closest('li').data('index');
    const current = skills[idx];
    const next = window.prompt('Edit skill:', current) || '';
    updateSkill(idx, next.trim(),
      () => { renderSkills(filterSkills($skillSearch.val())); },
      () => { $(this).stop(true,true).fadeOut(80).fadeIn(80); }
    );
  });

  $skillsUl.on('click', 'button:contains("Delete")', function () { // delete action
    const $li = $(this).closest('li');
    const idx = $li.data('index');
    removeSkill(idx, () => {
      $li.slideUp(120, () => { renderSkills(filterSkills($skillSearch.val())); });
    });
  });

  const filterSkills = (q) => { // live filter helper
    const query = (q || '').toLowerCase();
    return !query ? skills : skills.filter(s => s.toLowerCase().includes(query));
  };

  $skillSearch.on('input', function () { // live search typing
    renderSkills(filterSkills($(this).val()));
  });

  // projects array + jQuery rendering + sort by deadline
  const projects = [
    { title:'Santander Wallet', description:'Wallet for in-store and online payments built with a team at Banco Santander.', deadline:new Date('2026-06-30'), imageURL:'Wallet.png' },
    { title:'Remote-Control Car', description:'Physical RC car project; responsible for code and design.', deadline:new Date('2024-05-15'), imageURL:'Car.png' },
    { title:'Portfolio Website', description:'Personal portfolio with dynamic sections and theming.', deadline:new Date('2025-12-31'), imageURL:'' }
  ]; // provide imageURL and deadline for each project

  const $projectList = $('#projectList');

  const statusOf = (d) => d > new Date() ? 'Ongoing' : 'Completed';

  const renderProjects = (arr) => { // build the cards from the array
    $projectList.empty();
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      const $col = $('<div/>', { class:'col' });
      const $card = $('<div/>', { class:'card h-100', css:{border:'1px solid #ccc',borderRadius:'8px',background:'var(--card-bg)'}});
      if (p.imageURL) {
        $card.append($('<img/>', {
          src: p.imageURL, alt: p.title + ' image',
          css:{width:'100%',height:'140px',objectFit:'cover',borderTopLeftRadius:'8px',borderTopRightRadius:'8px'}
        }));
      }
      const $body = $('<div/>', { class:'card-body', css:{padding:'12px'}});
      $body.append($('<h5/>', { class:'card-title', text:p.title, css:{margin:'0 0 8px 0'}}));
      $body.append($('<p/>', { class:'card-text', text:p.description, css:{margin:'0 0 8px 0'}}));
      $body.append($('<p/>', { class:'card-text', html:`<small class="text-muted">Deadline: ${p.deadline.toISOString().slice(0,10)} — Status: <strong>${statusOf(p.deadline)}</strong></small>`, css:{margin:'0'}}));
      $card.append($body);
      $col.append($card).hide().fadeIn(150);
      $projectList.append($col);
    }
  };

  renderProjects(projects);

  $('#sortAsc').on('click', function () { // sort earliest → latest
    const sorted = [...projects].sort((a,b)=>a.deadline-b.deadline);
    renderProjects(sorted);
  });

  $('#sortDesc').on('click', function () { // sort latest → earliest
    const sorted = [...projects].sort((a,b)=>b.deadline-a.deadline);
    renderProjects(sorted);
  });

  // existing features kept: resume counter, dynamic tables, theme + style controls
  const resumeBtn = document.querySelector('a[download]');
  const countEl = document.getElementById('resumeCount');
  let count = parseInt(localStorage.getItem('resumeDownloadCount') || '0', 10);
  if (countEl) countEl.textContent = String(count);
  if (resumeBtn) resumeBtn.addEventListener('click', () => {
    count += 1;
    localStorage.setItem('resumeDownloadCount', String(count));
    if (countEl) countEl.textContent = String(count);
  });

  const experienceData = [
    { company: 'Santander', role: 'Project & Product Manager intern', start: '2023-06', end: '2023-09' },
    { company: 'EDP', role: 'AI Assistant', start: '2024-06', end: '2024-08' }
  ];
  const educationData = [
    { institution: 'Universidad Carlos III de Madrid', program: 'CS & Business', start: '2019', end: 'Present' },
    { institution: 'University of Minnesota', program: 'Exchange', start: '2023', end: '2024' },
    { institution: 'Northern Arizona University (NAU)', program: 'Exchange', start: '2024', end: '2025' }
  ];
  function buildTable(containerId, headers, rows) {
    const host = document.getElementById(containerId);
    if (!host) return;
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');
    const trHead = document.createElement('tr');
    headers.forEach(h => { const th = document.createElement('th'); th.textContent = h; trHead.appendChild(th); });
    thead.appendChild(trHead);
    rows.forEach(r => {
      const tr = document.createElement('tr');
      Object.values(r).forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    table.appendChild(thead); table.appendChild(tbody);
    host.innerHTML = ''; host.appendChild(table);
  }
  buildTable('experienceDynamic', ['Company', 'Role', 'Start', 'End'], experienceData);
  buildTable('educationDynamic', ['Institution', 'Program', 'Start', 'End'], educationData.map(e => ({institution:e.institution, program:e.program, start:e.start, end:e.end})));

  const toggleBtn = document.getElementById('themeToggle');
  const fontSizeCtl = document.getElementById('fontSizeControl');
  const bgCtl = document.getElementById('bgColorControl');
  if (toggleBtn) toggleBtn.addEventListener('click', () => { document.body.classList.toggle('light'); });
  if (fontSizeCtl) fontSizeCtl.addEventListener('input', () => { document.documentElement.style.setProperty('--font-base', fontSizeCtl.value + 'px'); });
  if (bgCtl) bgCtl.addEventListener('input', () => { document.documentElement.style.setProperty('--brand-bg', bgCtl.value); });

});
