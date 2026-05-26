// EduTasker - Educator To-Do List Application
// Author: Antigravity

// State Variables
let tasks = [];
let classes = ['3학년 1반', '3학년 2반', '방과후 수학'];
let studentLogs = [];
let currentFilterType = 'category'; // 'category' or 'class'
let currentFilterVal = 'all';
let currentTheme = 'light';

// Timer State
let timerInterval = null;
let timerTimeLeft = 1500; // 25 minutes default
let timerTotalDuration = 1500;
let timerRunning = false;
let timerMode = 'work'; // 'work', 'short', 'long'

// Audio Synthesis Utility (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration, type = 'sine') {
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.error("Audio playback error:", e);
  }
}

function playSuccessSound() {
  playTone(523.25, 0.1); // C5
  setTimeout(() => playTone(659.25, 0.15), 100); // E5
}

function playAlertSound() {
  playTone(440, 0.15, 'triangle'); // A4
  setTimeout(() => playTone(440, 0.15, 'triangle'), 200);
  setTimeout(() => playTone(587.33, 0.3, 'triangle'), 400); // D5
}

// Inspring quotes for teachers
const educatorQuotes = [
  { text: "교육은 양동이를 채우는 것이 아니라, 불을 지피는 것이다.", author: "윌리엄 버틀러 예이츠" },
  { text: "가장 위대한 교사는 아이들에게 보여주는 것이 아니라, 그들 안에 있는 가치를 찾게 돕는 것이다.", author: "루돌프 슈타이너" },
  { text: "교육의 목적은 일생 동안 스스로 배움을 탐구할 수 있는 사람을 만드는 것이다.", author: "존 듀이" },
  { text: "아이들을 가르치는 것은 매일 아침 작은 세상의 지도를 새로 그리는 일이다.", author: "작자 미상" },
  { text: "훌륭한 교사는 스스로 설명하지 않고, 설명하지 않아도 알게 한다.", author: "릴랜드 해리스" },
  { text: "아이의 눈빛 속에서 우리 사회의 오늘과 내일의 희망을 봅니다.", author: "교육 격언" },
  { text: "교사는 영원히 영향을 미친다. 그 영향이 어디서 멈출지는 아무도 모른다.", author: "헨리 애덤스" },
  { text: "가르치기 위해서는 마음을 먼저 열어야 한다. 마음이 열리면 지식은 저절로 따라온다.", author: "공자" },
  { text: "진정한 교육이란 아이의 타고난 재능을 이끌어내어 스스로 활짝 피어나게 하는 것이다.", author: "소크라테스" },
  { text: "어린이에게서 배울 수 있는 세 가지가 있다. 이유 없이 항상 행복한 것, 늘 무언가에 바쁜 것, 그리고 원하는 것은 온 힘을 다해 요구하는 것이다.", author: "도스토옙스키" }
];

// Document Elements
const themeToggle = document.getElementById('theme-toggle');
const currentDateEl = document.getElementById('current-date');
const classTitleHeader = document.getElementById('class-title-header');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');

// Navigation elements
const categoryFilterList = document.getElementById('category-filter-list');
const classGroupList = document.getElementById('class-group-list');
const openAddClassModalBtn = document.getElementById('open-add-class-modal');
const addClassModal = document.getElementById('add-class-modal');
const closeAddClassModalBtn = document.getElementById('close-add-class-modal');
const confirmAddClassBtn = document.getElementById('confirm-add-class-btn');
const newClassNameInput = document.getElementById('new-class-name-input');

// Task elements
const addTaskForm = document.getElementById('add-task-form');
const taskTitleInput = document.getElementById('task-title-input');
const taskCategorySelect = document.getElementById('task-category-select');
const taskClassSelect = document.getElementById('task-class-select');
const taskPrioritySelect = document.getElementById('task-priority-select');
const taskDuedateInput = document.getElementById('task-duedate-input');
const taskSearchInput = document.getElementById('task-search-input');
const taskSortSelect = document.getElementById('task-sort-select');
const tasksListPanel = document.getElementById('tasks-list-panel');

// Stats elements
const statProgress = document.getElementById('stat-progress');
const statUrgent = document.getElementById('stat-urgent');
const statPending = document.getElementById('stat-pending');

// Timer elements
const timerModeWork = document.getElementById('timer-mode-work');
const timerModeShort = document.getElementById('timer-mode-short');
const timerModeLong = document.getElementById('timer-mode-long');
const timerProgressCircle = document.getElementById('timer-progress');
const timerTimeDisplay = document.getElementById('timer-time-display');
const timerStartBtn = document.getElementById('timer-start-btn');
const timerResetBtn = document.getElementById('timer-reset-btn');

// Student log elements
const studentLogForm = document.getElementById('student-log-form');
const studentNameInput = document.getElementById('student-name');
const studentClassSelect = document.getElementById('student-class-select');
const studentMemoTextarea = document.getElementById('student-memo');
const searchLogsInput = document.getElementById('search-logs-input');
const studentLogList = document.getElementById('student-log-list');

// Responsive Menu elements
const sidebarPanel = document.getElementById('sidebar-panel');
const widgetsPanel = document.getElementById('widgets-panel');
const sidebarToggle = document.getElementById('sidebar-toggle');
const widgetsToggle = document.getElementById('widgets-toggle');
const backdrop = document.getElementById('backdrop');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initDate();
  initQuote();
  loadLocalStorage();
  setupEventListeners();
  syncClassDropdowns();
  renderClasses();
  renderTasks();
  renderStudentLogs();
  updateStats();
});

// Set Date in Header
function initDate() {
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  currentDateEl.textContent = new Date().toLocaleDateString('ko-KR', options);
}

// Random quote setter
function initQuote() {
  const randomIndex = Math.floor(Math.random() * educatorQuotes.length);
  quoteText.textContent = `"${educatorQuotes[randomIndex].text}"`;
  quoteAuthor.textContent = `- ${educatorQuotes[randomIndex].author}`;
}

// Load configurations from storage
function loadLocalStorage() {
  const storedTheme = localStorage.getItem('edutasker_theme');
  if (storedTheme) {
    currentTheme = storedTheme;
    document.documentElement.setAttribute('data-theme', currentTheme);
  }

  const storedClasses = localStorage.getItem('edutasker_classes');
  if (storedClasses) {
    classes = JSON.parse(storedClasses);
  }

  const storedTasks = localStorage.getItem('edutasker_tasks');
  if (storedTasks) {
    tasks = JSON.parse(storedTasks);
  }

  const storedLogs = localStorage.getItem('edutasker_logs');
  if (storedLogs) {
    studentLogs = JSON.parse(storedLogs);
  }
}

// Save helpers
function saveTheme() {
  localStorage.setItem('edutasker_theme', currentTheme);
}

function saveClasses() {
  localStorage.setItem('edutasker_classes', JSON.stringify(classes));
}

function saveTasks() {
  localStorage.setItem('edutasker_tasks', JSON.stringify(tasks));
}

function saveLogs() {
  localStorage.setItem('edutasker_logs', JSON.stringify(studentLogs));
}

// Bind Events
function setupEventListeners() {
  // Theme change
  themeToggle.addEventListener('click', toggleTheme);

  // Category navigation clicks
  categoryFilterList.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      // Clear class active classes
      classGroupList.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      categoryFilterList.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      
      item.classList.add('active');
      currentFilterType = item.getAttribute('data-filter-type');
      currentFilterVal = item.getAttribute('data-filter-val');
      
      const categoryNames = {
        all: "전체 업무",
        grading: "채점 & 평가",
        prep: "수업 준비",
        counsel: "학생 & 상담",
        admin: "행정 업무",
        materials: "교재 & 자료"
      };
      classTitleHeader.textContent = categoryNames[currentFilterVal];
      renderTasks();
      closeMobileSidebar();
    });
  });

  // Modal actions
  openAddClassModalBtn.addEventListener('click', () => addClassModal.classList.add('active'));
  closeAddClassModalBtn.addEventListener('click', () => addClassModal.classList.remove('active'));
  confirmAddClassBtn.addEventListener('click', handleAddNewClass);
  newClassNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddNewClass();
  });

  // Task events
  addTaskForm.addEventListener('submit', handleAddTask);
  taskSearchInput.addEventListener('input', renderTasks);
  taskSortSelect.addEventListener('change', renderTasks);

  // Timer controls
  timerModeWork.addEventListener('click', () => setTimerMode('work', 1500, timerModeWork));
  timerModeShort.addEventListener('click', () => setTimerMode('short', 300, timerModeShort));
  timerModeLong.addEventListener('click', () => setTimerMode('long', 900, timerModeLong));
  timerStartBtn.addEventListener('click', toggleTimer);
  timerResetBtn.addEventListener('click', resetTimer);

  // Student Log events
  studentLogForm.addEventListener('submit', handleAddStudentLog);
  searchLogsInput.addEventListener('input', renderStudentLogs);

  // Quick Templates
  document.getElementById('templates-container').querySelectorAll('.template-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const templateId = btn.getAttribute('data-template-id');
      handleQuickTemplate(templateId);
    });
  });

  // Mobile Toggles
  sidebarToggle.addEventListener('click', () => {
    sidebarPanel.classList.add('active');
    backdrop.classList.add('active');
  });

  widgetsToggle.addEventListener('click', () => {
    widgetsPanel.classList.add('active');
    backdrop.classList.add('active');
  });

  backdrop.addEventListener('click', () => {
    closeMobileSidebar();
    closeMobileWidgets();
  });
}

function closeMobileSidebar() {
  sidebarPanel.classList.remove('active');
  backdrop.classList.remove('active');
}

function closeMobileWidgets() {
  widgetsPanel.classList.remove('active');
  backdrop.classList.remove('active');
}

// Theme toggler logic
function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  saveTheme();
}

// Syncing dropdown selects for task adding and student logs
function syncClassDropdowns() {
  // Clear previous options except general
  taskClassSelect.innerHTML = '<option value="general">일반 공통</option>';
  studentClassSelect.innerHTML = '<option value="general">일반 공통</option>';

  classes.forEach(cls => {
    const opt1 = document.createElement('option');
    opt1.value = cls;
    opt1.textContent = cls;
    taskClassSelect.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = cls;
    opt2.textContent = cls;
    studentClassSelect.appendChild(opt2);
  });
}

// Left Sidebar Class List Renderer
function renderClasses() {
  classGroupList.innerHTML = '';
  
  classes.forEach(className => {
    const li = document.createElement('li');
    li.className = 'nav-item';
    if (currentFilterType === 'class' && currentFilterVal === className) {
      li.classList.add('active');
    }
    
    // Counting active tasks in this class
    const taskCount = tasks.filter(t => t.classId === className && !t.completed).length;

    li.innerHTML = `
      <div class="nav-item-left">
        <span class="nav-item-icon">🏫</span>
        <span class="class-text">${className}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span class="nav-item-count">${taskCount}</span>
        <button class="nav-item-delete" title="학급 삭제" data-class="${className}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;

    // Click to filter by Class Folder
    li.addEventListener('click', (e) => {
      // Prevent filter activation if delete button is clicked
      if (e.target.closest('.nav-item-delete')) return;

      categoryFilterList.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      classGroupList.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      
      li.classList.add('active');
      currentFilterType = 'class';
      currentFilterVal = className;
      classTitleHeader.textContent = className;
      
      renderTasks();
      closeMobileSidebar();
    });

    // Delete class action
    const deleteBtn = li.querySelector('.nav-item-delete');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm(`'${className}' 학급을 삭제하시겠습니까?\n해당 학급에 지정된 업무들은 '일반 공통'으로 이동됩니다.`)) {
        handleDeleteClass(className);
      }
    });

    classGroupList.appendChild(li);
  });
}

// Add Class Group Handler
function handleAddNewClass() {
  const name = newClassNameInput.value.trim();
  if (!name) return;

  if (classes.includes(name)) {
    alert('이미 존재하는 학급/그룹입니다.');
    return;
  }

  classes.push(name);
  saveClasses();
  newClassNameInput.value = '';
  addClassModal.classList.remove('active');
  
  syncClassDropdowns();
  renderClasses();
  playSuccessSound();
}

// Delete Class Group
function handleDeleteClass(className) {
  classes = classes.filter(c => c !== className);
  saveClasses();

  // Move tasks in deleted class to general
  tasks = tasks.map(t => {
    if (t.classId === className) {
      return { ...t, classId: 'general' };
    }
    return t;
  });
  saveTasks();

  // Move student logs in deleted class to general
  studentLogs = studentLogs.map(l => {
    if (l.classId === className) {
      return { ...l, classId: 'general' };
    }
    return l;
  });
  saveLogs();

  // If we were currently filtering by the deleted class, reset filter to 'all'
  if (currentFilterType === 'class' && currentFilterVal === className) {
    currentFilterType = 'category';
    currentFilterVal = 'all';
    classTitleHeader.textContent = '전체 업무';
    const allItem = categoryFilterList.querySelector('[data-filter-val="all"]');
    if (allItem) allItem.classList.add('active');
  }

  syncClassDropdowns();
  renderClasses();
  renderTasks();
  renderStudentLogs();
  updateStats();
}

// Task Creator
function handleAddTask(e) {
  e.preventDefault();
  
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const category = taskCategorySelect.value;
  const classId = taskClassSelect.value;
  const priority = taskPrioritySelect.value;
  const dueDate = taskDuedateInput.value; // string YYYY-MM-DD

  const newTask = {
    id: Date.now().toString(),
    title,
    category,
    classId,
    priority,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  saveTasks();

  // Reset inputs
  taskTitleInput.value = '';
  taskDuedateInput.value = '';
  
  renderTasks();
  renderClasses(); // Refresh counts
  updateStats();
  playSuccessSound();
}

// Quick templates logic
function handleQuickTemplate(templateId) {
  let title = "";
  let category = "prep";
  let priority = "medium";

  // Determine current class to assign to, defaults to 'general' or active class
  let targetClass = 'general';
  if (currentFilterType === 'class' && classes.includes(currentFilterVal)) {
    targetClass = currentFilterVal;
  }

  // Calculate default due date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formattedTomorrow = tomorrow.toISOString().split('T')[0];

  switch(templateId) {
    case 'lesson-plan':
      title = "다음 주 주간 수업 계획안 작성 및 결재";
      category = "prep";
      priority = "high";
      break;
    case 'grading-perf':
      title = "단원 평가 채점 및 나이스(NEIS) 입력";
      category = "grading";
      priority = "high";
      break;
    case 'parents-call':
      title = "상담 신청 학부모 유선 면담 및 기록";
      category = "counsel";
      priority = "medium";
      break;
    case 'admin-report':
      title = "학급 교육기자재 예산 구입 품의서 기안";
      category = "admin";
      priority = "medium";
      break;
    case 'materials-print':
      title = "내일 모둠 활동용 칼라 학습지 복사 및 배포 준비";
      category = "materials";
      priority = "low";
      break;
  }

  const newTask = {
    id: Date.now().toString(),
    title,
    category,
    classId: targetClass,
    priority,
    dueDate: formattedTomorrow,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  saveTasks();
  
  renderTasks();
  renderClasses();
  updateStats();
  playSuccessSound();
}

// Delete Task
function handleDeleteTask(taskId) {
  tasks = tasks.filter(t => t.id !== taskId);
  saveTasks();
  renderTasks();
  renderClasses();
  updateStats();
}

// Toggle Task Complete State
function handleToggleComplete(taskId) {
  tasks = tasks.map(t => {
    if (t.id === taskId) {
      const isCompletedNow = !t.completed;
      if (isCompletedNow) {
        playSuccessSound();
      }
      return { ...t, completed: isCompletedNow };
    }
    return t;
  });
  saveTasks();
  renderTasks();
  renderClasses();
  updateStats();
}

// Calculations & Stats counters updates
function updateStats() {
  const today = new Date().toISOString().split('T')[0];
  
  // Calculate completion percentage
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  
  statProgress.textContent = `${progressPercent}%`;

  // Count pending/uncompleted tasks
  const pendingCount = tasks.filter(t => !t.completed).length;
  statPending.textContent = pendingCount;

  // Count urgent tasks (due within 3 days, not completed)
  let urgentCount = 0;
  const threeDaysLater = new Date();
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);

  tasks.forEach(t => {
    if (!t.completed && t.dueDate) {
      const dueTime = new Date(t.dueDate);
      if (dueTime <= threeDaysLater) {
        urgentCount++;
      }
    }
  });

  statUrgent.textContent = urgentCount;

  // Update counts in sidebar categories
  document.getElementById('count-all').textContent = tasks.filter(t => !t.completed).length;
  document.getElementById('count-grading').textContent = tasks.filter(t => t.category === 'grading' && !t.completed).length;
  document.getElementById('count-prep').textContent = tasks.filter(t => t.category === 'prep' && !t.completed).length;
  document.getElementById('count-counsel').textContent = tasks.filter(t => t.category === 'counsel' && !t.completed).length;
  document.getElementById('count-admin').textContent = tasks.filter(t => t.category === 'admin' && !t.completed).length;
  document.getElementById('count-materials').textContent = tasks.filter(t => t.category === 'materials' && !t.completed).length;
}

// Calculate D-day badge values
function getDDayString(dueDateStr) {
  if (!dueDateStr) return "";
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dueDate = new Date(dueDateStr);
  dueDate.setHours(0, 0, 0, 0);
  
  const diffTime = dueDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return { text: 'D-Day', class: 'urgent' };
  } else if (diffDays < 0) {
    return { text: `지남 (D+${Math.abs(diffDays)})`, class: 'urgent' };
  } else if (diffDays <= 3) {
    return { text: `D-${diffDays}`, class: 'urgent' };
  } else {
    return { text: `D-${diffDays}`, class: '' };
  }
}

// Tasks Board Renderer
function renderTasks() {
  tasksListPanel.innerHTML = '';

  const searchQuery = taskSearchInput.value.toLowerCase().trim();
  const sortBy = taskSortSelect.value;

  // 1. Filter Tasks
  let filteredTasks = tasks.filter(task => {
    // Search text check
    const matchesSearch = task.title.toLowerCase().includes(searchQuery);
    if (!matchesSearch) return false;

    // Filter view navigation check
    if (currentFilterType === 'category') {
      if (currentFilterVal === 'all') return true;
      return task.category === currentFilterVal;
    } else if (currentFilterType === 'class') {
      return task.classId === currentFilterVal;
    }
    return true;
  });

  // 2. Sort Tasks
  filteredTasks.sort((a, b) => {
    if (sortBy === 'createdAt') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    } else if (sortBy === 'priority') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return 0;
  });

  // 3. Render
  if (filteredTasks.length === 0) {
    tasksListPanel.innerHTML = `
      <div class="no-tasks-state">
        <div class="no-tasks-icon">📝</div>
        <span class="no-tasks-title">지정된 필터 조건에 부합하는 업무가 없습니다.</span>
        <span style="font-size: 0.8rem; color: var(--text-muted);">새로운 업무를 등록하거나 위젯의 빠른 템플릿을 클릭해보세요!</span>
      </div>
    `;
    return;
  }

  // Korean Category Labels mapping
  const catNames = {
    grading: "채점 & 평가",
    prep: "수업 준비",
    counsel: "학생 & 상담",
    admin: "행정 업무",
    materials: "교재 & 자료"
  };

  const priorityLabels = {
    high: "긴급 (상)",
    medium: "보통",
    low: "낮음 (하)"
  };

  filteredTasks.forEach(task => {
    const taskItem = document.createElement('div');
    taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    const dDayInfo = getDDayString(task.dueDate);
    const hasDDay = dDayInfo !== "";

    taskItem.innerHTML = `
      <div class="checkbox-wrapper">
        <label>
          <input type="checkbox" class="task-checkbox-input" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
          <span class="custom-checkbox"></span>
        </label>
      </div>

      <div class="task-content-details">
        <div class="task-title-row">
          <span class="task-title">${escapeHtml(task.title)}</span>
        </div>
        
        <div class="task-tags-row">
          <span class="tag-badge tag-${task.category}">${catNames[task.category]}</span>
          <span class="class-badge">${task.classId === 'general' ? '공통' : task.classId}</span>
          <span class="priority-indicator">
            <span class="priority-dot priority-${task.priority}-dot"></span>
            <span style="color: var(--priority-${task.priority});">${priorityLabels[task.priority]}</span>
          </span>
          ${task.dueDate ? `
            <span class="due-date-badge ${dDayInfo.class}">
              📅 ${task.dueDate} (${dDayInfo.text})
            </span>
          ` : ''}
        </div>
      </div>

      <div class="task-actions">
        <button class="task-action-btn delete-btn" data-id="${task.id}" title="업무 삭제">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;

    // Bind Toggle Action
    const checkbox = taskItem.querySelector('.task-checkbox-input');
    checkbox.addEventListener('change', () => handleToggleComplete(task.id));

    // Bind Delete Action
    const deleteBtn = taskItem.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
      if (confirm(`'${task.title}' 업무를 삭제하시겠습니까?`)) {
        handleDeleteTask(task.id);
      }
    });

    tasksListPanel.appendChild(taskItem);
  });
}

// Pomodoro Focus Timer Section
function setTimerMode(mode, duration, activeBtn) {
  // Stop existing timer
  clearInterval(timerInterval);
  timerRunning = false;
  timerStartBtn.textContent = '시작';
  timerStartBtn.style.backgroundColor = 'var(--accent-color)';
  
  timerMode = mode;
  timerTimeLeft = duration;
  timerTotalDuration = duration;
  
  // Set UI elements
  document.querySelectorAll('.timer-mode-btn').forEach(btn => btn.classList.remove('active'));
  activeBtn.classList.add('active');

  updateTimerDisplay();
}

function updateTimerDisplay() {
  const minutes = Math.floor(timerTimeLeft / 60);
  const seconds = timerTimeLeft % 60;
  timerTimeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // Update progress stroke offset
  const circumference = 282.743;
  const progressRatio = timerTimeLeft / timerTotalDuration;
  const offset = circumference - (progressRatio * circumference);
  timerProgressCircle.style.strokeDashoffset = offset;
}

function toggleTimer() {
  if (timerRunning) {
    // Pause
    clearInterval(timerInterval);
    timerRunning = false;
    timerStartBtn.textContent = '시작';
    timerStartBtn.style.backgroundColor = 'var(--accent-color)';
  } else {
    // Start
    timerRunning = true;
    timerStartBtn.textContent = '일시정지';
    timerStartBtn.style.backgroundColor = 'var(--color-grading)';
    
    // Play single soft tick sound to start
    playTone(600, 0.05);

    timerInterval = setInterval(() => {
      timerTimeLeft--;
      updateTimerDisplay();

      if (timerTimeLeft <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        timerStartBtn.textContent = '완료';
        timerStartBtn.style.backgroundColor = 'var(--color-admin)';
        
        playAlertSound();
        alert(timerMode === 'work' ? "집중 시간이 끝났습니다! 잠시 휴식 시간을 가져보세요." : "휴식이 종료되었습니다! 다시 업무에 몰입해볼까요?");
        
        // Auto reset to default state
        resetTimer();
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerStartBtn.textContent = '시작';
  timerStartBtn.style.backgroundColor = 'var(--accent-color)';
  
  // Reset based on current mode
  if (timerMode === 'work') timerTimeLeft = 1500;
  else if (timerMode === 'short') timerTimeLeft = 300;
  else if (timerMode === 'long') timerTimeLeft = 900;
  
  updateTimerDisplay();
}

// Student Observation Log Section
function handleAddStudentLog(e) {
  e.preventDefault();
  
  const name = studentNameInput.value.trim();
  const classId = studentClassSelect.value;
  const memo = studentMemoTextarea.value.trim();

  if (!name || !memo) return;

  const newLog = {
    id: Date.now().toString(),
    name,
    classId,
    memo,
    date: new Date().toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  };

  studentLogs.unshift(newLog); // Put new logs at the beginning
  saveLogs();

  // Reset inputs
  studentNameInput.value = '';
  studentMemoTextarea.value = '';
  
  renderStudentLogs();
  playSuccessSound();
}

function handleDeleteStudentLog(logId) {
  studentLogs = studentLogs.filter(l => l.id !== logId);
  saveLogs();
  renderStudentLogs();
}

function renderStudentLogs() {
  studentLogList.innerHTML = '';
  
  const query = searchLogsInput.value.trim().toLowerCase();
  const filteredLogs = studentLogs.filter(log => log.name.toLowerCase().includes(query));

  if (filteredLogs.length === 0) {
    studentLogList.innerHTML = `
      <div style="text-align: center; padding: 1.5rem; font-size: 0.8rem; color: var(--text-muted);">
        기록된 관찰 내용이 없습니다.
      </div>
    `;
    return;
  }

  filteredLogs.forEach(log => {
    const item = document.createElement('div');
    item.className = 'student-log-item';
    
    item.innerHTML = `
      <div class="student-log-header">
        <div class="student-log-meta">
          <span class="student-log-name">${escapeHtml(log.name)}</span>
          <span class="student-log-class">${log.classId === 'general' ? '공통' : log.classId}</span>
        </div>
        <button class="delete-log-btn" data-id="${log.id}" title="기록 삭제">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <span class="student-log-text">${escapeHtml(log.memo)}</span>
      <span class="student-log-date">${log.date}</span>
    `;

    // Bind Delete
    item.querySelector('.delete-log-btn').addEventListener('click', () => {
      if (confirm(`'${log.name}' 학생의 관찰 일지를 삭제하시겠습니까?`)) {
        handleDeleteStudentLog(log.id);
      }
    });

    studentLogList.appendChild(item);
  });
}

// Helper to escape HTML tags and prevent XSS
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}
