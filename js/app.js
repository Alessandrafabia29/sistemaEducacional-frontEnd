const DEFAULT_PROGRAMAS = [
  { id: 1, nome: 'Extensão em Engenharia de Software', tipo: 'Extensão', carga: 60, periodo: '2026/2', status: 'Ativo' },
  { id: 2, nome: 'Monitoria de Algoritmos e Estruturas de Dados', tipo: 'Ensino', carga: 40, periodo: '2026/2', status: 'Ativo' },
  { id: 3, nome: 'Iniciação Científica em IA Aplicada', tipo: 'Pesquisa', carga: 120, periodo: 'Anual 2026', status: 'Ativo' }
];

const DEFAULT_PARTICIPANTES = [
  { id: 1, nome: 'Ana Beatriz Faria', matricula: '20012323', curso: 'Eng. de Software', status: 'Presente', selected: false },
  { id: 2, nome: 'Bruno Oliveira', matricula: '21113456', curso: 'Eng. de Software', status: 'Presente', selected: false },
  { id: 3, nome: 'Carla Mendes', matricula: '21333456', curso: 'Eng. de Software', status: 'Justificada', selected: false },
  { id: 4, nome: 'Diego Ferreira', matricula: '21111567', curso: 'Eng. de Software', status: 'Ausente', selected: false },
  { id: 5, nome: 'Eduarda Lima', matricula: '21345678', curso: 'Eng. de Software', status: 'Presente', selected: false }
];

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignora erro de armazenamento
  }
}

const state = {
  perfilAcesso: 'Aluno',
  usuarioAtivo: true,
  programas: loadStorage('siges_programas', DEFAULT_PROGRAMAS),
  participantes: loadStorage('siges_participantes', DEFAULT_PARTICIPANTES),
  searchQuery: ''
};

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  const colors = type === 'success'
    ? 'border-emerald-500/50 bg-[#0b1f1a]/95 text-emerald-300'
    : type === 'error'
      ? 'border-rose-500/50 bg-[#1f0d12]/95 text-rose-300'
      : 'border-slate-500/40 bg-[#0d191f]/95 text-slate-200';

  toast.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-xl text-sm font-medium flex items-center gap-2.5 transition-all duration-300 ${colors}`;
  toast.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '!' : '•'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// Menu mobile e Modal Sair (comuns às 3 páginas)
document.addEventListener('DOMContentLoaded', () => {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const sidebarNav = document.getElementById('sidebarNav');
  if (mobileMenuBtn && sidebarNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = sidebarNav.classList.contains('hidden');
      sidebarNav.classList.toggle('hidden', !isHidden);
      sidebarNav.classList.toggle('flex', isHidden);
    });
  }

  const logoutModal = document.getElementById('logoutModal');
  const logoutBtn = document.getElementById('logoutBtn');
  const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
  const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');

  if (logoutBtn && logoutModal) {
    logoutBtn.addEventListener('click', () => {
      logoutModal.classList.remove('hidden');
      logoutModal.classList.add('flex');
    });
  }
  if (cancelLogoutBtn && logoutModal) {
    cancelLogoutBtn.addEventListener('click', () => {
      logoutModal.classList.add('hidden');
      logoutModal.classList.remove('flex');
    });
  }
  if (confirmLogoutBtn && logoutModal) {
    confirmLogoutBtn.addEventListener('click', () => {
      logoutModal.classList.add('hidden');
      logoutModal.classList.remove('flex');
      showToast('Sessão encerrada com segurança.', 'info');
    });
  }

  document.querySelectorAll('[data-reset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const form = document.getElementById(btn.dataset.reset);
      if (form) form.reset();
      showToast('Alterações descartadas.', 'info');
    });
  });

  // Página 1: Usuários
  const formUsuario = document.getElementById('formUsuario');
  if (formUsuario) {
    const userCpf = document.getElementById('userCpf');
    const cpfBadge = document.getElementById('cpfBadge');

    userCpf.addEventListener('input', (e) => {
      let digits = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (digits.length > 9) {
        e.target.value = digits.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
      } else if (digits.length > 6) {
        e.target.value = digits.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
      } else if (digits.length > 3) {
        e.target.value = digits.replace(/(\d{3})(\d{1,3})/, '$1.$2');
      } else {
        e.target.value = digits;
      }
      const valid = digits.length === 11;
      userCpf.classList.toggle('input-valid-glow', valid);
      cpfBadge.textContent = valid ? '✓ válido' : 'incompleto';
      cpfBadge.className = valid
        ? 'absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/40'
        : 'absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30';
    });

    document.querySelectorAll('[data-perfil]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.perfilAcesso = btn.dataset.perfil;
        document.querySelectorAll('[data-perfil]').forEach((b) => {
          const active = b.dataset.perfil === state.perfilAcesso;
          b.classList.toggle('active', active);
          b.classList.toggle('text-white', active);
          b.classList.toggle('text-slate-400', !active);
        });
      });
    });

    const situacaoToggle = document.getElementById('userSituacaoToggle');
    const situacaoLabel = document.getElementById('userSituacaoLabel');
    situacaoToggle.addEventListener('click', () => {
      state.usuarioAtivo = !state.usuarioAtivo;
      situacaoToggle.classList.toggle('on', state.usuarioAtivo);
      situacaoToggle.setAttribute('aria-checked', String(state.usuarioAtivo));
      situacaoLabel.textContent = state.usuarioAtivo ? '• ATIVO' : '• INATIVO';
      situacaoLabel.className = state.usuarioAtivo
        ? 'text-xs font-bold tracking-wider text-emerald-400 uppercase'
        : 'text-xs font-bold tracking-wider text-slate-400 uppercase';
    });

    formUsuario.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('userNome').value.trim();
      const matricula = document.getElementById('userMatricula').value.trim();

      if (state.perfilAcesso === 'Aluno' && matricula) {
        if (!state.participantes.some((p) => p.matricula === matricula)) {
          state.participantes.push({
            id: Date.now(),
            nome,
            matricula,
            curso: 'Eng. de Software',
            status: 'Presente',
            selected: false
          });
          saveStorage('siges_participantes', state.participantes);
        }
      }
      showToast(`Usuário "${nome}" (${state.perfilAcesso}) salvo com sucesso!`);
    });
  }

  // Página 2: Programas
  const formPrograma = document.getElementById('formPrograma');
  if (formPrograma) {
    formPrograma.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('progNome').value.trim();
      const tipo = document.getElementById('progTipo').value;
      const carga = document.getElementById('progCarga').value;
      const periodo = document.getElementById('progPeriodo').value;
      const status = document.getElementById('progStatus').value;

      state.programas.push({
        id: Date.now(),
        nome,
        tipo,
        carga: Number(carga),
        periodo,
        status
      });
      saveStorage('siges_programas', state.programas);
      showToast(`Programa "${nome}" cadastrado com sucesso!`);
      e.target.reset();
    });
  }

  // Página 3: Frequência
  const formFrequencia = document.getElementById('formFrequencia');
  if (formFrequencia) {
    const freqPrograma = document.getElementById('freqPrograma');
    freqPrograma.innerHTML = '<option value="">Selecione o programa</option>';
    state.programas.forEach((prog) => {
      const opt = document.createElement('option');
      opt.value = prog.id;
      opt.textContent = `${prog.nome} (${prog.periodo})`;
      freqPrograma.appendChild(opt);
    });

    const getStatusClass = (status) =>
      status === 'Presente' ? 'status-presente' : status === 'Justificada' ? 'status-justificada' : 'status-ausente';

    const tbody = document.getElementById('participantesTbody');
    const selectAll = document.getElementById('selectAllParticipantes');
    const buscarInput = document.getElementById('buscarParticipante');

    function renderParticipantes() {
      const query = state.searchQuery.toLowerCase();
      const filtered = state.participantes.filter(
        (p) => p.nome.toLowerCase().includes(query) || p.matricula.toLowerCase().includes(query)
      );

      if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-sm text-slate-400">Nenhum participante encontrado. Clique em <strong>+ Adicionar</strong> para incluir.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map((p) => `
        <tr class="hover:bg-white/[0.025] transition-colors">
          <td class="py-3 px-4">
            <input type="checkbox" data-check-id="${p.id}" ${p.selected ? 'checked' : ''} class="w-4 h-4 rounded border-slate-600 bg-slate-800 accent-emerald-500 cursor-pointer" />
          </td>
          <td class="py-3 px-4 font-medium text-slate-200">${p.nome}</td>
          <td class="py-3 px-4 text-slate-300 font-mono text-xs">${p.matricula}</td>
          <td class="py-3 px-4 text-slate-300">${p.curso}</td>
          <td class="py-3 px-4">
            <select data-status-id="${p.id}" class="status-pill ${getStatusClass(p.status)}">
              <option value="Presente" ${p.status === 'Presente' ? 'selected' : ''}>Presente</option>
              <option value="Justificada" ${p.status === 'Justificada' ? 'selected' : ''}>Justificada</option>
              <option value="Ausente" ${p.status === 'Ausente' ? 'selected' : ''}>Ausente</option>
            </select>
          </td>
        </tr>
      `).join('');

      selectAll.checked = filtered.length > 0 && filtered.every((p) => p.selected);
    }

    tbody.addEventListener('change', (e) => {
      const checkId = e.target.dataset.checkId;
      const statusId = e.target.dataset.statusId;
      if (checkId) {
        const item = state.participantes.find((p) => String(p.id) === checkId);
        if (item) item.selected = e.target.checked;
        saveStorage('siges_participantes', state.participantes);
        renderParticipantes();
      }
      if (statusId) {
        const item = state.participantes.find((p) => String(p.id) === statusId);
        if (item) {
          item.status = e.target.value;
          e.target.className = `status-pill ${getStatusClass(item.status)}`;
          saveStorage('siges_participantes', state.participantes);
        }
      }
    });

    selectAll.addEventListener('change', (e) => {
      state.participantes.forEach((p) => { p.selected = e.target.checked; });
      saveStorage('siges_participantes', state.participantes);
      renderParticipantes();
    });

    buscarInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim();
      renderParticipantes();
    });

    document.getElementById('btnAddParticipante').addEventListener('click', () => {
      const val = buscarInput.value.trim();
      if (!val) {
        showToast('Digite uma matrícula ou nome para adicionar.', 'info');
        return;
      }
      const isNumeric = /^\d+$/.test(val);
      const newParticipant = {
        id: Date.now(),
        nome: isNumeric ? `Participante ${val}` : val,
        matricula: isNumeric ? val : String(Math.floor(21000000 + Math.random() * 8999999)),
        curso: 'Eng. de Software',
        status: 'Presente',
        selected: true
      };
      state.participantes.unshift(newParticipant);
      saveStorage('siges_participantes', state.participantes);
      state.searchQuery = '';
      buscarInput.value = '';
      renderParticipantes();
      showToast(`Participante "${newParticipant.nome}" adicionado à lista.`);
    });

    formFrequencia.addEventListener('submit', (e) => {
      e.preventDefault();
      const progName = freqPrograma.options[freqPrograma.selectedIndex]?.text || 'Programa';
      const presentes = state.participantes.filter((p) => p.status === 'Presente').length;
      showToast(`Frequência registrada em "${progName}" (${presentes}/${state.participantes.length} presentes).`);
    });

    renderParticipantes();
  }
});
