 const grid = document.getElementById('grid');
    const scoreEl = document.getElementById('score');
    let score = 0;
    let size = 2;

    function randomColor(base = 255) {
      return Math.floor(Math.random() * base);
    }

    function generateColorSet() {
      const r = randomColor();
      const g = randomColor();
      const b = randomColor();
      const diff = Math.max(10, 60 - score * 2); // smaller diff = harder
      return {
        base: `rgb(${r}, ${g}, ${b})`,
        odd: `rgb(${Math.min(r+diff,255)}, ${Math.min(g+diff,255)}, ${Math.min(b+diff,255)})`
      };
    }

    function generateGrid() {
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

      const total = size * size;
      const oddIndex = Math.floor(Math.random() * total);
      const colors = generateColorSet();

      for (let i = 0; i < total; i++) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.style.backgroundColor = (i === oddIndex) ? colors.odd : colors.base;
        tile.addEventListener('click', () => {
          if (i === oddIndex) {
            score++;
            if (score % 3 === 0) size++;
          } else {
            score = Math.max(0, score - 1);
            size = Math.max(2, size - 1);
          }
          scoreEl.textContent = `Score: ${score}`;
          generateGrid();
        });
        grid.appendChild(tile);
      }
    }

    generateGrid();