(function() {
    // ── YOUR IMAGES & SWEET TEXTS ──
    const planetsData = [
        {
            orbitRadius: 32,   // % of solar-system container
            speed: 20,         // seconds per orbit
            size: 80,          // px (bigger!)
            glow: '#ff8899',
            glowLight: '#ffaabb44',
            imgSrc: 'cute1.0.jpg',
            label: 'My Heart 💖',
            sweetText: 'Every beat of my heart whispers your name. You are the rhythm that keeps me alive.',
        },
        {
            orbitRadius: 52,
            speed: 28,
            size: 75,
            glow: '#ffaa66',
            glowLight: '#ffcc8844',
            imgSrc: 'cute2.0.jpg',
            label: 'Sweet Memory 🍯',
            sweetText: 'Our memories are like stars — countless, beautiful, and they light up my darkest nights.',
        },
        {
            orbitRadius: 72,
            speed: 40,
            size: 90,
            glow: '#88ccff',
            glowLight: '#aaddff44',
            imgSrc: 'cute3.0.jpg',
            label: 'Dreams 🌙',
            sweetText: 'You are the dream I never want to wake up from. My sweetest reality.',
        }
    ];

    // ── DOM ELEMENTS ──
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    const solarSystem = document.getElementById('solarSystem');
    const starsContainer = document.getElementById('starsContainer');
    const sweetPopup = document.getElementById('sweetPopup');
    const instruction = document.getElementById('instruction');
    const sunElement = document.getElementById('sunElement');

    // ── STATE ──
    let stage = 'idle';
    let particles = [];
    let animationId = null;
    let explosionStartTime = 0;
    const EXPLOSION_DURATION = 2800;
    const SOLAR_REVEAL_DELAY = 1800;
    let solarRevealed = false;

    // ── RESIZE ──
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // ── STARS ──
    function createStars() {
        starsContainer.innerHTML = '';
        const count = Math.floor((window.innerWidth * window.innerHeight) / 1800);
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.classList.add('star');
            const size = Math.random() * 2.5 + 0.8;
            star.style.width = size + 'px';
            star.style.height = size + 'px';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.setProperty('--twinkle-dur', (Math.random() * 3 + 2) + 's');
            star.style.setProperty('--twinkle-delay', (Math.random() * 5) + 's');
            star.style.opacity = Math.random() * 0.6 + 0.2;
            starsContainer.appendChild(star);
        }
    }
    createStars();
    window.addEventListener('resize', createStars);

    // ── BUILD PLANETS ──
    function buildSolarSystem() {
        const existingOrbits = solarSystem.querySelectorAll('.planet-orbit');
        existingOrbits.forEach(el => el.remove());

        planetsData.forEach((data, index) => {
            const orbitDiv = document.createElement('div');
            orbitDiv.classList.add('planet-orbit');
            orbitDiv.style.setProperty('--orbit-speed', data.speed + 's');
            orbitDiv.style.setProperty('--orbit-radius', data.orbitRadius + '%');
            orbitDiv.style.width = data.orbitRadius + '%';
            orbitDiv.style.height = data.orbitRadius + '%';
            orbitDiv.style.top = '50%';
            orbitDiv.style.left = '50%';
            orbitDiv.style.transform = 'translate(-50%, -50%)';
            orbitDiv.style.animationDelay = -(Math.random() * data.speed) + 's';

            // Planet node
            const planetNode = document.createElement('div');
            planetNode.classList.add('planet-node');
            planetNode.style.setProperty('--orbit-speed', data.speed + 's');
            planetNode.style.setProperty('--orbit-radius', data.orbitRadius + '%');
            planetNode.style.setProperty('--planet-size', data.size + 'px');
            planetNode.style.setProperty('--planet-glow', data.glow);
            planetNode.style.setProperty('--planet-glow-light', data.glowLight);
            planetNode.style.width = data.size + 'px';
            planetNode.style.height = data.size + 'px';
            // 🔧 FIXED ORBIT POSITION: place at top edge of the orbit circle
            planetNode.style.top = '0';
            planetNode.style.left = '50%';
            planetNode.style.transform = 'translate(-50%, -50%)';
            planetNode.style.animationDelay = orbitDiv.style.animationDelay;
            planetNode.dataset.index = index;
            planetNode.dataset.sweetText = data.sweetText;
            planetNode.title = data.label;

            // Image
            const img = document.createElement('img');
            img.classList.add('planet-image');
            img.src = data.imgSrc;
            img.alt = data.label;
            img.loading = 'lazy';
            img.draggable = false;
            img.onerror = function() {
                this.style.display = 'none';
                planetNode.style.background = 'linear-gradient(135deg, ' + data.glow + ', ' + data.glowLight.replace('44', 'aa') + ')';
                const fallbackText = document.createElement('span');
                fallbackText.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 0.6rem; color: white; text-align: center; pointer-events: none; font-weight: bold; text-shadow: 0 0 4px black;';
                fallbackText.textContent = data.label;
                planetNode.appendChild(fallbackText);
            };
            planetNode.appendChild(img);

            // Label
            const label = document.createElement('span');
            label.classList.add('planet-label');
            label.style.setProperty('--orbit-speed', data.speed + 's');
            label.style.setProperty('--planet-size', data.size + 'px');
            label.style.animationDelay = orbitDiv.style.animationDelay;
            label.textContent = data.label;

            planetNode.addEventListener('click', (e) => {
                e.stopPropagation();
                showSweetPopup(e, data.sweetText);
            });
            planetNode.addEventListener('touchend', (e) => {
                e.stopPropagation();
                e.preventDefault();
                showSweetPopup(e.changedTouches[0] || e, data.sweetText);
            });

            orbitDiv.appendChild(planetNode);
            orbitDiv.appendChild(label);
            solarSystem.appendChild(orbitDiv);
        });
    }
    buildSolarSystem();

    // ── SWEET POPUP ──
    let popupTimeout = null;
    function showSweetPopup(e, text) {
        if (popupTimeout) clearTimeout(popupTimeout);
        const x = e.clientX || e.pageX;
        const y = e.clientY || e.pageY;
        sweetPopup.textContent = text;
        sweetPopup.style.left = x + 'px';
        sweetPopup.style.top = Math.max(y - 60, 20) + 'px';
        sweetPopup.classList.add('show');
        popupTimeout = setTimeout(() => {
            sweetPopup.classList.remove('show');
        }, 3000);
    }

    sunElement.addEventListener('click', (e) => {
        e.stopPropagation();
        showSweetPopup(e, 'You are the center of my universe. Everything revolves around you, my sunshine. ☀️');
    });
    sunElement.addEventListener('touchend', (e) => {
        e.stopPropagation();
        e.preventDefault();
        showSweetPopup(e.changedTouches[0] || e, 'You are the center of my universe. Everything revolves around you, my sunshine. ☀️');
    });

    // ── EXPLOSION PARTICLES ──
    function createExplosionParticles(centerX, centerY) {
        const count = 500;
        particles = [];
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 2;
            const life = Math.random() * 1.5 + 0.8;
            const hue = Math.random() < 0.3 ? (Math.random() * 30 + 10) :
                        (Math.random() < 0.5 ? (Math.random() * 40 + 340) : (Math.random() * 60 + 250));
            particles.push({
                x: centerX, y: centerY,
                vx: Math.cos(angle) * speed * (0.4 + Math.random() * 1.6),
                vy: Math.sin(angle) * speed * (0.4 + Math.random() * 1.6),
                life: life, maxLife: life,
                size: Math.random() * 4 + 1.5,
                hue, saturation: 80 + Math.random() * 20,
                lightness: 50 + Math.random() * 35,
                trail: [],
            });
        }
        for (let i = 0; i < 120; i++) {
            const angle = (Math.PI * 2 / 120) * i;
            const speed = 7 + Math.random() * 3;
            particles.push({
                x: centerX, y: centerY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.6 + Math.random() * 0.6,
                maxLife: 0.6 + Math.random() * 0.6,
                size: 1.5 + Math.random() * 2.5,
                hue: 35 + Math.random() * 25,
                saturation: 90,
                lightness: 55 + Math.random() * 30,
                trail: [],
            });
        }
    }

    function updateParticles(dt) {
        const friction = 0.97;
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= dt;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            p.vx *= friction;
            p.vy *= friction;
            p.x += p.vx * dt * 60;
            p.y += p.vy * dt * 60;
            const cx = canvas.width / 2, cy = canvas.height / 2;
            const dx = cx - p.x, dy = cy - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy) + 0.01;
            p.vx += (dx / dist) * 0.0003 * dt * 60;
            p.vy += (dy / dist) * 0.0003 * dt * 60;
            p.trail.push({ x: p.x, y: p.y, life: p.life / p.maxLife });
            if (p.trail.length > 8) p.trail.shift();
        }
    }

    function drawParticles(ctx) {
        for (const p of particles) {
            const alpha = Math.max(0, p.life / p.maxLife);
            if (p.trail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(p.trail[0].x, p.trail[0].y);
                for (let i = 1; i < p.trail.length; i++) ctx.lineTo(p.trail[i].x, p.trail[i].y);
                ctx.strokeStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${alpha * 0.4})`;
                ctx.lineWidth = p.size * 0.5;
                ctx.lineCap = 'round';
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * alpha);
            gradient.addColorStop(0, `hsla(${p.hue}, ${p.saturation}%, ${p.lightness + 20}%, ${alpha})`);
            gradient.addColorStop(0.5, `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${alpha * 0.8})`);
            gradient.addColorStop(1, `hsla(${p.hue}, ${p.saturation}%, ${p.lightness - 10}%, 0)`);
            ctx.fillStyle = gradient;
            ctx.fill();
        }
    }

    function drawIdleGlow(timestamp) {
        const cx = canvas.width / 2, cy = canvas.height / 2;
        const t = timestamp / 1000;
        const pulse = 0.3 + Math.sin(t * 2) * 0.15;
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 180);
        gradient.addColorStop(0, `rgba(255, 180, 100, ${pulse})`);
        gradient.addColorStop(0.4, `rgba(255, 120, 60, ${pulse * 0.5})`);
        gradient.addColorStop(1, 'rgba(255, 60, 20, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cx, cy, 180, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 5; i++) {
            const orbitR = 60 + i * 50;
            const speed = 1.5 - i * 0.2;
            const angle = t * speed + i * 1.2;
            const px = cx + Math.cos(angle) * orbitR;
            const py = cy + Math.sin(angle) * orbitR;
            ctx.beginPath();
            ctx.arc(px, py, 3 + i * 1.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, ${180 - i*20}, ${150 - i*25}, 0.7)`;
            ctx.fill();
            const g = ctx.createRadialGradient(px, py, 0, px, py, 8 + i*2);
            g.addColorStop(0, 'rgba(255, 200, 180, 0.5)');
            g.addColorStop(1, 'rgba(255, 100, 80, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, 8 + i*2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    let lastTime = 0;
    function animate(timestamp) {
        const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
        lastTime = timestamp;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (stage === 'idle') {
            drawIdleGlow(timestamp);
        } else if (stage === 'exploding') {
            updateParticles(dt);
            drawParticles(ctx);
            const elapsed = timestamp - explosionStartTime;
            if (elapsed > SOLAR_REVEAL_DELAY && !solarRevealed) {
                solarRevealed = true;
                solarSystem.classList.add('revealed');
                instruction.textContent = '💫 Click the planets & sun for sweet messages 💫';
                instruction.style.opacity = '1';
            }
            if (elapsed > EXPLOSION_DURATION && particles.length < 5) {
                stage = 'solarSystem';
                particles = [];
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                instruction.textContent = '💫 Click the planets & sun for sweet messages 💫';
                instruction.style.opacity = '1';
            }
            if (elapsed < SOLAR_REVEAL_DELAY) {
                instruction.style.opacity = Math.max(0, 1 - elapsed / 1000);
            }
        } else if (stage === 'solarSystem') {
            if (particles.length > 0) {
                updateParticles(dt);
                drawParticles(ctx);
            }
        }

        animationId = requestAnimationFrame(animate);
    }

    function triggerExplosion(clickX, clickY) {
        if (stage === 'exploding') return;
        stage = 'exploding';
        solarRevealed = false;
        solarSystem.classList.remove('revealed');
        particles = [];
        createExplosionParticles(clickX, clickY);
        explosionStartTime = performance.now();
        instruction.textContent = '💥';
        instruction.style.opacity = '1';
    }

    document.addEventListener('click', (e) => {
        if (stage === 'idle') triggerExplosion(e.clientX, e.clientY);
    });
    document.addEventListener('touchend', (e) => {
        if (stage === 'idle' && e.changedTouches.length > 0) {
            triggerExplosion(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
    });
    document.addEventListener('keydown', (e) => {
        if ((e.code === 'Space' || e.code === 'KeyE') && stage === 'idle') {
            e.preventDefault();
            triggerExplosion(canvas.width / 2, canvas.height / 2);
        }
    });

    lastTime = performance.now();
    animationId = requestAnimationFrame(animate);
    instruction.textContent = '✨ Click anywhere to begin... ✨';
})();