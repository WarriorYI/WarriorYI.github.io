// ==============================
// Custom enhancements for Chic theme
// ==============================
(function () {
    'use strict';

    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function isDark() {
        return document.body.classList.contains('dark-theme');
    }

    /* ---------- 1. 背景粒子星座 ---------- */
    function initCanvas() {
        var canvas = document.getElementById('bg-canvas');
        if (!canvas || reduceMotion) return;
        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var W = 0, H = 0, particles = [];
        var mouse = { x: -9999, y: -9999 };

        function resize() {
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            canvas.style.width = W + 'px';
            canvas.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = Math.min(90, Math.max(28, Math.floor(W * H / 22000)));
            particles = [];
            for (var i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * W,
                    y: Math.random() * H,
                    vx: (Math.random() - 0.5) * 0.45,
                    vy: (Math.random() - 0.5) * 0.45,
                    r: Math.random() * 1.6 + 0.8
                });
            }
        }

        var linkDist = 130;
        var mouseDist = 170;

        function tick() {
            ctx.clearRect(0, 0, W, H);
            var dark = isDark();
            var dotColor = dark ? 'rgba(157, 134, 255, 0.75)' : 'rgba(45, 150, 189, 0.65)';
            var lineRGB = dark ? '157, 134, 255' : '45, 150, 189';

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > W) p.vx *= -1;
                if (p.y < 0 || p.y > H) p.vy *= -1;

                // 鼠标轻微吸引
                var mdx = mouse.x - p.x;
                var mdy = mouse.y - p.y;
                var md = Math.sqrt(mdx * mdx + mdy * mdy);
                if (md < mouseDist && md > 0.1) {
                    p.x += (mdx / md) * 0.35;
                    p.y += (mdy / md) * 0.35;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = dotColor;
                ctx.fill();

                for (var j = i + 1; j < particles.length; j++) {
                    var q = particles[j];
                    var dx = p.x - q.x;
                    var dy = p.y - q.y;
                    var d = Math.sqrt(dx * dx + dy * dy);
                    if (d < linkDist) {
                        var alpha = (1 - d / linkDist) * (dark ? 0.28 : 0.2);
                        ctx.strokeStyle = 'rgba(' + lineRGB + ',' + alpha.toFixed(3) + ')';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(tick);
        }

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', function (e) {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        window.addEventListener('mouseout', function () {
            mouse.x = -9999;
            mouse.y = -9999;
        });

        resize();
        tick();
    }

    /* ---------- 2. 阅读进度条 ---------- */
    function initProgress() {
        var bar = document.getElementById('scroll-progress');
        if (!bar) return;
        function update() {
            var doc = document.documentElement;
            var max = doc.scrollHeight - doc.clientHeight;
            var pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
            bar.style.width = pct + '%';
        }
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    /* ---------- 3. 回到顶部 ---------- */
    function initBackToTop() {
        var btn = document.getElementById('back-to-top');
        if (!btn) return;
        function toggle() {
            if (window.scrollY > 380) btn.classList.add('show');
            else btn.classList.remove('show');
        }
        window.addEventListener('scroll', toggle, { passive: true });
        toggle();
        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- 4. 代码块复制按钮 ---------- */
    function initCopyButtons() {
        function addBtn(container, getText) {
            if (container.querySelector('.code-copy-btn')) return;
            if (getComputedStyle(container).position === 'static') {
                container.style.position = 'relative';
            }
            var btn = document.createElement('button');
            btn.className = 'code-copy-btn';
            btn.type = 'button';
            btn.textContent = '复制';
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                var text = getText();
                function done() {
                    btn.textContent = '已复制 ✓';
                    btn.classList.add('copied');
                    setTimeout(function () {
                        btn.textContent = '复制';
                        btn.classList.remove('copied');
                    }, 1600);
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
                } else {
                    fallback(text, done);
                }
            });
            container.appendChild(btn);
        }

        function fallback(text, done) {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (err) {}
            document.body.removeChild(ta);
            done();
        }

        // Hexo highlight.js 输出: figure.highlight > table > .code > pre
        document.querySelectorAll('.post-content figure.highlight').forEach(function (fig) {
            addBtn(fig, function () {
                var code = fig.querySelector('.code pre') || fig.querySelector('pre');
                return code ? code.innerText : fig.innerText;
            });
        });

        // 普通 pre > code
        document.querySelectorAll('.post-content > pre').forEach(function (pre) {
            addBtn(pre, function () {
                var code = pre.querySelector('code');
                return code ? code.innerText : pre.innerText;
            });
        });
    }

    /* ---------- 5. 首页描述打字机 ---------- */
    function initTyping() {
        var desc = document.querySelector('.intro .description p');
        if (!desc || reduceMotion) return;
        var full = desc.textContent || '';
        if (!full.trim()) return;
        desc.textContent = '';
        var cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        desc.appendChild(cursor);
        var i = 0;
        var timer = setInterval(function () {
            if (i >= full.length) {
                clearInterval(timer);
                setTimeout(function () { cursor.remove(); }, 1200);
                return;
            }
            desc.insertBefore(document.createTextNode(full.charAt(i)), cursor);
            i++;
        }, 38);
    }

    /* ---------- 6. 文章阅读时长 ---------- */
    function initReadingTime() {
        var content = document.querySelector('.post-content');
        var meta = document.querySelector('.post-meta');
        if (!content || !meta) return;
        var text = content.innerText || '';
        var cn = (text.match(/[一-龥]/g) || []).length;
        var en = (text.replace(/[一-龥]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
        var minutes = Math.max(1, Math.round(cn / 300 + en / 200));
        var span = document.createElement('span');
        span.className = 'post-reading-time';
        span.style.marginLeft = '1em';
        span.textContent = 'Reading: ' + minutes + ' min';
        meta.appendChild(span);
    }

    /* ---------- 7. 滚动显现 ---------- */
    function initReveal() {
        if (!('IntersectionObserver' in window) || reduceMotion) return;
        var targets = document.querySelectorAll('.archive-item, .categories-card .card-item');
        if (!targets.length) return;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        targets.forEach(function (el, idx) {
            el.classList.add('reveal');
            el.style.transitionDelay = Math.min(idx * 40, 320) + 'ms';
            io.observe(el);
        });
    }

    /* ---------- 8. 导航当前项高亮 ---------- */
    function initNavActive() {
        var path = location.pathname.replace(/\/+$/, '') || '/';
        document.querySelectorAll('.navbar .menu a.menu-item').forEach(function (a) {
            var href = (a.getAttribute('href') || '').replace(/\/+$/, '');
            if (!href) return;
            if (path === href || path.indexOf(href + '/') === 0) {
                a.style.background = 'linear-gradient(90deg, #2d96bd, #7c5cff)';
                a.style.webkitBackgroundClip = 'text';
                a.style.backgroundClip = 'text';
                a.style.webkitTextFillColor = 'transparent';
                a.style.fontWeight = '700';
            }
        });
    }

    function init() {
        initCanvas();
        initProgress();
        initBackToTop();
        initCopyButtons();
        initTyping();
        initReadingTime();
        initReveal();
        initNavActive();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
