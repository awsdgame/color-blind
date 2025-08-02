 // DOM Elements
    const grid = document.getElementById('grid');
    const scoreEl = document.getElementById('score');
    const levelEl = document.getElementById('level');
    const streakEl = document.getElementById('streak');
    const feedbackEl = document.getElementById('feedback');
    const newGameBtn = document.getElementById('new-game');
    const hintBtn = document.getElementById('hint');
    const colorBlindSelector = document.getElementById('color-blind-selector');
    const difficultySlider = document.getElementById('difficulty');
    const difficultyValue = document.getElementById('difficulty-value');
    
    // Game State
    let score = 0;
    let streak = 0;
    let level = 1;
    let size = 3;
    let oddIndex = 0;
    let colors = {};
    let hintsLeft = 3;
    let difficulty = 2;
    let colorBlindMode = 'none';
    
    // Initialize
    setupEventListeners();
    startGame();
    
    function setupEventListeners() {
      newGameBtn.addEventListener('click', startGame);
      hintBtn.addEventListener('click', giveHint);
      colorBlindSelector.addEventListener('change', (e) => {
        colorBlindMode = e.target.value;
        updateGridColors();
      });
      difficultySlider.addEventListener('input', (e) => {
        difficulty = parseInt(e.target.value);
        difficultyValue.textContent = 
          difficulty === 1 ? 'Easy' : 
          difficulty === 2 ? 'Medium' : 'Hard';
      });
    }
    
    function startGame() {
      score = 0;
      streak = 0;
      level = 1;
      size = 3;
      hintsLeft = 3;
      updateStats();
      generateGrid();
      feedbackEl.textContent = 'Find the different colored tile!';
      feedbackEl.className = '';
      hintBtn.textContent = `Hint (${hintsLeft} left)`;
    }
    
    function generateGrid() {
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      
      const total = size * size;
      oddIndex = Math.floor(Math.random() * total);
      colors = generateColorSet();
      
      for (let i = 0; i < total; i++) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        
        // Store original color in dataset
        tile.dataset.originalColor = (i === oddIndex) ? colors.odd : colors.base;
        tile.style.backgroundColor = applyColorBlindFilter(tile.dataset.originalColor);
        
        tile.addEventListener('click', () => handleTileClick(i, tile));
        grid.appendChild(tile);
      }
    }
    
    function updateGridColors() {
      const tiles = document.querySelectorAll('.tile');
      tiles.forEach(tile => {
        tile.style.backgroundColor = applyColorBlindFilter(tile.dataset.originalColor);
      });
    }
    
    function applyColorBlindFilter(color) {
      if (colorBlindMode === 'none') return color;
      
      // Convert RGB to hex for easier manipulation
      const rgb = color.match(/\d+/g);
      let r = parseInt(rgb[0]);
      let g = parseInt(rgb[1]);
      let b = parseInt(rgb[2]);
      
      // Simple color blindness simulation (not medically accurate but good for game purposes)
      switch(colorBlindMode) {
        case 'protanopia': // Red-blind
          // Reduce red sensitivity
          r = Math.floor(r * 0.5 + g * 0.5);
          break;
        case 'deuteranopia': // Green-blind
          // Reduce green sensitivity
          g = Math.floor(g * 0.5 + r * 0.5);
          break;
        case 'tritanopia': // Blue-blind
          // Reduce blue sensitivity
          b = Math.floor(b * 0.3 + g * 0.7);
          break;
      }
      
      return `rgb(${r}, ${g}, ${b})`;
    }
    
    function generateColorSet() {
      const baseR = randomColor();
      const baseG = randomColor();
      const baseB = randomColor();
      
      // Difficulty affects color difference
      let diff = 0;
      switch(difficulty) {
        case 1: diff = 80 - level * 3; break; // Easy
        case 2: diff = 60 - level * 4; break; // Medium
        case 3: diff = 40 - level * 5; break; // Hard
      }
      
      diff = Math.max(5, diff); // Minimum difference
      
      // Randomly modify one channel more than others
      const channel = Math.floor(Math.random() * 3);
      let oddR = baseR, oddG = baseG, oddB = baseB;
      
      switch(channel) {
        case 0: oddR = Math.min(baseR + diff, 255); break;
        case 1: oddG = Math.min(baseG + diff, 255); break;
        case 2: oddB = Math.min(baseB + diff, 255); break;
      }
      
      return {
        base: `rgb(${baseR}, ${baseG}, ${baseB})`,
        odd: `rgb(${oddR}, ${oddG}, ${oddB})`
      };
    }
    
    function randomColor(max = 255) {
      return Math.floor(Math.random() * max);
    }
    
    function handleTileClick(i, tile) {
      if (i === oddIndex) {
        // Correct answer
        score += level * 10;
        streak++;
        if (streak % 3 === 0) level++;
        if (streak % 5 === 0 && size < 8) size++;
        
        feedbackEl.textContent = 'Correct! Well done!';
        feedbackEl.className = 'correct';
        tile.style.transform = 'scale(1.2)';
        tile.style.boxShadow = `0 0 20px ${colors.odd}`;
        
        setTimeout(() => {
          generateGrid();
        }, 800);
      } else {
        // Wrong answer
        streak = 0;
        score = Math.max(0, score - 5);
        level = Math.max(1, level - 1);
        size = Math.max(2, size - 1);
        
        feedbackEl.textContent = 'Wrong! Try again.';
        feedbackEl.className = 'wrong';
        tile.style.transform = 'scale(0.9)';
        tile.style.backgroundColor = applyColorBlindFilter('#ff0000');
        
        setTimeout(() => {
          tile.style.transform = '';
          tile.style.backgroundColor = applyColorBlindFilter(tile.dataset.originalColor);
        }, 500);
      }
      
      updateStats();
    }
    
    function giveHint() {
      if (hintsLeft <= 0) return;
      
      hintsLeft--;
      hintBtn.textContent = `Hint (${hintsLeft} left)`;
      
      const oddTile = document.querySelectorAll('.tile')[oddIndex];
      oddTile.style.animation = 'pulse 1s infinite';
      
      setTimeout(() => {
        oddTile.style.animation = '';
      }, 2000);
    }
    
    function updateStats() {
      scoreEl.textContent = score;
      levelEl.textContent = level;
      streakEl.textContent = streak;
    }