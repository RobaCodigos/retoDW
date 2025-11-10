(function () {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: true });

    // Estilos del canvas para que quede de fondo y no interfiera con interacciones
    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        zIndex: '-1',
        pointerEvents: 'none',
        display: 'block'
    });
    document.body.appendChild(canvas);

    let DPR = Math.max(window.devicePixelRatio || 1, 1);
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let visible = true;

    const CONFIG = {
        density: 0.0009, // partículas por píxel (ajusta cuántas caen)
        size: { min: 6, max: 28 },
        speedY: { min: 20, max: 120 }, // px por segundo
        speedX: { min: -30, max: 30 }, // deriva horizontal en px por segundo
        rotationSpeed: { min: -2, max: 2 }, // rad/s
        colors: ['rgba(255,255,255,0.9)', 'rgba(255,240,240,0.95)', 'rgba(230,245,255,0.9)'], // paleta ejemplo (puedes cambiar)
        shapes: ['circle', 'square', 'triangle'] // tipos de forma
    };

    class Particle {
        constructor() {
            this.reset(true);
        }

        reset(fromTop = false) {
            this.r = rand(CONFIG.size.min, CONFIG.size.max);
            this.x = rand(0, width);
            this.y = fromTop ? rand(-height * 0.2, -this.r) : rand(-height, height);
            this.vy = rand(CONFIG.speedY.min, CONFIG.speedY.max) / 1000;
            this.vx = rand(CONFIG.speedX.min, CONFIG.speedX.max) / 1000;
            this.rot = rand(0, Math.PI * 2);
            this.vrot = rand(CONFIG.rotationSpeed.min, CONFIG.rotationSpeed.max) / 1000;
            this.color = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
            this.shape = CONFIG.shapes[Math.floor(Math.random() * CONFIG.shapes.length)];
            this.opacity = rand(0.6, 1);
            this.drawR = Math.max(1, this.r * DPR);
        }

        update(dt) {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
            this.rot += this.vrot * dt;

            // Reaparecer al caer fuera del fondo
            if (this.y - this.r > height + 50 || this.x < -100 || this.x > width + 100) {
                this.reset(true);
                // posicion horizontal aleatoria al volver
                this.x = rand(0, width);
                this.y = -this.r - rand(0, 100);
            }
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x * DPR, this.y * DPR);
            ctx.rotate(this.rot);
            ctx.globalAlpha = this.opacity;

            ctx.fillStyle = this.color;

            switch (this.shape) {
                case 'circle':
                    ctx.beginPath();
                    ctx.arc(0, 0, this.drawR / 2, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'square':
                    ctx.fillRect(-this.drawR / 2, -this.drawR / 2, this.drawR, this.drawR);
                    break;
                case 'triangle':
                    ctx.beginPath();
                    const h = this.drawR * 0.866; // altura triángulo equilátero
                    ctx.moveTo(0, -h / 2);
                    ctx.lineTo(-this.drawR / 2, h / 2);
                    ctx.lineTo(this.drawR / 2, h / 2);
                    ctx.closePath();
                    ctx.fill();
                    break;
                default:
                    ctx.beginPath();
                    ctx.arc(0, 0, this.drawR / 2, 0, Math.PI * 2);
                    ctx.fill();
            }

            ctx.restore();
        }
    }

    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    function resize() {
        DPR = Math.max(window.devicePixelRatio || 1, 1);
        width = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
        height = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
        canvas.width = Math.round(width * DPR);
        canvas.height = Math.round(height * DPR);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        // recalcula cantidad de partículas según densidad
        const targetCount = Math.max(6, Math.round(width * height * CONFIG.density));
        if (particles.length < targetCount) {
            const toAdd = targetCount - particles.length;
            for (let i = 0; i < toAdd; i++) particles.push(new Particle());
        } else if (particles.length > targetCount) {
            particles.length = targetCount;
        }

        // ajusta drawR para cada partícula
        for (let p of particles) {
            p.drawR = Math.max(1, p.r * DPR);
        }
    }

    let last = performance.now();
    function loop(now) {
        rafId = requestAnimationFrame(loop);
        const dt = now - last; // ms
        last = now;
        if (!visible) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let p of particles) {
            p.update(dt);
            p.draw(ctx);
        }
    }

    // Pausar cuando pestaña no visible para ahorrar CPU
    document.addEventListener('visibilitychange', () => {
        visible = !document.hidden;
        if (visible) {
            last = performance.now();
        }
    });

    window.addEventListener('resize', resize);
    // inicialización
    resize();
    // poblar inicialmente con algunas partículas
    if (particles.length === 0) {
        const initCount = Math.max(6, Math.round(width * height * CONFIG.density));
        for (let i = 0; i < initCount; i++) particles.push(new Particle());
    }
    // start
    last = performance.now();
    rafId = requestAnimationFrame(loop);

    // Export pequeño API para controlar la animación desde consola si se desea
    window.__fondoCayendo = {
        stop: () => { if (rafId) cancelAnimationFrame(rafId); rafId = null; },
        start: () => { if (!rafId) { last = performance.now(); rafId = requestAnimationFrame(loop); } },
        setDensity: (d) => { CONFIG.density = d; resize(); },
        setPalette: (arr) => { if (Array.isArray(arr) && arr.length) CONFIG.colors = arr; }
    };
})();