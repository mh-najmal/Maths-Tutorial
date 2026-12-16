// =========================================================================
// TAILWIND CONFIGURATION
// =========================================================================
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#FFE600',       // Electric learning yellow from logo
          'yellow-dark': '#E5CF00',
          'yellow-light': '#FFF9C2',
          cream: '#FAF6EE',        // Warm luxury paper cream
          'cream-light': '#FFFDF9',
          'cream-border': '#E8DFC9',
          ink: '#111317',          // Deep black ink
          'ink-muted': '#565E6C',
          orange: '#FF5416',       // Hot orange accent
          'orange-hover': '#E04206',
          chalkboard: '#15241C',   // Chalkboard deep forest green
          'chalkboard-card': '#1E3429',
          chalk: '#EAF8ED',
        }
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        hand: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        'brutal': '4px 4px 0px #111317',
        'brutal-lg': '6px 6px 0px #111317',
        'brutal-xl': '8px 8px 0px #111317',
        'brutal-hover': '2px 2px 0px #111317',
        'brutal-orange': '4px 4px 0px #FF5416',
        'chalk': '0 8px 30px rgba(0, 0, 0, 0.25)',
      }
    }
  }
}

// =========================================================================
// APPLICATION LOGIC
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  
  // Update copyright year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  // -----------------------------------------------------------------------
  // 2. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
  // -----------------------------------------------------------------------
  const revealItems = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.02,
      rootMargin: '0px 0px 80px 0px'
    });

    revealItems.forEach(item => {
      revealObserver.observe(item);
      // Eagerly reveal items already visible or near top of page
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80) {
        item.classList.add('revealed');
      }
    });
  } else {
    revealItems.forEach(item => item.classList.add('revealed'));
  }

  // -----------------------------------------------------------------------
  // 3. STATS ANIMATED NUMBER COUNTERS
  // -----------------------------------------------------------------------
  const counters = document.querySelectorAll('.counter');
  let countersStarted = false;

  const runCounters = () => {
    counters.forEach(counter => {
      const target = parseFloat(counter.getAttribute('data-target'));
      const duration = 1800; // 1.8s
      const startTime = performance.now();

      const updateCount = (currentTime) => {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        // Ease out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(easeOut * target);

        counter.textContent = currentVal.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          counter.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(updateCount);
    });
  };

  const statsSection = document.getElementById('stats');
  if (statsSection && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      if (entries[0].isIntersecting && !countersStarted) {
        countersStarted = true;
        runCounters();
        observer.unobserve(statsSection);
      }
    }, { threshold: 0.25 });
    statsObserver.observe(statsSection);
  } else {
    runCounters();
  }

  // -----------------------------------------------------------------------
  // 4. CORE PILLARS + GLOBAL REACH (pillar panels, region tabs, flap board)
  // -----------------------------------------------------------------------
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Pillars: accordion on mobile, expanding panels on desktop ---
  const pillars = Array.from(document.querySelectorAll('.pillar'));
  const wideScreen = window.matchMedia('(min-width: 1024px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const setPillar = (pillar, open) => {
    pillar.classList.toggle('is-open', open);
    pillar.querySelector('.pillar-head').setAttribute('aria-expanded', String(open));
  };
  const openPillar = (pillar, fromClick) => {
    const isOpen = pillar.classList.contains('is-open');
    // On mobile a second tap closes it; on desktop one panel always stays open
    if (isOpen) {
      if (fromClick && !wideScreen.matches) setPillar(pillar, false);
      return;
    }
    pillars.forEach(p => setPillar(p, p === pillar));
  };

  pillars.forEach(pillar => {
    pillar.querySelector('.pillar-head').addEventListener('click', () => openPillar(pillar, true));
    pillar.addEventListener('mouseenter', () => {
      if (wideScreen.matches && finePointer.matches) openPillar(pillar, false);
    });
  });
  wideScreen.addEventListener('change', (e) => {
    if (e.matches && pillars.length && !pillars.some(p => p.classList.contains('is-open'))) {
      openPillar(pillars[0], false);
    }
  });

  // --- Region tabs for the boarding passes ---
  const passTabs = Array.from(document.querySelectorAll('.pass-tab'));
  const selectTab = (tab, moveFocus) => {
    passTabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (moveFocus) tab.focus();
    const row = tab.parentElement;
    if (row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - 8, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };
  passTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: passTabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      selectTab(passTabs[(next + passTabs.length) % passTabs.length], true);
    });
  });

  // --- Split-flap "now teaching" board ---
  const flapRow = document.getElementById('flapRow');
  if (flapRow) {
    const WORDS = ['CBSE', 'ICSE · ISC', 'IB DP', 'IB MYP', 'IGCSE', 'A LEVEL', 'GCSE', 'AP CALCULUS', 'SAT MATH', 'COMMON CORE', 'OLYMPIAD', 'STATE BOARD'];
    const SIZE = 11;
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const cells = Array.from({ length: SIZE }, () => {
      const cell = document.createElement('span');
      cell.className = 'flap';
      cell.textContent = ' ';
      flapRow.appendChild(cell);
      return cell;
    });
    const centre = (w) => (' '.repeat(Math.floor((SIZE - w.length) / 2)) + w).padEnd(SIZE, ' ');

    const showWord = (word) => {
      const target = centre(word);
      cells.forEach((cell, i) => {
        const finalChar = target[i];
        if (reduceMotion) { cell.textContent = finalChar; return; }
        if (cell.textContent === finalChar && finalChar === ' ') return;
        let spins = 2 + (i % 3) + Math.floor(Math.random() * 3);
        const flip = () => {
          if (cell.animate) {
            cell.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-75deg)' }, { transform: 'rotateX(0deg)' }], { duration: 90 });
          }
          if (spins-- > 0) {
            cell.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            setTimeout(flip, 70);
          } else {
            cell.textContent = finalChar;
          }
        };
        setTimeout(flip, i * 35);
      });
    };

    let wordIndex = 0;
    let flapVisible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { flapVisible = entry.isIntersecting; }).observe(flapRow);
    }
    const cycle = () => {
      if (flapVisible) {
        showWord(WORDS[wordIndex]);
        wordIndex = (wordIndex + 1) % WORDS.length;
      }
      setTimeout(cycle, reduceMotion ? 4000 : 2800);
    };
    cycle();
  }

  // -----------------------------------------------------------------------
  // 5. "TRY A TRICK" (Multiply by 11 Interactive Widget)
  // -----------------------------------------------------------------------
  const trickInput = document.getElementById('trickInput');
  const calculateTrickBtn = document.getElementById('calculateTrickBtn');
  const presetBtns = document.querySelectorAll('.preset-btn');

  const step1DigitA = document.getElementById('step1DigitA');
  const step1DigitB = document.getElementById('step1DigitB');
  const step1Note = document.getElementById('step1Note');

  const step2DigitA = document.getElementById('step2DigitA');
  const step2DigitB = document.getElementById('step2DigitB');
  const step2Sum = document.getElementById('step2Sum');
  const step2Note = document.getElementById('step2Note');

  const finalDigitA = document.getElementById('finalDigitA');
  const finalDigitMiddle = document.getElementById('finalDigitMiddle');
  const finalDigitB = document.getElementById('finalDigitB');
  const finalVerificationNote = document.getElementById('finalVerificationNote');

  const carryOverBox = document.getElementById('carryOverBox');
  const carryOverExplanation = document.getElementById('carryOverExplanation');

  function updateMultiplyBy11Trick(num) {
    let n = parseInt(num, 10);
    if (isNaN(n) || n < 10) n = 10;
    if (n > 99) n = 99;

    trickInput.value = n;

    const tens = Math.floor(n / 10);
    const units = n % 10;
    const sum = tens + units;
    const hasCarry = sum >= 10;

    // Step 1
    step1DigitA.textContent = tens;
    step1DigitB.textContent = units;
    step1Note.textContent = `Left digit is ${tens}, right digit is ${units}. Leave space in center!`;

    // Step 2
    step2DigitA.textContent = tens;
    step2DigitB.textContent = units;
    step2Sum.textContent = sum;
    step2Note.textContent = `${tens} + ${units} = ${sum}`;

    // Step 3 (Calculation)
    const total = n * 11;
    if (hasCarry) {
      const newTens = tens + Math.floor(sum / 10);
      const remainderUnits = sum % 10;

      finalDigitA.textContent = newTens;
      finalDigitMiddle.textContent = remainderUnits;
      finalDigitB.textContent = units;

      carryOverBox.classList.remove('hidden');
      carryOverExplanation.textContent = `Since ${tens} + ${units} = ${sum} (≥ 10), we keep the ${remainderUnits} in the middle and carry +1 to ${tens}, making it ${newTens}. Total = ${total}!`;
    } else {
      finalDigitA.textContent = tens;
      finalDigitMiddle.textContent = sum;
      finalDigitB.textContent = units;

      carryOverBox.classList.add('hidden');
    }

    finalVerificationNote.textContent = `${n} × 11 = ${total}! (Try checking with a calculator!)`;
  }

  if (calculateTrickBtn) {
    calculateTrickBtn.addEventListener('click', () => {
      updateMultiplyBy11Trick(trickInput.value);
    });
  }

  if (trickInput) {
    trickInput.addEventListener('input', () => {
      if (trickInput.value.length >= 2) {
        updateMultiplyBy11Trick(trickInput.value);
      }
    });
    trickInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        updateMultiplyBy11Trick(trickInput.value);
      }
    });
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const num = btn.getAttribute('data-num');
      updateMultiplyBy11Trick(num);
    });
  });

  // Initialize with 43
  updateMultiplyBy11Trick(43);

  // -----------------------------------------------------------------------
  // 6. SAMPLE VIDEO PREVIEW MODAL
  // -----------------------------------------------------------------------
  const videoCards = document.querySelectorAll('.video-card-trigger');
  const videoModal = document.getElementById('videoModal');
  const closeVideoModalBtn = document.getElementById('closeVideoModalBtn');
  const modalVideoTitle = document.getElementById('modalVideoTitle');
  const modalVideoDesc = document.getElementById('modalVideoDesc');
  const modalVideoDuration = document.getElementById('modalVideoDuration');
  const modalBookDemoBtn = document.getElementById('modalBookDemoBtn');

  videoCards.forEach(card => {
    card.addEventListener('click', () => {
      const title = card.getAttribute('data-title');
      const desc = card.getAttribute('data-desc');
      const dur = card.getAttribute('data-duration');

      modalVideoTitle.textContent = title;
      modalVideoDesc.textContent = desc;
      modalVideoDuration.textContent = dur;

      videoModal.classList.remove('hidden');
    });
  });

  if (closeVideoModalBtn && videoModal) {
    closeVideoModalBtn.addEventListener('click', () => {
      videoModal.classList.add('hidden');
    });

    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) {
        videoModal.classList.add('hidden');
      }
    });

    if (modalBookDemoBtn) {
      modalBookDemoBtn.addEventListener('click', () => {
        videoModal.classList.add('hidden');
      });
    }
  }

  // -----------------------------------------------------------------------
  // 7. MATHEMATICAL QUIZ CHALLENGE (5 Questions with delayed reveals)
  // -----------------------------------------------------------------------
  const quizQuestions = [
    {
      id: 1,
      difficulty: "Classic Sneaky Trap",
      question: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?",
      hint: "Warning: Your subconscious will scream $0.10, but check the algebra!",
      options: [
        { text: "$0.10 (Ten cents)", isCorrect: false },
        { text: "$0.05 (Five cents)", isCorrect: true },
        { text: "$0.01 (One cent)", isCorrect: false },
        { text: "$1.00 (One dollar)", isCorrect: false }
      ],
      explanation: "If the ball were $0.10 and the bat costs $1.00 more, the bat would cost $1.10, making the total $1.20! Let Ball = x. Bat = x + $1.00. Total: x + (x + 1.00) = 1.10 → 2x = 0.10 → Ball x = $0.05!"
    },
    {
      id: 2,
      difficulty: "Rate & Work Fallacy",
      question: "If it takes 5 machines 5 minutes to make 5 math pencils, how long would it take 100 machines to make 100 math pencils?",
      hint: "Does more workers mean more time, or does each worker produce at a fixed rate?",
      options: [
        { text: "100 minutes", isCorrect: false },
        { text: "5 minutes", isCorrect: true },
        { text: "20 minutes", isCorrect: false },
        { text: "1 minute", isCorrect: false }
      ],
      explanation: "Each individual machine takes 5 minutes to complete 1 pencil. Therefore, 100 machines working simultaneously produce 100 pencils in exactly 5 minutes!"
    },
    {
      id: 3,
      difficulty: "Linguistic Logic Trick",
      question: "A farmer has 17 sheep in a pasture. A sudden storm hits, and all but 9 run away. How many sheep does the farmer have left?",
      hint: "Read the phrase 'all but nine' with utmost precision!",
      options: [
        { text: "8 sheep (17 - 9 = 8)", isCorrect: false },
        { text: "9 sheep", isCorrect: true },
        { text: "0 sheep", isCorrect: false },
        { text: "17 sheep", isCorrect: false }
      ],
      explanation: "'All BUT 9 ran away' literally means that exactly 9 sheep remained! 8 sheep ran away, leaving 9 safe with the farmer."
    },
    {
      id: 4,
      difficulty: "Exponential Doubling Trap",
      question: "In a lake, there is a patch of lily pads. Every day, the patch doubles in size. If it takes 48 days for the patch to cover the entire lake, how long would it take to cover half of the lake?",
      hint: "Think backward from day 48!",
      options: [
        { text: "24 days (Half of 48)", isCorrect: false },
        { text: "47 days", isCorrect: true },
        { text: "12 days", isCorrect: false },
        { text: "36 days", isCorrect: false }
      ],
      explanation: "Since the patch doubles every single day, if the lake is full on Day 48, it was half full on Day 47! Linear intuition fails against exponential growth."
    },
    {
      id: 5,
      difficulty: "Possession Riddle",
      question: "You have 3 apples on your desk and you take away 2 apples. How many apples do YOU have now?",
      hint: "Focus on who 'you' are and what action you just performed!",
      options: [
        { text: "1 apple (3 - 2 = 1)", isCorrect: false },
        { text: "2 apples (The ones you took!)", isCorrect: true },
        { text: "3 apples", isCorrect: false },
        { text: "Zero apples", isCorrect: false }
      ],
      explanation: "You took away 2 apples, so YOU have 2 apples! There is 1 apple remaining on the desk, but that's not what the question asked."
    }
  ];

  let currentQuizIndex = 0;
  let userSelectedOptions = [];
  let quizScore = 0;

  const quizProgressBadge = document.getElementById('quizProgressBadge');
  const quizDifficultyBadge = document.getElementById('quizDifficultyBadge');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizHintText = document.getElementById('quizHintText');
  const quizOptionsContainer = document.getElementById('quizOptionsContainer');
  const quizNextBtn = document.getElementById('quizNextBtn');
  const quizStage = document.getElementById('quizStage');
  const quizResultsStage = document.getElementById('quizResultsStage');
  const quizFinalScore = document.getElementById('quizFinalScore');
  const quizPersonalityFeedback = document.getElementById('quizPersonalityFeedback');
  const quizExplanationsList = document.getElementById('quizExplanationsList');
  const quizRestartBtn = document.getElementById('quizRestartBtn');
  const quizShareWhatsAppBtn = document.getElementById('quizShareWhatsAppBtn');
  const quizProgressTicks = document.querySelectorAll('#quizProgressTicks span');

  function loadQuizQuestion(index) {
    const q = quizQuestions[index];
    quizProgressBadge.textContent = `QUESTION ${index + 1} OF 5`;
    quizDifficultyBadge.textContent = `Level: ${q.difficulty}`;
    quizQuestionText.textContent = q.question;
    quizHintText.textContent = q.hint;

    // Update progress ticks
    quizProgressTicks.forEach((tick, i) => {
      if (i === index) {
        tick.className = 'w-3 h-3 rounded-full bg-brand-yellow border-2 border-brand-ink';
      } else if (i < index) {
        tick.className = 'w-3 h-3 rounded-full bg-brand-ink border border-brand-ink';
      } else {
        tick.className = 'w-3 h-3 rounded-full bg-brand-cream-border border border-brand-ink';
      }
    });

    // Reset Next button
    quizNextBtn.disabled = true;
    quizNextBtn.className = 'font-display font-bold text-sm px-6 py-2.5 rounded-xl border-2 border-brand-ink bg-gray-200 text-gray-500 cursor-not-allowed transition-all shadow-brutal';
    quizNextBtn.textContent = index === 4 ? 'See Final Score & Explanations 🏆' : 'Next Question →';

    // Render options without revealing answer
    quizOptionsContainer.innerHTML = '';
    q.options.forEach((opt, optIndex) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn text-left p-3 min-[400px]:p-3.5 sm:p-4 rounded-xl border-2 border-brand-ink bg-brand-cream-light hover:bg-brand-yellow font-mono text-xs sm:text-sm font-semibold transition-all shadow-brutal flex items-center justify-between gap-2.5 group break-words cursor-pointer';
      btn.innerHTML = `
        <span class="break-words leading-snug">${opt.text}</span>
        <span class="w-5 h-5 rounded-full border-2 border-brand-ink flex items-center justify-center text-xs group-hover:bg-brand-ink group-hover:text-white flex-shrink-0">&bull;</span>
      `;

      btn.addEventListener('click', () => {
        // Deselect others
        document.querySelectorAll('.quiz-option-btn').forEach(b => {
          b.classList.remove('bg-brand-yellow', 'ring-2', 'ring-brand-ink');
          b.classList.add('bg-brand-cream-light');
        });

        // Select this option
        btn.classList.remove('bg-brand-cream-light');
        btn.classList.add('bg-brand-yellow', 'ring-2', 'ring-brand-ink');

        // Save user selection
        userSelectedOptions[index] = optIndex;

        // Enable Next button
        quizNextBtn.disabled = false;
        quizNextBtn.className = 'font-display font-bold text-sm px-6 py-2.5 rounded-xl border-2 border-brand-ink bg-brand-yellow hover:bg-brand-orange hover:text-white text-brand-ink cursor-pointer transition-all shadow-brutal';
      });

      quizOptionsContainer.appendChild(btn);
    });
  }

  function showQuizResults() {
    quizStage.classList.add('hidden');
    quizResultsStage.classList.remove('hidden');

    // Calculate score
    quizScore = 0;
    quizExplanationsList.innerHTML = '';

    quizQuestions.forEach((q, i) => {
      const selectedIndex = userSelectedOptions[i];
      const isUserCorrect = q.options[selectedIndex]?.isCorrect || false;
      if (isUserCorrect) quizScore++;

      // Build explanation card
      const itemDiv = document.createElement('div');
      itemDiv.className = `p-4 rounded-xl border-2 ${isUserCorrect ? 'border-green-500 bg-green-50/60' : 'border-red-400 bg-red-50/60'}`;
      itemDiv.innerHTML = `
        <div class="flex items-center justify-between mb-1.5">
          <span class="font-bold text-xs uppercase ${isUserCorrect ? 'text-green-700' : 'text-red-700'}">
            ${isUserCorrect ? '✓ You got it Right!' : '✗ You Fell in the Trap!'}
          </span>
          <span class="font-mono text-xs text-brand-ink-muted">Q${i + 1}</span>
        </div>
        <p class="font-bold text-brand-ink text-sm mb-1">${q.question}</p>
        <p class="text-xs text-brand-ink-muted mb-2">
          Your answer: <span class="font-bold text-brand-ink">${q.options[selectedIndex]?.text || 'Skipped'}</span>
        </p>
        <p class="text-xs ${isUserCorrect ? 'text-green-900' : 'text-brand-ink'} bg-white/80 p-2.5 rounded-lg border border-black/10">
          💡 <strong>Why:</strong> ${q.explanation}
        </p>
      `;
      quizExplanationsList.appendChild(itemDiv);
    });

    quizFinalScore.textContent = quizScore;

    // Personality rank
    let rank = '';
    if (quizScore === 5) {
      rank = '👑 "Archimedes Reborn! Flawless 5/5!"';
    } else if (quizScore >= 3) {
      rank = '🧠 "Sharp Mind! You dodged the biggest math traps!"';
    } else {
      rank = '⚡ "The Classic Math Victim! But you will never fall for these again!"';
    }
    quizPersonalityFeedback.textContent = rank;

    // WhatsApp Share link
    const shareMsg = encodeURIComponent(`I just took the Maths Tutorial 5-Question Brain Teaser and scored ${quizScore}/5! Can you beat my score? Check it out at Maths Tutorial (+91 89434 37235).`);
    quizShareWhatsAppBtn.href = `https://wa.me/?text=${shareMsg}`;
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', () => {
      if (currentQuizIndex < 4) {
        currentQuizIndex++;
        loadQuizQuestion(currentQuizIndex);
      } else {
        showQuizResults();
      }
    });
  }

  if (quizRestartBtn) {
    quizRestartBtn.addEventListener('click', () => {
      currentQuizIndex = 0;
      userSelectedOptions = [];
      quizScore = 0;
      quizResultsStage.classList.add('hidden');
      quizStage.classList.remove('hidden');
      loadQuizQuestion(0);
    });
  }

  // Initialize Quiz on first question
  loadQuizQuestion(0);

  // -----------------------------------------------------------------------
  // 8. FAQ ACCORDION INTERACTION
  // -----------------------------------------------------------------------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Close all other items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          const otherTrigger = otherItem.querySelector('.faq-trigger');
          const otherContent = otherItem.querySelector('.faq-content');
          const otherIcon = otherItem.querySelector('.faq-icon');
          otherTrigger.setAttribute('aria-expanded', 'false');
          otherContent.classList.add('hidden');
          otherIcon.textContent = '+';
          otherIcon.classList.remove('rotate-45', 'bg-brand-orange', 'text-white');
          otherIcon.classList.add('bg-brand-yellow', 'text-brand-ink');
        }
      });

      // Toggle current
      if (isExpanded) {
        trigger.setAttribute('aria-expanded', 'false');
        content.classList.add('hidden');
        icon.textContent = '+';
        icon.classList.remove('rotate-45', 'bg-brand-orange', 'text-white');
        icon.classList.add('bg-brand-yellow', 'text-brand-ink');
      } else {
        trigger.setAttribute('aria-expanded', 'true');
        content.classList.remove('hidden');
        icon.textContent = '✕';
        icon.classList.add('rotate-45', 'bg-brand-orange', 'text-white');
        icon.classList.remove('bg-brand-yellow', 'text-brand-ink');
      }
    });
  });

  // -----------------------------------------------------------------------
  // 9. WHATSAPP MESSAGE BUILDER (Clean Direct Inquiry)
  // -----------------------------------------------------------------------
  const waName = document.getElementById('waName');
  const waMessage = document.getElementById('waMessage') || document.getElementById('waCustomNote');
  const waPreviewText = document.getElementById('waPreviewText');
  const whatsappForm = document.getElementById('whatsappForm');

  function generateWhatsAppMessage() {
    const name = waName ? waName.value.trim() : '';
    const message = waMessage ? waMessage.value.trim() : '';

    let formattedMsg = '';
    if (name && message) {
      formattedMsg = `Hi Maths Tutorial! My name is ${name}.\n\n${message}\n\nPlease let me know your available slots for a free demo session!`;
    } else if (name) {
      formattedMsg = `Hi Maths Tutorial! My name is ${name}. I would like to inquire about 1-on-1 online maths classes and book a free demo session.`;
    } else if (message) {
      formattedMsg = `Hi Maths Tutorial!\n\n${message}\n\nPlease let me know your available slots for a free demo session!`;
    } else {
      formattedMsg = `Hi Maths Tutorial! I am interested in your online maths tuition. Please share curriculum details and available slots for a free demo session.`;
    }

    if (waPreviewText) {
      waPreviewText.textContent = `"${formattedMsg.replace(/\n+/g, ' ')}"`;
    }

    return formattedMsg;
  }

  [waName, waMessage].forEach(el => {
    if (el) {
      el.addEventListener('input', generateWhatsAppMessage);
      el.addEventListener('change', generateWhatsAppMessage);
    }
  });

  if (whatsappForm) {
    whatsappForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = generateWhatsAppMessage();
      const targetPhone = "918943437235";
      const encodedUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
      window.open(encodedUrl, '_blank');
    });
  }

  // -----------------------------------------------------------------------
  // 10. HERO CHALKBOARD (self-solving working + chalk-dust cursor trail)
  // -----------------------------------------------------------------------
  const heroBoard = document.getElementById('heroBoard');
  const heroWorking = document.getElementById('heroWorking');
  const heroProblemNo = document.getElementById('heroProblemNo');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroBoard && heroWorking) {
    const problems = [
      ['fear ÷ a good teacher', '= fear ÷ ∞', '= <span class="text-brand-yellow">0</span>'],
      ['confidence = ?', '= patience × practice', '= <span class="text-brand-yellow">unstoppable</span>'],
      ['"I\'m bad at maths"', '+ seeing <em>why</em> it works', '= <span class="text-brand-yellow">"oh, that\'s easy!"</span>'],
    ];
    const LINE_GAP = 1.15; // seconds between lines
    let current = 0;
    let timers = [];
    let boardVisible = true;

    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, sec) => timers.push(setTimeout(fn, sec * 1000));

    const writeProblem = () => {
      clearTimers();
      heroWorking.classList.remove('chalk-erase');
      heroWorking.innerHTML = '';
      if (heroProblemNo) heroProblemNo.textContent = `${current + 1} / ${problems.length}`;

      const lines = problems[current];
      lines.forEach((html, i) => {
        const line = document.createElement('div');
        line.className = 'chalk-write';
        line.innerHTML = html;
        line.style.animationDelay = `${i * LINE_GAP}s`;
        const chars = line.textContent.length;
        line.style.setProperty('--d', `${0.35 + chars * 0.032}s`);
        if (i === lines.length - 1) {
          const tick = document.createElement('span');
          tick.className = 'chalk-tick';
          tick.textContent = '✓';
          tick.style.animationDelay = `${i * LINE_GAP + 0.9}s`;
          line.appendChild(tick);
        }
        heroWorking.appendChild(line);
      });

      // hold, wipe, move on
      const hold = lines.length * LINE_GAP + 2.4;
      later(() => heroWorking.classList.add('chalk-erase'), hold);
      later(() => {
        current = (current + 1) % problems.length;
        if (boardVisible) writeProblem();
      }, hold + 0.7);
    };

    if (prefersReducedMotion) {
      heroWorking.innerHTML = problems[0].map(l => `<div>${l}</div>`).join('');
    } else {
      writeProblem();

      // Pause the loop while the hero is scrolled out of view
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          const wasVisible = boardVisible;
          boardVisible = entry.isIntersecting;
          if (boardVisible && !wasVisible) writeProblem();
          if (!boardVisible) clearTimers();
        }).observe(heroBoard);
      }

      // Chalk dust that trails the pointer (desktop pointers only)
      const canvas = document.getElementById('chalkDust');
      if (canvas && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let last = null;
        let running = false;

        const resize = () => {
          const r = heroBoard.getBoundingClientRect();
          const dpr = window.devicePixelRatio || 1;
          canvas.width = r.width * dpr;
          canvas.height = r.height * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);

        const tick = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          particles = particles.filter(p => p.a > 0.02);
          for (const p of particles) {
            p.a *= 0.975;
            p.y += p.vy;
            ctx.fillStyle = `rgba(234, 248, 237, ${p.a})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
          if (particles.length) requestAnimationFrame(tick);
          else running = false;
        };

        heroBoard.addEventListener('pointermove', (e) => {
          const r = heroBoard.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          if (last) {
            const dx = x - last.x, dy = y - last.y;
            const n = Math.min(12, Math.hypot(dx, dy) / 3);
            for (let i = 0; i < n; i++) {
              const t = i / n;
              particles.push({
                x: last.x + dx * t + (Math.random() - 0.5) * 6,
                y: last.y + dy * t + (Math.random() - 0.5) * 6,
                r: Math.random() * 1.7 + 0.4,
                a: 0.5,
                vy: Math.random() * 0.25 + 0.05,
              });
            }
            if (particles.length > 600) particles.splice(0, particles.length - 600);
          }
          last = { x, y };
          if (!running && particles.length) { running = true; requestAnimationFrame(tick); }
        });
        heroBoard.addEventListener('pointerleave', () => { last = null; });
      }
    }
  }

  // -----------------------------------------------------------------------
  // 11. ANIMATED FLOATING ACTION BUTTON (CONNECT US SPEED DIAL)
  // -----------------------------------------------------------------------
  const fabContainer = document.getElementById('fabContainer');
  const fabTrigger = document.getElementById('fabTrigger');
  const fabBackdrop = document.getElementById('fabBackdrop');
  const fabTeaser = document.getElementById('fabTeaser');
  const fabLinks = document.querySelectorAll('.fab-btn');

  if (fabContainer && fabTrigger) {
    const toggleFab = (forceState) => {
      const isOpen = typeof forceState === 'boolean' 
        ? forceState 
        : !fabContainer.classList.contains('is-open');

      if (isOpen) {
        fabContainer.classList.add('is-open');
        fabTrigger.setAttribute('aria-expanded', 'true');
        fabTrigger.setAttribute('aria-label', 'Close connect menu');
        if (fabBackdrop) fabBackdrop.classList.add('is-active');
        if (fabTeaser) fabTeaser.classList.remove('is-visible');
      } else {
        fabContainer.classList.remove('is-open');
        fabTrigger.setAttribute('aria-expanded', 'false');
        fabTrigger.setAttribute('aria-label', 'Connect with us');
        if (fabBackdrop) fabBackdrop.classList.remove('is-active');
      }
    };

    fabTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFab();
    });

    if (fabBackdrop) {
      fabBackdrop.addEventListener('click', () => {
        toggleFab(false);
      });
    }

    // Close when clicking anywhere outside
    document.addEventListener('click', (e) => {
      if (fabContainer.classList.contains('is-open') && !fabContainer.contains(e.target)) {
        toggleFab(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && fabContainer.classList.contains('is-open')) {
        toggleFab(false);
        fabTrigger.focus();
      }
    });

    // Close smoothly when an action option is clicked
    fabLinks.forEach(link => {
      link.addEventListener('click', () => {
        setTimeout(() => toggleFab(false), 220);
      });
    });

    // Gentle initial teaser prompt on page load
    if (fabTeaser) {
      setTimeout(() => {
        if (!fabContainer.classList.contains('is-open')) {
          fabTeaser.classList.add('is-visible');
          setTimeout(() => {
            fabTeaser.classList.remove('is-visible');
          }, 4500);
        }
      }, 1800);
    }
  }

});
