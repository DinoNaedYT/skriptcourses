// Minecraft Skript Course Core Logic
document.addEventListener("DOMContentLoaded", () => {
  // --- State Variables ---
  let activeTab = "dashboard";
  let activeLessonId = null;
  let activeQuizId = null;
  let activeChallengeIndex = 0;
  
  // Progress states loaded from LocalStorage
  let progress = {
    lessons: [],
    quizzes: [],
    challenges: []
  };

  // Load progress from localStorage
  function loadProgress() {
    const saved = localStorage.getItem("minecraft_skript_progress");
    if (saved) {
      try {
        progress = JSON.parse(saved);
        // Guarantee all arrays exist
        if (!progress.lessons) progress.lessons = [];
        if (!progress.quizzes) progress.quizzes = [];
        if (!progress.challenges) progress.challenges = [];
      } catch (e) {
        console.error("Error reading progress", e);
      }
    }
  }

  // Save progress to localStorage
  function saveProgress() {
    localStorage.setItem("minecraft_skript_progress", JSON.stringify(progress));
    updateProgressUI();
  }

  // Total Course Items calculation
  function getCourseStats() {
    let totalLessons = 0;
    courseData.modules.forEach(m => totalLessons += m.lessons.length);
    const totalQuizzes = courseData.quizzes.length;
    const totalChallenges = courseData.challenges.length;
    const totalItems = totalLessons + totalQuizzes + totalChallenges;
    
    const completedLessons = progress.lessons.length;
    const completedQuizzes = progress.quizzes.length;
    const completedChallenges = progress.challenges.length;
    const completedItems = completedLessons + completedQuizzes + completedChallenges;

    const percent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
    
    return {
      totalLessons, completedLessons,
      totalQuizzes, completedQuizzes,
      totalChallenges, completedChallenges,
      totalItems, completedItems,
      percent
    };
  }

  // Update progress bars & dashboard numbers
  function updateProgressUI() {
    const stats = getCourseStats();
    
    // Update sidebar progress bar
    const bar = document.querySelector(".progress-bar-fill");
    const label = document.querySelector(".progress-percent");
    if (bar) bar.style.width = stats.percent + "%";
    if (label) label.textContent = stats.percent + "%";

    // Update progress markers on modules list if active
    if (activeTab === "modules") {
      renderModulesList();
    }
    // Update dashboard metrics
    if (activeTab === "dashboard") {
      renderDashboard();
    }
    // Update Quiz lists
    if (activeTab === "quizzes") {
      renderQuizHub();
    }
    // Update Playground indicators
    if (activeTab === "playground") {
      renderChallengeList();
    }
  }

  // --- SPA Router ---
  const navItems = document.querySelectorAll("[data-target]");
  const sections = document.querySelectorAll(".content-section");
  const mobileSidebar = document.getElementById("sidebar");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");

  // Nav Click Handler
  navItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const target = item.getAttribute("data-target");
      switchTab(target);
      
      // Close mobile menu if open
      if (mobileSidebar) mobileSidebar.classList.remove("mobile-open");
    });
  });

  // Mobile Hamburger Toggle
  if (mobileMenuBtn && mobileSidebar) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileSidebar.classList.toggle("mobile-open");
    });
  }

  function switchTab(tabId) {
    activeTab = tabId;
    activeLessonId = null;
    activeQuizId = null;

    // Manage active states on buttons
    navItems.forEach(nav => {
      if (nav.getAttribute("data-target") === tabId) {
        nav.classList.add("active");
      } else {
        nav.classList.remove("active");
      }
    });

    // Swap sections
    sections.forEach(sec => {
      if (sec.id === tabId) {
        sec.classList.add("active");
      } else {
        sec.classList.remove("active");
      }
    });

    // Populate data depending on selected panel
    if (tabId === "dashboard") renderDashboard();
    else if (tabId === "modules") renderModulesList();
    else if (tabId === "quizzes") renderQuizHub();
    else if (tabId === "playground") initPlayground();
    else if (tabId === "documentation") initDocumentation();
    
    // Scroll to top
    document.querySelector(".main-content").scrollTop = 0;
  }

  // --- Dashboard Controller ---
  function renderDashboard() {
    const stats = getCourseStats();
    const dashboardSec = document.getElementById("dashboard");
    
    // Find next uncompleted lesson
    let nextLesson = null;
    outerLoop:
    for (let m of courseData.modules) {
      for (let l of m.lessons) {
        if (!progress.lessons.includes(l.id)) {
          nextLesson = l;
          break outerLoop;
        }
      }
    }

    const nextLessonHTML = nextLesson 
      ? `<div class="dashboard-card mt-4" id="next-lesson-card" data-lesson="${nextLesson.id}">
          <div class="card-icon" style="color: var(--color-success); background-color: rgba(0, 245, 212, 0.1);">
            <i class="fas fa-play"></i>
          </div>
          <h3>Next Up: ${nextLesson.title}</h3>
          <p>Resume your learning journey and pick up right where you left off!</p>
          <button class="btn-primary mt-4" style="padding: 8px 16px; font-size: 0.9rem;">Start Lesson</button>
         </div>`
      : `<div class="dashboard-card mt-4" style="border-color: var(--color-success)">
          <div class="card-icon" style="color: var(--color-success); background-color: rgba(0, 245, 212, 0.1);">
            <i class="fas fa-trophy"></i>
          </div>
          <h3>Course Complete!</h3>
          <p>Congratulations! You have completed all the lessons on Minecraft Skript. Put your skills to the test in the Playground challenges!</p>
         </div>`;

    dashboardSec.innerHTML = `
      <div class="hero-banner">
        <h2>Master Minecraft Skripting</h2>
        <p>Learn how to create custom commands, listeners, systems, and mechanics in plain English. No complex Java setups required.</p>
        <button class="btn-primary" id="dashboard-start-btn">
          <i class="fas fa-graduation-cap"></i> Start Learning
        </button>
      </div>

      <div class="grid-dashboard">
        <div class="dashboard-card" onclick="window.antigravityRouter('modules')">
          <div class="card-icon"><i class="fas fa-book"></i></div>
          <h3>${stats.completedLessons} / ${stats.totalLessons} Lessons</h3>
          <p>Read explanations and view code syntax guides.</p>
        </div>
        <div class="dashboard-card" onclick="window.antigravityRouter('quizzes')">
          <div class="card-icon" style="color: var(--color-warning); background-color: rgba(255, 183, 3, 0.1);"><i class="fas fa-clipboard-question"></i></div>
          <h3>${stats.completedQuizzes} / ${stats.totalQuizzes} Quizzes</h3>
          <p>Test your knowledge with multiple choice assessments.</p>
        </div>
        <div class="dashboard-card" onclick="window.antigravityRouter('playground')">
          <div class="card-icon" style="color: var(--color-success); background-color: rgba(0, 245, 212, 0.1);"><i class="fas fa-code"></i></div>
          <h3>${stats.completedChallenges} / ${stats.totalChallenges} Challenges</h3>
          <p>Solve coding problems in the interactive editor.</p>
        </div>
      </div>

      <h2>Your Learning Path</h2>
      ${nextLessonHTML}
    `;

    // Hook up dynamic buttons
    document.getElementById("dashboard-start-btn").addEventListener("click", () => {
      switchTab("modules");
    });

    const nextCard = document.getElementById("next-lesson-card");
    if (nextCard) {
      nextCard.addEventListener("click", () => {
        const lessonId = nextCard.getAttribute("data-lesson");
        openLesson(lessonId);
      });
    }
  }

  // Make router global so inline onclick handlers on dashboard work
  window.antigravityRouter = (tabId) => {
    switchTab(tabId);
  };

  // --- Modules / Lessons List Controller ---
  function renderModulesList() {
    const modulesSec = document.getElementById("modules");
    let html = `
      <div class="module-hub-header">
        <h2>Skript Curriculum Course</h2>
        <p>Complete each module's lessons, then take the quiz to test your comprehension.</p>
      </div>
      <div class="module-grid">
    `;

    courseData.modules.forEach(m => {
      html += `
        <div class="module-block">
          <div class="module-block-header">
            <h3>${m.title}</h3>
            <p>${m.description}</p>
          </div>
          <div class="lessons-list">
      `;

      m.lessons.forEach(l => {
        const isCompleted = progress.lessons.includes(l.id);
        const statusClass = isCompleted ? "completed" : "in-progress";
        const statusText = isCompleted ? "Completed" : "Start";
        
        html += `
          <div class="lesson-card" data-lesson-id="${l.id}">
            <div class="lesson-card-header">
              <span class="lesson-card-title">${l.title}</span>
              <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="lesson-card-footer">
              <span style="font-size: 0.8rem; color: var(--text-muted);">
                <i class="far fa-clock"></i> ~5 mins
              </span>
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += `</div>`;
    modulesSec.innerHTML = html;

    // Attach Click Handlers
    document.querySelectorAll(".lesson-card").forEach(card => {
      card.addEventListener("click", () => {
        const lessonId = card.getAttribute("data-lesson-id");
        openLesson(lessonId);
      });
    });
  }

  // --- Lesson Reader Controller ---
  function openLesson(lessonId) {
    activeLessonId = lessonId;
    
    // Find active lesson and module
    let currentLesson = null;
    let currentModule = null;
    let nextLesson = null;
    let prevLesson = null;
    
    let allLessons = [];
    courseData.modules.forEach(m => {
      m.lessons.forEach(l => {
        allLessons.push({ lesson: l, mod: m });
      });
    });

    const index = allLessons.findIndex(item => item.lesson.id === lessonId);
    if (index !== -1) {
      currentLesson = allLessons[index].lesson;
      currentModule = allLessons[index].mod;
      if (index > 0) prevLesson = allLessons[index - 1].lesson;
      if (index < allLessons.length - 1) nextLesson = allLessons[index + 1].lesson;
    }

    if (!currentLesson) return;

    const isCompleted = progress.lessons.includes(lessonId);
    const completeBtnText = isCompleted 
      ? `<i class="fas fa-check-double"></i> Completed` 
      : `<i class="fas fa-check"></i> Mark Complete`;
    const completeBtnClass = isCompleted ? "btn-secondary" : "btn-primary";

    const modulesSec = document.getElementById("modules");
    modulesSec.innerHTML = `
      <div class="lesson-reader">
        <div class="lesson-reader-header">
          <button class="lesson-back-btn" id="lesson-back-btn">
            <i class="fas fa-arrow-left"></i> Back to Lessons
          </button>
          <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600;">
            ${currentModule.title}
          </span>
        </div>
        
        <h2>${currentLesson.title}</h2>
        
        <div class="lesson-body mt-4">
          ${currentLesson.content}
        </div>

        <div class="lesson-footer">
          <div>
            ${prevLesson ? `<button class="btn-secondary" id="prev-lesson-btn" data-id="${prevLesson.id}"><i class="fas fa-chevron-left"></i> Previous</button>` : ''}
          </div>
          <div>
            <button class="${completeBtnClass}" id="complete-lesson-btn">${completeBtnText}</button>
          </div>
          <div>
            ${nextLesson ? `<button class="btn-secondary" id="next-lesson-btn" data-id="${nextLesson.id}">Next <i class="fas fa-chevron-right"></i></button>` : ''}
          </div>
        </div>
      </div>
    `;

    // Add clipboard handlers to code blocks in lessons
    document.querySelectorAll(".lesson-body pre").forEach(pre => {
      pre.style.position = "relative";
      const copyBtn = document.createElement("button");
      copyBtn.innerHTML = `<i class="far fa-copy"></i>`;
      copyBtn.className = "btn-secondary";
      copyBtn.style.position = "absolute";
      copyBtn.style.right = "8px";
      copyBtn.style.top = "8px";
      copyBtn.style.padding = "4px 8px";
      copyBtn.style.fontSize = "0.75rem";
      copyBtn.title = "Copy Code";
      
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(pre.innerText);
        copyBtn.innerHTML = `<i class="fas fa-check" style="color: var(--color-success);"></i>`;
        setTimeout(() => {
          copyBtn.innerHTML = `<i class="far fa-copy"></i>`;
        }, 2000);
      });
      pre.appendChild(copyBtn);
    });

    // Setup Navigation Listeners
    document.getElementById("lesson-back-btn").addEventListener("click", () => {
      renderModulesList();
      document.querySelector(".main-content").scrollTop = 0;
    });

    const completeBtn = document.getElementById("complete-lesson-btn");
    completeBtn.addEventListener("click", () => {
      if (!progress.lessons.includes(lessonId)) {
        progress.lessons.push(lessonId);
        completeBtn.className = "btn-secondary";
        completeBtn.innerHTML = `<i class="fas fa-check-double"></i> Completed`;
        saveProgress();
      } else {
        // Toggle complete off if clicked again
        progress.lessons = progress.lessons.filter(id => id !== lessonId);
        completeBtn.className = "btn-primary";
        completeBtn.innerHTML = `<i class="fas fa-check"></i> Mark Complete`;
        saveProgress();
      }
    });

    const prevBtn = document.getElementById("prev-lesson-btn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        openLesson(prevBtn.getAttribute("data-id"));
        document.querySelector(".main-content").scrollTop = 0;
      });
    }

    const nextBtn = document.getElementById("next-lesson-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        openLesson(nextBtn.getAttribute("data-id"));
        document.querySelector(".main-content").scrollTop = 0;
      });
    }
  }

  // --- Quizzes Controller ---
  function renderQuizHub() {
    const quizzesSec = document.getElementById("quizzes");
    let html = `
      <div class="module-hub-header">
        <h2>Module Assessments</h2>
        <p>Test your Skript understanding! You can repeat quizzes multiple times.</p>
      </div>
      <div class="quiz-hub-list">
    `;

    courseData.quizzes.forEach(q => {
      const isCompleted = progress.quizzes.includes(q.id);
      const btnText = isCompleted ? "Retake Quiz" : "Start Quiz";
      const statusText = isCompleted 
        ? `<span class="status-badge completed">Passed</span>` 
        : `<span class="status-badge locked">Not Taken</span>`;
      
      // Find module title
      const mod = courseData.modules.find(m => m.id === q.module);
      const modName = mod ? mod.title : "Skript Basics";

      html += `
        <div class="quiz-card">
          <div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 12px; align-items: center;">
              <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: bold; text-transform: uppercase;">${modName}</span>
              ${statusText}
            </div>
            <h3 class="mb-4">${q.title}</h3>
            <p class="mb-4" style="color: var(--text-secondary); font-size: 0.9rem;">
              Contains ${q.questions.length} conceptual multiple choice questions covering variables, events, and script structures.
            </p>
          </div>
          <button class="btn-primary mt-4 w-100 start-quiz-btn" data-quiz-id="${q.id}">
            ${btnText}
          </button>
        </div>
      `;
    });

    html += `</div>`;
    quizzesSec.innerHTML = html;

    // Bind Quiz Click Events
    document.querySelectorAll(".start-quiz-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-quiz-id");
        startQuizSession(qid);
      });
    });
  }

  // Active Quiz State
  let quizQuestions = [];
  let currentQuestionIndex = 0;
  let selectedOptionIndex = null;
  let correctAnswersCount = 0;

  function startQuizSession(quizId) {
    activeQuizId = quizId;
    const quiz = courseData.quizzes.find(q => q.id === quizId);
    if (!quiz) return;

    quizQuestions = quiz.questions;
    currentQuestionIndex = 0;
    correctAnswersCount = 0;
    selectedOptionIndex = null;

    renderQuizQuestion(quiz);
  }

  function renderQuizQuestion(quiz) {
    const quizzesSec = document.getElementById("quizzes");
    const q = quizQuestions[currentQuestionIndex];
    
    let optionsHTML = "";
    q.options.forEach((opt, idx) => {
      optionsHTML += `
        <div class="quiz-option" data-idx="${idx}">
          <div class="quiz-option-indicator"></div>
          <div>${opt}</div>
        </div>
      `;
    });

    quizzesSec.innerHTML = `
      <div class="quiz-container">
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 24px; color: var(--text-muted); font-size: 0.9rem; font-weight: 500;">
          <span>${quiz.title}</span>
          <span>Question ${currentQuestionIndex + 1} of ${quizQuestions.length}</span>
        </div>
        
        <div class="quiz-question-box">
          <p class="quiz-question-text">${q.question}</p>
          <div class="quiz-options">
            ${optionsHTML}
          </div>
        </div>

        <div class="quiz-explanation" id="quiz-explain-box">
          <div class="doc-detail-label">Explanation:</div>
          <p style="color: var(--text-primary); font-size: 0.95rem;">${q.explanation}</p>
        </div>

        <div class="lesson-footer" style="margin-top: 30px;">
          <button class="btn-secondary" id="quiz-abort-btn">Quit Quiz</button>
          <button class="btn-primary" id="quiz-submit-btn" disabled>Submit Answer</button>
        </div>
      </div>
    `;

    // Quit Quiz
    document.getElementById("quiz-abort-btn").addEventListener("click", () => {
      renderQuizHub();
    });

    // Select Option Handler
    const optionCards = document.querySelectorAll(".quiz-option");
    optionCards.forEach(card => {
      card.addEventListener("click", () => {
        // If already checked, click does nothing
        if (document.getElementById("quiz-submit-btn").textContent === "Next Question" || 
            document.getElementById("quiz-submit-btn").textContent === "Finish Quiz") {
          return;
        }

        optionCards.forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        selectedOptionIndex = parseInt(card.getAttribute("data-idx"));
        document.getElementById("quiz-submit-btn").removeAttribute("disabled");
      });
    });

    // Submit / Proceed Handler
    const submitBtn = document.getElementById("quiz-submit-btn");
    submitBtn.addEventListener("click", () => {
      const mode = submitBtn.textContent;
      
      if (mode === "Submit Answer") {
        const correctIdx = q.correct;
        const explainBox = document.getElementById("quiz-explain-box");
        
        optionCards.forEach((card, idx) => {
          if (idx === correctIdx) {
            card.classList.add("correct");
          } else if (idx === selectedOptionIndex) {
            card.classList.add("incorrect");
          }
        });

        if (selectedOptionIndex === correctIdx) {
          correctAnswersCount++;
          explainBox.style.borderLeftColor = "var(--color-success)";
        } else {
          explainBox.style.borderLeftColor = "var(--color-error)";
        }

        // Show Explanation
        explainBox.style.display = "block";

        // Toggle Next button
        if (currentQuestionIndex < quizQuestions.length - 1) {
          submitBtn.textContent = "Next Question";
        } else {
          submitBtn.textContent = "Finish Quiz";
        }
      } 
      else if (mode === "Next Question") {
        currentQuestionIndex++;
        selectedOptionIndex = null;
        renderQuizQuestion(quiz);
      } 
      else if (mode === "Finish Quiz") {
        renderQuizResult(quiz);
      }
    });
  }

  function renderQuizResult(quiz) {
    const quizzesSec = document.getElementById("quizzes");
    const passed = correctAnswersCount >= Math.ceil(quizQuestions.length * 0.7); // 70% to pass
    
    if (passed && !progress.quizzes.includes(quiz.id)) {
      progress.quizzes.push(quiz.id);
      saveProgress();
    }

    const title = passed ? "Quiz Passed!" : "Quiz Failed";
    const desc = passed 
      ? `Outstanding work! You scored ${correctAnswersCount}/${quizQuestions.length}. Keep learning!`
      : `You scored ${correctAnswersCount}/${quizQuestions.length}. Review the lessons and try again.`;
    const themeColor = passed ? "var(--color-success)" : "var(--color-error)";
    const icon = passed ? "fa-circle-check" : "fa-circle-xmark";

    quizzesSec.innerHTML = `
      <div class="quiz-container" style="text-align: center; padding: 48px 32px;">
        <i class="fa-solid ${icon} mb-4" style="font-size: 4rem; color: ${themeColor};"></i>
        <h2 style="color: ${themeColor}; margin-bottom: 8px;">${title}</h2>
        <p class="mb-4" style="color: var(--text-secondary); max-width: 500px; margin: 0 auto 30px auto;">${desc}</p>
        
        <div style="display: flex; gap: 12px; justify-content: center;">
          <button class="btn-secondary" id="quiz-result-exit-btn">Exit to Quizzes</button>
          <button class="btn-primary" id="quiz-result-retry-btn">Retry Quiz</button>
        </div>
      </div>
    `;

    document.getElementById("quiz-result-exit-btn").addEventListener("click", () => {
      renderQuizHub();
    });

    document.getElementById("quiz-result-retry-btn").addEventListener("click", () => {
      startQuizSession(quiz.id);
    });
  }


  // --- Playground / Challenges Controller ---
  function initPlayground() {
    // Fill main container structures
    const playgroundSec = document.getElementById("playground");
    playgroundSec.innerHTML = `
      <div class="module-hub-header">
        <h2>Coding Playground</h2>
        <p>Complete script challenges to unlock points. Read the instructions, fill out the editor, and click run!</p>
      </div>

      <div class="playground-layout">
        <div class="playground-sidebar">
          <h4>Select Challenge</h4>
          <div class="challenge-selector-list" id="challenge-select-list"></div>
          
          <div class="challenge-details-box" id="challenge-details-panel">
            <!-- Active details filled dynamically -->
          </div>
        </div>

        <div class="editor-window">
          <div class="editor-header">
            <div class="editor-title">
              <div class="editor-status" id="editor-light"></div>
              <span id="editor-file-title">main.sk</span>
            </div>
            <div class="editor-controls">
              <div class="editor-dot red"></div>
              <div class="editor-dot yellow"></div>
              <div class="editor-dot green"></div>
            </div>
          </div>

          <div class="editor-body">
            <div class="editor-line-numbers" id="editor-nums">
              1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>10
            </div>
            <textarea class="editor-textarea" id="editor-input" spellcheck="false" placeholder="Write code here..."></textarea>
          </div>

          <div class="editor-console">
            <div class="console-header">Server Console Output</div>
            <div class="console-output" id="console-output-box">> System ready. Press Run & Check to test script.</div>
          </div>

          <div class="editor-footer">
            <button class="btn-secondary" id="playground-reset-btn">Reset Code</button>
            <button class="btn-primary" id="playground-run-btn"><i class="fas fa-play"></i> Run & Check</button>
          </div>
        </div>
      </div>
    `;

    // Set layout size and attach key handler to support tabs inside editor
    const textarea = document.getElementById("editor-input");
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.substring(0, start) + "    " + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 4;
      }
    });

    renderChallengeList();
    loadChallenge(activeChallengeIndex);

    // Bind footer actions
    document.getElementById("playground-reset-btn").addEventListener("click", () => {
      const challenge = courseData.challenges[activeChallengeIndex];
      textarea.value = challenge.template;
      clearConsole();
    });

    document.getElementById("playground-run-btn").addEventListener("click", () => {
      evaluateChallengeCode();
    });
  }

  function renderChallengeList() {
    const list = document.getElementById("challenge-select-list");
    if (!list) return;
    
    let html = "";
    courseData.challenges.forEach((ch, idx) => {
      const isCompleted = progress.challenges.includes(ch.id);
      const icon = isCompleted ? `<i class="fas fa-circle-check text-success" style="float:right;"></i>` : '';
      const activeClass = idx === activeChallengeIndex ? "active" : "";
      
      html += `
        <button class="challenge-selector-btn ${activeClass}" data-idx="${idx}">
          Challenge ${idx + 1}: ${ch.title.split(":")[1] || ch.title}
          ${icon}
        </button>
      `;
    });
    list.innerHTML = html;

    // Attach click events
    list.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"));
        activeChallengeIndex = idx;
        
        // Re-toggle highlight
        list.querySelectorAll("button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        loadChallenge(idx);
      });
    });
  }

  function loadChallenge(idx) {
    const challenge = courseData.challenges[idx];
    const details = document.getElementById("challenge-details-panel");
    const textarea = document.getElementById("editor-input");
    const filename = document.getElementById("editor-file-title");
    
    filename.textContent = challenge.title.toLowerCase().replace(/[^a-z0-9]/g, "_") + ".sk";
    
    details.innerHTML = `
      <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 8px 0;">
      <h4>Goal</h4>
      <p class="challenge-desc">${challenge.description}</p>
      
      <h4>Hint</h4>
      <p class="challenge-hint">${challenge.hint}</p>
    `;

    textarea.value = challenge.template;
    clearConsole();
  }

  function clearConsole() {
    const consoleBox = document.getElementById("console-output-box");
    const light = document.getElementById("editor-light");
    
    consoleBox.className = "console-output";
    consoleBox.innerHTML = "> Server ready. Press Run & Check to test script.";
    
    light.className = "editor-status";
  }

  function evaluateChallengeCode() {
    const challenge = courseData.challenges[activeChallengeIndex];
    const code = document.getElementById("editor-input").value;
    const consoleBox = document.getElementById("console-output-box");
    const light = document.getElementById("editor-light");
    
    consoleBox.innerHTML = "> Compiling /sk reload " + document.getElementById("editor-file-title").textContent + "...<br>";
    
    setTimeout(() => {
      // Evaluate
      const result = challenge.evaluator(code);
      if (result.success) {
        consoleBox.className = "console-output success";
        consoleBox.innerHTML += `[Skript] Reload success! Challenge Completed.<br>> SUCCESS: ${result.message}`;
        light.className = "editor-status success";

        // Add to completed list
        if (!progress.challenges.includes(challenge.id)) {
          progress.challenges.push(challenge.id);
          saveProgress();
          renderChallengeList(); // Reload checkbox check
        }
      } else {
        consoleBox.className = "console-output error";
        consoleBox.innerHTML += `[Skript] Reload failed! Syntax errors found.<br>> ERROR: ${result.message}`;
        light.className = "editor-status error";
      }
    }, 800);
  }

  // --- Documentation Controller ---
  let activeDocFilter = "All";
  
  function initDocumentation() {
    const docSec = document.getElementById("documentation");
    docSec.innerHTML = `
      <div class="module-hub-header">
        <h2>Skript Documentation Reference</h2>
        <p>Search and inspect available events, actions, checks, and values in the standard Skript inventory.</p>
      </div>

      <div class="doc-search-wrapper">
        <i class="fas fa-magnifying-glass"></i>
        <input type="text" class="doc-search-input" id="doc-search-field" placeholder="Search events, effects, conditions...">
      </div>

      <div class="doc-filters" id="doc-filter-tabs">
        <button class="doc-filter-btn active" data-filter="All">All Reference</button>
        <button class="doc-filter-btn" data-filter="Event">Events</button>
        <button class="doc-filter-btn" data-filter="Effect">Effects</button>
        <button class="doc-filter-btn" data-filter="Condition">Conditions</button>
        <button class="doc-filter-btn" data-filter="Expression">Expressions</button>
      </div>

      <div class="doc-list" id="doc-list-container">
        <!-- Rendered lists fill dynamically -->
      </div>
    `;

    // Search input typing handler
    document.getElementById("doc-search-field").addEventListener("input", filterAndRenderDocs);

    // Filter tab handler
    const filters = document.getElementById("doc-filter-tabs");
    filters.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        filters.querySelectorAll("button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeDocFilter = btn.getAttribute("data-filter");
        filterAndRenderDocs();
      });
    });

    filterAndRenderDocs();
  }

  function filterAndRenderDocs() {
    const query = document.getElementById("doc-search-field").value.trim().toLowerCase();
    const container = document.getElementById("doc-list-container");
    if (!container) return;

    let items = courseData.documentation;

    // Filter by Tab Type
    if (activeDocFilter !== "All") {
      items = items.filter(item => item.type === activeDocFilter);
    }

    // Filter by search Query
    if (query !== "") {
      items = items.filter(item => 
        item.name.toLowerCase().includes(query) || 
        item.description.toLowerCase().includes(query) ||
        item.syntax.toLowerCase().includes(query)
      );
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; color: var(--text-muted);">
          <i class="fa-solid fa-face-meh mb-4" style="font-size: 2.5rem;"></i>
          <p>No documentation matches your filter/search criteria.</p>
        </div>
      `;
      return;
    }

    let html = "";
    items.forEach(doc => {
      const typeClass = doc.type.toLowerCase();
      html += `
        <div class="doc-card">
          <div class="doc-card-header">
            <span class="doc-card-title">${doc.name}</span>
            <span class="doc-type-badge ${typeClass}">${doc.type}</span>
          </div>
          <div class="doc-card-desc">${doc.description}</div>
          <div class="doc-card-details">
            <div class="doc-detail-row">
              <div class="doc-detail-label">Syntax:</div>
              <div class="doc-detail-value">${doc.syntax}</div>
            </div>
            <div class="doc-detail-row" style="margin-top: 10px;">
              <div class="doc-detail-label">Example:</div>
              <div class="doc-detail-value" style="color: var(--color-success);">${doc.example}</div>
            </div>
          </div>
        </div>
      `;
    });
    
    container.innerHTML = html;
  }

  // --- Initialize app ---
  loadProgress();
  switchTab("dashboard");
  updateProgressUI();
});
