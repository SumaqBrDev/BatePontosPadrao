import '../css/style.css';

const app = document.querySelector('#app');

// --- Global State ---
const state = {
  view: 'login', // 'login', 'admin', 'colab', 'history', 'users', 'settings'
  user: {
    name: 'Matheus Morais',
    role: 'Professor'
  }
};

// --- Utilities ---
let clockInterval = null;
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  clockInterval = setInterval(() => {
    const el = document.querySelector('#liveClock');
    if (!el) {
      clearInterval(clockInterval);
      return;
    }
    const now = new Date();
    el.textContent = now.toLocaleTimeString('pt-BR');
  }, 1000);
}

function navigate(view) {
  state.view = view;
  render();
}

// Attach to window for inline onclicks
window.navigate = navigate;

// --- Templates ---

function getLoginTemplate() {
  return `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-surface-dark shadow-2xl rounded-2xl overflow-hidden border border-white/5">
        <div class="flex flex-col items-center pt-12 pb-8 px-8">
          <div class="w-56 mb-8">
            <img src="https://lh3.googleusercontent.com/aida/ADBb0uiXLMsgPqNP3w7oj10WPs4GO6JRPfm9t-yPVMKUdIDOeVoVz2Hs26_yLQbkuGxLRijoGHB_wQQoe_LRrLWzaFy25H0r1uPV74vyEGIpRl4Q3b70fd8IIzZno-9FHxltcRsRA9zybQthktuy_Gt-12h-X9yYp1tGRWHWEDVu2juUkYd-149jdTYxq27ivtcghoGqAp8LfHB7dmi6I3wOEfD3LSDUKSxmhK-7zLcMHNAMefJku0hweLSZIGPpasp3jxqnXbG5i66iUDM" 
                 alt="Jumper! Profissões e Idiomas" class="w-full h-auto object-contain">
          </div>
          <h1 class="text-white text-2xl font-black tracking-tight text-center uppercase">Bate Pontos</h1>
          <p class="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mt-2 text-center">Gestão de jornada eficiente</p>
        </div>

        <form class="px-8 pb-12 space-y-6" id="loginForm">
          <div class="space-y-2 text-white">
            <label class="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Usuário</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xl">person</span>
              <input type="text" id="username" placeholder="Seu usuário ou e-mail" required
                     class="w-full pl-12 pr-4 py-4 bg-background-dark border border-white/10 rounded-xl text-slate-100 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-slate-600 font-medium">
            </div>
          </div>

          <div class="space-y-2 text-white">
            <div class="flex justify-between items-center ml-1">
              <label class="block text-xs font-black text-slate-400 uppercase tracking-widest">Senha</label>
            </div>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xl">lock</span>
              <input type="password" id="password" placeholder="Digite sua senha" required
                     class="w-full pl-12 pr-12 py-4 bg-background-dark border border-white/10 rounded-xl text-slate-100 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-slate-600 font-medium">
            </div>
          </div>

          <button type="submit" 
                  class="w-full bg-primary hover:brightness-110 text-black font-black py-5 rounded-xl shadow-lg shadow-primary/10 transition-all transform active:scale-[0.98] flex items-center justify-center space-x-2 uppercase tracking-[0.15em] text-sm">
            <span>Entrar</span>
            <span class="material-symbols-outlined font-bold">arrow_forward</span>
          </button>
        </form>
      </div>
    </div>
  `;
}

function getAdminDashboardTemplate() {
  return `
    <div class="min-h-screen bg-background-dark pb-32 text-white">
      <header class="sticky top-0 z-50 w-full border-b border-white/5 bg-background-dark/80 backdrop-blur-md">
        <div class="flex items-center justify-between px-4 py-4 max-w-7xl mx-auto">
          <div class="flex items-center gap-3">
            <div class="bg-primary text-background-dark p-1.5 rounded-lg">
              <span class="material-symbols-outlined block fill-icon">dashboard</span>
            </div>
            <h1 class="text-xl font-bold tracking-tight">AdminPortal</h1>
            <span class="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">Administrador</span>
          </div>
          <div class="flex items-center gap-4">
            <div onclick="navigate('settings')" class="cursor-pointer text-slate-400 hover:text-primary transition-colors">
              <span class="material-symbols-outlined">settings</span>
            </div>
            <div id="logoutBtn" class="cursor-pointer h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 overflow-hidden">
              <span class="material-symbols-outlined text-primary text-sm">logout</span>
            </div>
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 pt-6">
        <div class="mb-8 font-display">
          <h2 class="text-2xl font-bold text-slate-100 mb-1">Resumo Geral</h2>
          <p class="text-slate-400 text-sm">Bem-vindo de volta, aqui estão as atualizações de hoje.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div class="bg-surface-dark p-6 rounded-xl border border-white/5 hover:border-primary/30 transition-colors">
            <div class="flex items-center justify-between mb-2"><p class="text-slate-500 text-[10px] font-black uppercase tracking-widest">Colaboradores</p><span class="material-symbols-outlined text-primary">groups</span></div>
            <p class="text-3xl font-black italic">128</p>
          </div>
          <div class="bg-surface-dark p-6 rounded-xl border border-white/5 hover:border-primary/30 transition-colors">
            <div class="flex items-center justify-between mb-2"><p class="text-slate-500 text-[10px] font-black uppercase tracking-widest">Pendentes</p><span class="material-symbols-outlined text-primary">pending_actions</span></div>
            <p class="text-3xl font-black italic">15</p>
          </div>
          <div class="bg-surface-dark p-6 rounded-xl border border-white/5 hover:border-primary/30 transition-colors">
            <div class="flex items-center justify-between mb-2"><p class="text-slate-500 text-[10px] font-black uppercase tracking-widest">Atrasos</p><span class="material-symbols-outlined text-primary">timer_off</span></div>
            <p class="text-3xl font-black italic">3</p>
          </div>
          <div class="bg-surface-dark p-6 rounded-xl border border-white/5 hover:border-primary/30 transition-colors">
            <div class="flex items-center justify-between mb-2"><p class="text-slate-500 text-[10px] font-black uppercase tracking-widest">Produção</p><span class="material-symbols-outlined text-primary">bolt</span></div>
            <p class="text-3xl font-black italic">94%</p>
          </div>
        </div>

        <div class="mb-8 space-y-4">
          <h2 class="text-sm font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Painel de Controle</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div onclick="navigate('history')" class="p-6 bg-primary text-black rounded-xl flex items-center justify-between cursor-pointer hover:brightness-110 shadow-lg shadow-primary/10 transition-all active:scale-[0.98]">
              <div class="flex items-center gap-4">
                <div class="bg-black/10 p-3 rounded-lg"><span class="material-symbols-outlined font-black">table_view</span></div>
                <div><p class="font-black uppercase tracking-tight text-sm">Relatório Geral</p><p class="text-[10px] font-bold opacity-70">Todos os pontos do mês</p></div>
              </div>
              <span class="material-symbols-outlined">chevron_right</span>
            </div>
            <div onclick="navigate('users')" class="p-6 bg-surface-dark border border-white/10 rounded-xl flex items-center justify-between cursor-pointer hover:border-primary/50 transition-all active:scale-[0.98]">
              <div class="flex items-center gap-4">
                <div class="bg-primary/20 text-primary p-3 rounded-lg"><span class="material-symbols-outlined">manage_accounts</span></div>
                <div><p class="font-black uppercase tracking-tight text-sm">Gerir Equipe</p><p class="text-[10px] font-bold text-slate-500">Usuários e acessos</p></div>
              </div>
              <span class="material-symbols-outlined text-slate-600">chevron_right</span>
            </div>
          </div>
        </div>
      </main>
      
      <nav class="fixed bottom-0 left-0 right-0 z-50 bg-background-dark/95 border-t border-white/5 py-3">
        <div class="flex max-w-7xl mx-auto px-4 gap-2">
          <a class="flex-1 flex flex-col items-center gap-1 text-primary cursor-pointer" onclick="navigate('admin')"><span class="material-symbols-outlined fill-1">bar_chart</span><span class="text-[9px] font-black uppercase tracking-widest">Geral</span></a>
          <a class="flex-1 flex flex-col items-center gap-1 text-slate-500 cursor-pointer" onclick="navigate('users')"><span class="material-symbols-outlined">group</span><span class="text-[9px] font-black uppercase tracking-widest">Equipe</span></a>
          <a class="flex-1 flex flex-col items-center gap-1 text-slate-500 cursor-pointer" onclick="navigate('settings')"><span class="material-symbols-outlined">settings</span><span class="text-[9px] font-black uppercase tracking-widest">Ajustes</span></a>
        </div>
      </nav>
    </div>
  `;
}

function getColabDashboardTemplate() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return `
    <div class="min-h-screen bg-background-dark pb-28 text-white">
      <header class="sticky top-0 z-50 w-full bg-surface-dark border-b border-white/5 px-4 py-3">
        <div class="max-w-md mx-auto flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="size-10 rounded-lg bg-primary/20 flex items-center justify-center font-bold text-primary">MM</div>
            <div>
              <h1 class="text-sm font-bold leading-none text-white">${state.user.name}</h1>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">${state.user.role}</p>
            </div>
          </div>
          <button id="logoutBtn" class="flex size-10 items-center justify-center rounded-full hover:bg-white/5 text-slate-400">
            <span class="material-symbols-outlined">logout</span>
          </button>
        </div>
      </header>

      <main class="max-w-md mx-auto p-4 space-y-6">
        <div class="bg-surface-dark rounded-2xl p-10 border border-white/5 flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
          <div class="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16"></div>
          <p class="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
            <span class="size-1.5 bg-primary rounded-full animate-pulse"></span> ${dateStr}
          </p>
          <h2 id="liveClock" class="text-6xl font-black tracking-tighter text-white mb-6 font-display">--:--:--</h2>
          <div class="px-5 py-2.5 bg-background-dark/50 border border-white/5 text-primary rounded-full flex items-center gap-2">
            <span class="material-symbols-outlined text-sm font-black">verified</span>
            <span class="text-[10px] font-black uppercase tracking-widest">Sincronizado</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <button class="flex flex-col items-center justify-center gap-3 p-8 bg-primary text-black rounded-2xl shadow-xl shadow-primary/10 active:scale-95 transition-all">
            <span class="material-symbols-outlined text-4xl font-black">login</span>
            <span class="font-black text-[10px] uppercase tracking-widest">Entrada</span>
          </button>
          <button class="flex flex-col items-center justify-center gap-3 p-8 bg-surface-dark border border-white/10 text-white rounded-2xl active:scale-95 hover:border-primary/50 transition-all">
            <span class="material-symbols-outlined text-4xl text-slate-500">restaurant</span>
            <span class="font-black text-[10px] uppercase tracking-widest text-slate-500">Almoço</span>
          </button>
          <button class="flex flex-col items-center justify-center gap-3 p-8 bg-surface-dark border border-white/10 text-white rounded-2xl active:scale-95 hover:border-primary/50 transition-all">
            <span class="material-symbols-outlined text-4xl text-slate-500">keyboard_return</span>
            <span class="font-black text-[10px] uppercase tracking-widest text-slate-500">Retorno</span>
          </button>
          <button class="flex flex-col items-center justify-center gap-3 p-8 bg-white/5 text-slate-800 rounded-2xl cursor-not-allowed">
            <span class="material-symbols-outlined text-4xl">logout</span>
            <span class="font-black text-[10px] uppercase tracking-widest">Saída</span>
          </button>
        </div>

        <button onclick="navigate('history')" class="w-full py-5 bg-surface-dark text-slate-200 border border-white/10 rounded-2xl font-black hover:border-primary/30 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs shadow-sm">
          <span class="material-symbols-outlined text-primary">receipt_long</span> Ver Espelho de Ponto
        </button>
      </main>

      <nav class="fixed bottom-0 left-0 right-0 bg-surface-dark/95 backdrop-blur-md border-t border-white/5 pb-8 pt-4 px-8">
        <div class="max-w-md mx-auto flex items-center justify-between text-slate-500">
          <a class="flex flex-col items-center gap-1 text-primary cursor-pointer" onclick="navigate('colab')"><span class="material-symbols-outlined fill-1">home</span><span class="text-[9px] font-black uppercase tracking-widest">Início</span></a>
          <a class="flex flex-col items-center gap-1 cursor-pointer" onclick="navigate('history')"><span class="material-symbols-outlined">history</span><span class="text-[9px] font-black uppercase tracking-widest">Logs</span></a>
          <a class="flex flex-col items-center gap-1 cursor-pointer" onclick="navigate('settings')"><span class="material-symbols-outlined">settings</span><span class="text-[9px] font-black uppercase tracking-widest">Ajustes</span></a>
        </div>
      </nav>
    </div>
  `;
}

function getHistoryTemplate() {
  return `
    <div class="min-h-screen bg-background-dark pb-24 text-white">
      <header class="bg-surface-dark border-b border-primary/20 px-4 py-6 sticky top-0 z-50">
        <div class="max-w-5xl mx-auto flex items-center justify-between">
          <div class="flex items-center gap-4">
            <span class="material-symbols-outlined text-primary cursor-pointer hover:scale-110 transition-transform" onclick="window.history.back()">arrow_back</span>
            <h1 class="text-xl font-black tracking-tight uppercase tracking-wider">Espelho de Ponto</h1>
          </div>
          <button class="bg-primary/10 border border-primary/20 text-primary px-4 py-2 rounded-lg flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-black transition-all">
            <span class="material-symbols-outlined text-sm">download</span> Exportar
          </button>
        </div>
      </header>

      <main class="max-w-5xl mx-auto p-4 space-y-8">
        <section class="bg-surface-dark p-8 rounded-2xl border border-white/5 shadow-2xl">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Fevereiro 2024</h2>
            <div class="text-primary font-black uppercase text-[10px] tracking-widest">Saldo: +01:40</div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr class="text-slate-600 text-[9px] font-black uppercase tracking-[0.2em] border-b border-white/5">
                  <th class="p-4">Data</th>
                  <th class="p-4 text-center">Entrada</th>
                  <th class="p-4 text-center">Saída</th>
                  <th class="p-4 text-center">Horas</th>
                  <th class="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5 font-display">
                <tr class="hover:bg-white/5 transition-colors">
                  <td class="p-5 text-sm font-bold">01/02, Qui</td>
                  <td class="p-5 text-center text-sm font-medium">08:00</td>
                  <td class="p-5 text-center text-sm font-medium">17:00</td>
                  <td class="p-5 text-center text-sm font-black italic">08:00</td>
                  <td class="p-5 text-center"><span class="size-2 bg-primary rounded-full inline-block shadow-lg shadow-primary/50"></span></td>
                </tr>
                <tr class="hover:bg-white/5 transition-colors bg-amber-500/5">
                  <td class="p-5 text-sm font-bold">02/02, Sex</td>
                  <td class="p-5 text-center text-sm font-medium">08:15</td>
                  <td class="p-5 text-center text-sm font-medium">16:45</td>
                  <td class="p-5 text-center text-sm font-black italic text-amber-500">07:30</td>
                  <td class="p-5 text-center"><span class="size-2 bg-amber-500 rounded-full inline-block shadow-lg shadow-amber-500/30"></span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  `;
}

function getUsersTemplate() {
  return `
    <div class="min-h-screen bg-background-dark pb-32 text-white font-display">
      <header class="sticky top-0 z-50 w-full border-b border-primary/10 bg-surface-dark/95 backdrop-blur-md px-6 py-5">
        <div class="max-w-md mx-auto flex items-center justify-between">
          <div class="flex items-center gap-4">
            <span class="material-symbols-outlined text-primary cursor-pointer hover:scale-110 transition-transform" onclick="navigate('admin')">arrow_back</span>
            <h2 class="text-base font-black uppercase tracking-widest text-slate-100">Equipe</h2>
          </div>
          <span class="material-symbols-outlined text-primary">person_add</span>
        </div>
      </header>

      <main class="max-w-md mx-auto p-4 space-y-6">
        <div class="relative group">
          <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary transition-colors">search</span>
          <input type="text" placeholder="Buscar funcionários..." 
                 class="w-full pl-12 pr-4 py-4 bg-surface-dark border border-white/5 rounded-2xl focus:ring-1 focus:ring-primary/40 outline-none text-sm font-medium">
        </div>

        <div class="space-y-4">
          <p class="text-slate-600 text-[9px] font-black uppercase tracking-[0.3em] ml-2">Membros Ativos (24)</p>
          <div class="space-y-3">
            <div class="p-4 bg-surface-dark rounded-2xl border border-white/5 flex items-center justify-between hover:border-primary/20 transition-all cursor-pointer shadow-xl">
              <div class="flex items-center gap-4">
                <div class="size-12 rounded-full border-2 border-primary/20 bg-primary/10 flex items-center justify-center font-black text-primary">CS</div>
                <div><p class="text-sm font-bold">Carlos Silva</p><p class="text-[10px] text-slate-500 font-black uppercase tracking-widest">Professor Comercial</p></div>
              </div>
              <span class="material-symbols-outlined text-slate-600">chevron_right</span>
            </div>
          </div>
        </div>
      </main>

      <button class="fixed bottom-24 right-6 size-14 bg-primary text-black rounded-full shadow-2xl shadow-primary/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all scroll-smooth" style="animation: bounce 3s infinite;">
        <span class="material-symbols-outlined font-black text-3xl">add</span>
      </button>
    </div>
  `;
}

function getSettingsTemplate() {
  return `
    <div class="min-h-screen bg-background-dark pb-24 text-white font-display">
      <header class="sticky top-0 z-50 w-full border-b border-white/5 bg-background-dark/95 backdrop-blur-md px-6 py-6">
        <div class="max-w-md mx-auto flex items-center gap-4">
          <span class="material-symbols-outlined text-primary cursor-pointer hover:scale-110 transition-transform" onclick="window.history.back()">arrow_back</span>
          <h2 class="text-base font-black uppercase tracking-widest text-slate-100">Segurança</h2>
        </div>
      </header>

      <main class="max-w-md mx-auto p-6 space-y-10">
        <div class="space-y-2">
          <h1 class="text-3xl font-black italic tracking-tight uppercase">Alterar Senha</h1>
          <p class="text-slate-500 text-xs font-bold leading-relaxed">Mantenha sua conta protegida com uma senha forte.</p>
        </div>

        <form class="space-y-6">
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Senha Atual</label>
            <input type="password" placeholder="••••••••" class="w-full p-4 bg-surface-dark border border-white/10 rounded-2xl focus:border-primary/50 focus:ring-1 focus:ring-primary/30 outline-none text-sm">
          </div>
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nova Senha</label>
            <input type="password" placeholder="Mínimo 8 caracteres" class="w-full p-4 bg-surface-dark border border-white/10 rounded-2xl focus:border-primary/50 focus:ring-1 focus:ring-primary/30 outline-none text-sm">
          </div>
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirmar Nova Senha</label>
            <input type="password" placeholder="Repita a nova senha" class="w-full p-4 bg-surface-dark border border-white/10 rounded-2xl focus:border-primary/50 focus:ring-1 focus:ring-primary/30 outline-none text-sm">
          </div>
          <button type="submit" class="w-full py-5 bg-primary text-black font-black italic uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-primary/20 hover:brightness-110 transition-all active:scale-[0.98]">
            Salvar Alterações
          </button>
        </form>
      </main>
    </div>
  `;
}

// --- Render Logic ---

function render() {
  if (state.view === 'login') {
    app.innerHTML = getLoginTemplate();
    const form = document.querySelector('#loginForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.querySelector('#username').value.toLowerCase();
      if (user.includes('admin')) {
        navigate('admin');
      } else {
        navigate('colab');
      }
    });
  } 
  else if (state.view === 'admin') {
    app.innerHTML = getAdminDashboardTemplate();
    document.querySelector('#logoutBtn').addEventListener('click', () => navigate('login'));
  } 
  else if (state.view === 'colab') {
    app.innerHTML = getColabDashboardTemplate();
    startClock();
    document.querySelector('#logoutBtn').addEventListener('click', () => navigate('login'));
  }
  else if (state.view === 'history') {
    app.innerHTML = getHistoryTemplate();
  }
  else if (state.view === 'users') {
    app.innerHTML = getUsersTemplate();
  }
  else if (state.view === 'settings') {
    app.innerHTML = getSettingsTemplate();
  }
}

render();
