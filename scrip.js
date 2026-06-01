// script.js
let ues = [];
let currentUEIndex = -1;

function addUE() {
  document.getElementById('modalAddUE').classList.remove('hidden');
  document.getElementById('newUEName').focus();
}

function closeModalAddUE() {
  document.getElementById('modalAddUE').classList.add('hidden');
  document.getElementById('newUEName').value = '';
  document.getElementById('newUECredits').value = '6';
}

function confirmAddUE() {
  const name = document.getElementById('newUEName').value.trim();
  const credits = parseInt(document.getElementById('newUECredits').value) || 6;
  
  if (!name) {
    alert("Veuillez entrer un nom d'UE");
    return;
  }

  ues.push({
    id: Date.now(),
    name: name,
    credits: credits,
    subjects: [],
    validated: false
  });

  closeModalAddUE();
  renderUEList();
  selectUE(ues.length - 1);
  calculateAll();
}

function deleteUE(index) {
  if (confirm("Supprimer cette UE et toutes ses matières ?")) {
    ues.splice(index, 1);
    if (currentUEIndex >= ues.length) {
      currentUEIndex = ues.length > 0 ? ues.length - 1 : -1;
    }
    renderUEList();
    if (currentUEIndex >= 0) {
      renderUEDetail();
    } else {
      document.getElementById('ueDetail').innerHTML = `
        <div class="flex flex-col items-center justify-center h-full text-center text-zinc-400">
          <i class="fas fa-chalkboard-teacher text-6xl mb-6 opacity-50"></i>
          <p class="text-2xl">Sélectionne une Unité d'Enseignement</p>
          <p class="mt-2">ou crée-en une nouvelle pour commencer le calcul</p>
        </div>
      `;
    }
    calculateAll();
  }
}

function renderUEList() {
  const container = document.getElementById('ueList');
  container.innerHTML = '';

  ues.forEach((ue, i) => {
    const isActive = currentUEIndex === i;
    
    // Calculer la moyenne de l'UE
    let ueAvg = '--';
    let avgClass = 'text-zinc-500';
    if (ue.subjects.length > 0) {
      const totalSubjectCredits = ue.subjects.reduce((acc, s) => acc + (s.credits || 0), 0);
      const sum = ue.subjects.reduce((acc, subj) => acc + ((subj.cc * 0.4 + subj.exam * 0.6) * (subj.credits || 3)), 0);
      ueAvg = totalSubjectCredits > 0 ? (sum / totalSubjectCredits).toFixed(2) : 0;
      avgClass = parseFloat(ueAvg) >= 10 ? 'text-emerald-400' : 'text-red-400';
    }

    const div = document.createElement('div');
    div.className = `p-6 rounded-2xl cursor-pointer card flex justify-between items-center ${isActive ? 'bg-purple-600/20 border border-purple-400' : 'hover:bg-white/5'}`;
    div.innerHTML = `
      <div class="flex-1" onclick="selectUE(${i})">
        <p class="font-semibold text-lg">${ue.name}</p>
        <p class="text-purple-300 text-sm">${ue.credits} crédits • Moy: <span class="${avgClass} font-bold">${ueAvg}</span>/20</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="${ue.validated ? 'text-emerald-400' : 'text-amber-400'}">
          <i class="fas ${ue.validated ? 'fa-check-circle' : 'fa-clock'} text-xl"></i>
        </div>
        <button onclick="deleteUE(${i})" class="text-red-400 hover:text-red-300 p-2" title="Supprimer">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
    container.appendChild(div);
  });
}

function selectUE(index) {
  currentUEIndex = index;
  renderUEList();
  renderUEDetail();
}

function renderUEDetail() {
  const ue = ues[currentUEIndex];
  const container = document.getElementById('ueDetail');

  let html = `
    <div class="flex justify-between mb-10">
      <div>
        <h2 class="text-4xl font-bold title-font">${ue.name}</h2>
        <p class="text-cyan-400 mt-1">${ue.credits} crédits ECTS</p>
      </div>
      <button onclick="toggleValidation(${currentUEIndex})" 
              class="px-8 py-4 rounded-2xl font-semibold ${ue.validated ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-zinc-700 hover:bg-zinc-600'} transition">
        ${ue.validated ? '✓ UE Validée' : 'Valider cette UE'}
      </button>
    </div>

    <div class="flex justify-between items-center mb-6">
      <h3 class="text-xl font-medium">Matières de l'UE</h3>
      <button onclick="addSubject()" 
              class="px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl hover:scale-105 transition">
        + Ajouter une matière
      </button>
    </div>

    <div id="subjectsList" class="space-y-6"></div>
  `;

  container.innerHTML = html;
  renderSubjects();
}

function addSubject() {
  if (currentUEIndex === -1) return;
  document.getElementById('modalAddSubject').classList.remove('hidden');
  document.getElementById('newSubjectName').focus();
}

function closeModalAddSubject() {
  document.getElementById('modalAddSubject').classList.add('hidden');
  document.getElementById('newSubjectName').value = '';
  document.getElementById('newSubjectCredits').value = '3';
}

function confirmAddSubject() {
  const name = document.getElementById('newSubjectName').value.trim();
  const credits = parseInt(document.getElementById('newSubjectCredits').value) || 3;
  
  if (!name) {
    alert("Veuillez entrer un nom de matière");
    return;
  }

  ues[currentUEIndex].subjects.push({ name: name, credits: credits, cc: 0, exam: 0 });
  closeModalAddSubject();
  renderSubjects();
  calculateAll();
}

function renderSubjects() {
  const container = document.getElementById('subjectsList');
  const ue = ues[currentUEIndex];

  // Calculer le total des crédits des matières
  const totalSubjectCredits = ue.subjects.reduce((acc, s) => acc + (s.credits || 0), 0);
  const creditsMatch = totalSubjectCredits === ue.credits;
  const creditsClass = creditsMatch ? 'text-emerald-400' : 'text-amber-400';

  let html = '';
  ue.subjects.forEach((s, i) => {
    const avg = (s.cc * 0.4 + s.exam * 0.6).toFixed(2);
    html += `
      <div class="glass rounded-2xl p-7">
        <div class="flex justify-between items-start mb-5">
          <div>
            <p class="font-semibold text-lg">${s.name}</p>
            <p class="text-purple-300 text-sm">${s.credits || 3} crédits</p>
          </div>
          <button onclick="deleteSubject(${i})" class="text-red-400 hover:text-red-300">
            <i class="fas fa-trash"></i>
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label class="block text-xs text-zinc-400 mb-2">CC + Mi-semestre (40%)</label>
            <input type="number" step="0.01" max="20" value="${s.cc}" 
                   onchange="updateNote(${i}, 'cc', this.value)" 
                   class="input-style w-full px-5 py-4 rounded-2xl text-2xl">
          </div>
          <div>
            <label class="block text-xs text-zinc-400 mb-2">Examen Final (60%)</label>
            <input type="number" step="0.01" max="20" value="${s.exam}" 
                   onchange="updateNote(${i}, 'exam', this.value)" 
                   class="input-style w-full px-5 py-4 rounded-2xl text-2xl">
          </div>
        </div>
        <div class="mt-6 text-right">
          <span class="text-sm text-zinc-400">Moyenne matière :</span>
          <span class="ml-2 text-2xl font-bold text-cyan-400">${avg}</span>
        </div>
      </div>
    `;
  });

  // Afficher le résumé des crédits
  const summaryHtml = `
    <div class="glass rounded-2xl p-6 ${creditsMatch ? 'bg-emerald-900/20' : 'bg-amber-900/20'}">
      <div class="flex justify-between items-center">
        <span class="text-sm text-zinc-400">Total crédits matières :</span>
        <span class="text-lg font-bold ${creditsClass}">${totalSubjectCredits} / ${ue.credits}</span>
      </div>
      ${!creditsMatch ? '<p class="text-amber-400 text-sm mt-2">⚠️ La somme des crédits des matières doit égaler les crédits de l\'UE</p>' : ''}
    </div>
  `;

  container.innerHTML = html ? html + summaryHtml : `<p class="text-center py-16 text-zinc-500">Aucune matière ajoutée pour cette UE</p>`;
}

function updateNote(i, type, value) {
  ues[currentUEIndex].subjects[i][type] = parseFloat(value) || 0;
  renderSubjects();
  calculateAll();
}

function deleteSubject(i) {
  if (confirm("Supprimer cette matière ?")) {
    ues[currentUEIndex].subjects.splice(i, 1);
    renderSubjects();
    calculateAll();
  }
}

function toggleValidation(index) {
  ues[index].validated = !ues[index].validated;
  renderUEList();
  calculateAll();
}

function calculateAll() {
  let totalCredits = 0;
  let weightedSum = 0;
  let hasGrades = false;

  ues.forEach(ue => {
    // Les UE validées comptent leurs crédits mais pas dans la moyenne
    if (ue.validated) {
      totalCredits += ue.credits;
      return;
    }

    // Pour les UE non validées, on calcule la moyenne
    if (ue.subjects.length > 0) {
      // Calculer le total des crédits des matières
      const totalSubjectCredits = ue.subjects.reduce((acc, s) => acc + (s.credits || 0), 0);
      
      // Calculer la moyenne de l'UE pondérée par les crédits des matières
      let ueWeightedSum = 0;
      let ueTotalCredits = 0;
      
      ue.subjects.forEach(subj => {
        const subjCredits = subj.credits || 3;
        const subjAvg = subj.cc * 0.4 + subj.exam * 0.6;
        ueWeightedSum += subjAvg * subjCredits;
        ueTotalCredits += subjCredits;
      });
      
      const ueAvg = ueTotalCredits > 0 ? ueWeightedSum / ueTotalCredits : 0;

      // On inclut seulement si la moyenne >= 10
      if (ueAvg >= 10) {
        weightedSum += ueAvg * ue.credits;
        totalCredits += ue.credits;
        hasGrades = true;
      } else {
        // Les UE avec moyenne < 10 ne sont pas acquises
        totalCredits += ue.credits;
        hasGrades = true;
      }
    }
  });

  const avg = hasGrades && totalCredits > 0 ? (weightedSum / totalCredits).toFixed(2) : "--.--";

  const resultDiv = document.getElementById('globalResult');
  resultDiv.classList.remove('hidden');

  document.getElementById('globalAverage').textContent = avg;
  
  // Calculer les crédits acquis (moyenne UE >= 10)
  let acquiredCredits = 0;
  ues.forEach(ue => {
    if (ue.validated) {
      acquiredCredits += ue.credits;
    } else if (ue.subjects.length > 0) {
      const ueAvg = ue.subjects.reduce((acc, subj) => acc + (subj.cc * 0.4 + subj.exam * 0.6), 0) / ue.subjects.length;
      if (ueAvg >= 10) acquiredCredits += ue.credits;
    }
  });

  document.getElementById('totalCredits').innerHTML = `Crédits capitalisés : <span class="text-cyan-400 font-bold">${acquiredCredits}</span> / <span class="text-purple-300">${totalCredits}</span>`;

  const progress = Math.min((parseFloat(avg) / 20) * 100, 100);
  document.getElementById('progressBar').style.width = `${progress}%`;

  const statusEl = document.getElementById('validationStatus');
  if (parseFloat(avg) >= 10) {
    statusEl.innerHTML = `🎉 SEMESTRE VALIDÉ !`;
    statusEl.className = "mt-6 text-center py-4 rounded-2xl text-emerald-400 bg-emerald-900/30 font-bold";
  } else {
    statusEl.innerHTML = `⚠️ Moyenne insuffisante pour valider`;
    statusEl.className = "mt-6 text-center py-4 rounded-2xl text-amber-400 bg-amber-900/30 font-bold";
  }
}

// Initialisation
window.onload = () => {
  gsap.from("header", { y: -80, opacity: 0, duration: 1.2, ease: "power3.out" });

  // Exemples de départ avec des données pour montrer le fonctionnement
  ues = [
    { 
      id: 1, 
      name: "Mathématiques Appliquées", 
      credits: 8, 
      subjects: [
        { name: "Analyse", credits: 4, cc: 14, exam: 12 },
        { name: "Algèbre", credits: 4, cc: 16, exam: 15 }
      ], 
      validated: false 
    },
    { 
      id: 2, 
      name: "Programmation Orientée Objet", 
      credits: 6, 
      subjects: [
        { name: "Java", credits: 3, cc: 12, exam: 14 },
        { name: "C++", credits: 3, cc: 10, exam: 11 }
      ], 
      validated: false 
    },
    { 
      id: 3, 
      name: "Anglais Technique", 
      credits: 4, 
      subjects: [
        { name: "Expression orale", credits: 2, cc: 16, exam: 15 },
        { name: "Compréhension", credits: 2, cc: 14, exam: 16 }
      ], 
      validated: false 
    }
  ];

  renderUEList();
  selectUE(0);
  calculateAll();
};