(() => {
  'use strict';

  const CATEGORY_PRESETS = [
    {
      name: '浏览器缓存',
      description: '浏览网页时积累的缓存图像、脚本临时文件与离线数据。',
      unit: '高频增长',
      minSizeMB: 380,
      maxSizeMB: 1850,
      minCount: 1200,
      maxCount: 9600,
      safeAction: '进入浏览器设置，清除“缓存图像和文件”',
      manualSteps: 'Chrome / Edge：设置 → 隐私、搜索和服务 → 清除浏览数据 → 勾选“缓存的图片和文件”。',
      startupHint: '减少浏览器扩展常驻数量，可间接降低缓存与后台占用。'
    },
    {
      name: '系统临时文件',
      description: '系统运行或安装过程中产生的临时中间文件。',
      unit: '系统常见',
      minSizeMB: 620,
      maxSizeMB: 2480,
      minCount: 800,
      maxCount: 6800,
      safeAction: 'Windows 设置 → 系统 → 存储 → 临时文件',
      manualSteps: '打开“设置 → 系统 → 存储”，选择“临时文件”，逐项确认后清理。',
      startupHint: '定期重启与系统更新后清理，可减少临时文件堆积。'
    },
    {
      name: '软件缓存',
      description: '聊天工具、播放器、设计工具等软件产生的缓存内容。',
      unit: '软件相关',
      minSizeMB: 540,
      maxSizeMB: 3620,
      minCount: 400,
      maxCount: 4800,
      safeAction: '优先在对应软件“设置 / 缓存管理”中清理',
      manualSteps: '在常用软件设置中查找“缓存”“下载管理”“磁盘占用”入口，优先使用软件内置清理功能。',
      startupHint: '关闭不必要的聊天工具、剪贴板助手、播放器自启动。'
    },
    {
      name: '日志文件',
      description: '系统、安装器、升级器、应用运行产生的日志文本。',
      unit: '低风险',
      minSizeMB: 120,
      maxSizeMB: 780,
      minCount: 60,
      maxCount: 860,
      safeAction: '仅清理无用日志，保留近期故障排查日志',
      manualSteps: '如电脑运行稳定，可通过系统清理工具删除旧日志；如近期有故障排查需求，请先保留。',
      startupHint: '减少频繁报错或重复安装失败的软件，可降低日志膨胀。'
    },
    {
      name: '更新残留',
      description: '系统和应用更新后遗留的安装包、旧版本碎片。',
      unit: '可观释放',
      minSizeMB: 450,
      maxSizeMB: 4980,
      minCount: 16,
      maxCount: 240,
      safeAction: '优先使用系统磁盘清理或存储感知功能',
      manualSteps: '打开“磁盘清理”或“存储感知”，重点检查“Windows 更新清理”等项目。',
      startupHint: '保持系统更新一次性完成，避免长期残留旧补丁包。'
    },
    {
      name: '缩略图 / 预览缓存',
      description: '图片、视频、文档预览产生的缩略图数据库与缓存。',
      unit: '中低体量',
      minSizeMB: 80,
      maxSizeMB: 580,
      minCount: 180,
      maxCount: 3600,
      safeAction: '可通过系统缓存清理方式处理',
      manualSteps: '使用系统自带清理工具清理缩略图缓存，避免直接操作未知缓存目录。',
      startupHint: '图片资料较多时，可减少不必要的预览常驻程序。'
    },
    {
      name: '空文件夹 / 失效快捷方式',
      description: '卸载软件后遗留的空目录和失效入口。',
      unit: '整理型',
      minSizeMB: 1,
      maxSizeMB: 12,
      minCount: 12,
      maxCount: 180,
      safeAction: '人工核对后再删除，避免误删工作目录',
      manualSteps: '建议先在资源管理器中人工复核后再删除，特别是工作项目目录不要误删。',
      startupHint: '定期整理桌面和下载目录，减少失效快捷方式堆积。'
    },
    {
      name: '下载残留 / 安装包副本',
      description: '历史下载的安装包、重复压缩包、升级副本。',
      unit: '人工复核',
      minSizeMB: 260,
      maxSizeMB: 4180,
      minCount: 10,
      maxCount: 160,
      safeAction: '仅删除明确无用的安装包或重复下载文件',
      manualSteps: '重点检查“下载”文件夹，保留近期正在使用的安装包，删除已安装且可重新获取的副本。',
      startupHint: '下载完成后及时归档，避免长期堆积占用系统盘。'
    }
  ];

  const el = {
    scanBtn: document.getElementById('scanBtn'),
    securityBtn: document.getElementById('securityBtn'),
    progressPercent: document.getElementById('progressPercent'),
    linearBar: document.getElementById('linearBar'),
    currentStage: document.getElementById('currentStage'),
    currentStageDetail: document.getElementById('currentStageDetail'),
    scanStatus: document.getElementById('scanStatus'),
    junkCount: document.getElementById('junkCount'),
    reclaimSize: document.getElementById('reclaimSize'),
    categoryCount: document.getElementById('categoryCount'),
    boostEstimate: document.getElementById('boostEstimate'),
    deviceScore: document.getElementById('deviceScore'),
    scoreLabel: document.getElementById('scoreLabel'),
    scoreNotes: document.getElementById('scoreNotes'),
    scoreCircle: document.getElementById('scoreCircle'),
    categoryList: document.getElementById('categoryList'),
    detailTableBody: document.getElementById('detailTableBody'),
    guideList: document.getElementById('guideList'),
    startupList: document.getElementById('startupList'),
    securityDialog: document.getElementById('securityDialog'),
    closeDialogBtn: document.getElementById('closeDialogBtn'),
    closeDialogActionBtn: document.getElementById('closeDialogActionBtn'),
    spaceFallback: document.getElementById('spaceFallback'),
    countFallback: document.getElementById('countFallback')
  };

  let scanTimer = null;
  let spaceChart = null;
  let countChart = null;
  let isScanning = false;

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatSizeFromMB(sizeMB) {
    if (sizeMB >= 1024) {
      return `${(sizeMB / 1024).toFixed(2)} GB`;
    }
    return `${Math.round(sizeMB)} MB`;
  }

  function getScoreMeta(score) {
    if (score >= 90) {
      return {
        label: '状态优秀，系统负担较轻',
        notes: ['模拟结果显示冗余体量较低。', '建议保持月度检查与浏览器缓存清理。']
      };
    }
    if (score >= 80) {
      return {
        label: '状态良好，存在少量可优化空间',
        notes: ['建议优先处理缓存和临时文件。', '适度精简启动项可进一步改善开机体验。']
      };
    }
    if (score >= 70) {
      return {
        label: '状态一般，建议尽快进行人工清理',
        notes: ['系统盘冗余开始影响响应效率。', '先清理更新残留与下载副本，再梳理软件缓存。']
      };
    }
    return {
      label: '状态偏重，建议分批执行手动清理',
      notes: ['请优先使用系统内置工具，避免直接删除未知目录。', '先做缓存清理，再清理安装包副本与失效残留。']
    };
  }

  function animateValue(targetEl, start, end, formatter, duration = 900) {
    const startTime = performance.now();
    const diff = end - start;

    function frame(now) {
      const ratio = clamp((now - startTime) / duration, 0, 1);
      const current = start + diff * (1 - Math.pow(1 - ratio, 3));
      targetEl.textContent = formatter(current);
      if (ratio < 1) {
        requestAnimationFrame(frame);
      } else {
        targetEl.textContent = formatter(end);
      }
    }

    requestAnimationFrame(frame);
  }

  function computeScore(totalMB, startupCount) {
    const reclaimGB = totalMB / 1024;
    const penalty = reclaimGB * 6.3 + startupCount * 1.8;
    return Math.round(clamp(97 - penalty, 58, 98));
  }

  function computeBoost(totalMB, startupCount) {
    const reclaimGB = totalMB / 1024;
    const estimate = reclaimGB * 2.6 + startupCount * 1.3;
    return Math.round(clamp(estimate, 6, 34));
  }

  function buildSimulatedScanData() {
    return CATEGORY_PRESETS.map((preset) => {
      const sizeMB = randomInt(preset.minSizeMB, preset.maxSizeMB);
      const count = randomInt(preset.minCount, preset.maxCount);
      const density = sizeMB > 1024 ? '占用较高' : sizeMB > 350 ? '占用中等' : '占用较低';
      return {
        ...preset,
        sizeMB,
        count,
        density
      };
    }).sort((a, b) => b.sizeMB - a.sizeMB);
  }

  function renderScore(score) {
    const circumference = 2 * Math.PI * 50;
    const offset = circumference * (1 - score / 100);
    el.scoreCircle.style.strokeDasharray = `${circumference}`;
    el.scoreCircle.style.strokeDashoffset = `${offset.toFixed(2)}`;

    animateValue(el.deviceScore, Number(el.deviceScore.textContent) || 0, score, (val) => `${Math.round(val)}`, 900);

    const meta = getScoreMeta(score);
    el.scoreLabel.textContent = meta.label;
    el.scoreNotes.innerHTML = meta.notes.map((item) => `<li>${item}</li>`).join('');
  }

  function renderCategories(data) {
    el.categoryList.classList.remove('empty-state');
    el.categoryList.innerHTML = data.map((item) => `
      <article class="category-item">
        <div class="category-item-head">
          <div>
            <h4>${item.name}</h4>
            <p>${item.description}</p>
          </div>
          <span class="category-badge">${item.density}</span>
        </div>
        <div class="category-meta">
          <span class="item-badge">数量：${item.count.toLocaleString('zh-CN')}</span>
          <span class="item-badge">空间：${formatSizeFromMB(item.sizeMB)}</span>
          <span class="item-badge">属性：${item.unit}</span>
        </div>
      </article>
    `).join('');
  }

  function renderDetailTable(data) {
    el.detailTableBody.innerHTML = data.map((item) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.description}</td>
        <td>${item.count.toLocaleString('zh-CN')}</td>
        <td>${formatSizeFromMB(item.sizeMB)}</td>
        <td>${item.safeAction}</td>
      </tr>
    `).join('');
  }

  function renderGuides(data) {
    el.guideList.innerHTML = data.slice(0, 5).map((item, index) => `
      <article class="guide-item ${index === 0 ? 'active' : ''}">
        <div>
          <strong>${item.name}</strong>
          <p>${item.manualSteps}</p>
        </div>
        <span>${index < 2 ? '优先清理' : '建议关注'}</span>
      </article>
    `).join('');
  }

  function renderStartupAdvice(startupCount, data) {
    const tips = [
      {
        title: `建议检查 ${startupCount} 项潜在高频启动项`,
        content: '打开“任务管理器 → 启动应用”，优先评估云盘、通信软件、升级助手与下载器是否需要开机常驻。'
      },
      {
        title: '保留安全软件与必要驱动项',
        content: '杀毒软件、显卡驱动、触控板/音频核心服务通常应保留，不建议盲目关闭。'
      },
      {
        title: '结合缓存来源优化常驻软件',
        content: data[0] ? `当前模拟结果显示“${data[0].name}”占比较高，可同步检查对应软件是否长期后台运行。` : '结合占用较高的软件缓存来源，精简常驻程序。'
      }
    ];

    el.startupList.innerHTML = tips.map((tip) => `
      <article class="startup-item">
        <div>
          <strong>${tip.title}</strong>
          <p>${tip.content}</p>
        </div>
      </article>
    `).join('');
  }

  function destroyCharts() {
    if (spaceChart) {
      spaceChart.destroy();
      spaceChart = null;
    }
    if (countChart) {
      countChart.destroy();
      countChart = null;
    }
  }

  function renderCharts(data) {
    destroyCharts();

    if (typeof window.Chart === 'undefined') {
      el.spaceFallback.textContent = 'Chart.js CDN 未加载，已自动降级为文本展示；核心扫描与建议功能不受影响。';
      el.countFallback.textContent = '当前未渲染图表，可直接查看下方分类卡片与清单明细。';
      return;
    }

    el.spaceFallback.textContent = '';
    el.countFallback.textContent = '';

    const labels = data.map((item) => item.name);
    const sizes = data.map((item) => item.sizeMB);
    const counts = data.map((item) => item.count);
    const colors = ['#44d3ff', '#6a8bff', '#8b5dff', '#3df3b2', '#ffcf5a', '#ff6d93', '#74f0ff', '#a9b7ff'];

    spaceChart = new Chart(document.getElementById('spaceChart'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: sizes,
          backgroundColor: colors,
          borderColor: 'rgba(7, 15, 32, 0.9)',
          borderWidth: 2,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#dbeaff',
              boxWidth: 14,
              padding: 18,
              font: { size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label(context) {
                const value = context.raw || 0;
                return `${context.label}：${formatSizeFromMB(value)}`;
              }
            }
          }
        }
      }
    });

    countChart = new Chart(document.getElementById('countChart'), {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: '可清理项数量',
          data: counts,
          backgroundColor: 'rgba(68, 211, 255, 0.72)',
          borderRadius: 12,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#dbeaff'
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#c4d8f3', maxRotation: 0, minRotation: 0 },
            grid: { color: 'rgba(255, 255, 255, 0.04)' }
          },
          y: {
            ticks: { color: '#c4d8f3' },
            grid: { color: 'rgba(255, 255, 255, 0.06)' }
          }
        }
      }
    });
  }

  function updateStatus(percent, statusClass, statusText, stageTitle, stageDetail) {
    el.progressPercent.textContent = `${percent}%`;
    el.linearBar.style.width = `${percent}%`;
    el.scanStatus.className = `status-pill ${statusClass}`;
    el.scanStatus.textContent = statusText;
    el.currentStage.textContent = stageTitle;
    el.currentStageDetail.textContent = stageDetail;
  }

  function resetUiForScan() {
    destroyCharts();
    updateStatus(0, 'scanning', '模拟扫描中', '初始化安全模拟引擎', '本工具不会访问真实 C 盘，仅生成安全模拟分析结果。');
    el.categoryList.innerHTML = '<div class="empty-card"><h4>模拟扫描进行中</h4><p>正在按“浏览器缓存、系统临时文件、软件缓存、日志文件、更新残留”等维度生成分析数据。</p></div>';
    el.detailTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">模拟扫描进行中，请稍候…</td></tr>';
    animateValue(el.junkCount, Number(el.junkCount.textContent.replace(/,/g, '')) || 0, 0, (val) => `${Math.round(val).toLocaleString('zh-CN')}`, 300);
    el.reclaimSize.textContent = '0 GB';
    animateValue(el.categoryCount, Number(el.categoryCount.textContent) || 0, 0, (val) => `${Math.round(val)}`, 300);
    el.boostEstimate.textContent = '0%';
  }

  function finalizeScan(data, startupCount) {
    const totalMB = data.reduce((sum, item) => sum + item.sizeMB, 0);
    const totalCount = data.reduce((sum, item) => sum + item.count, 0);
    const score = computeScore(totalMB, startupCount);
    const boost = computeBoost(totalMB, startupCount);

    updateStatus(100, 'done', '模拟分析完成', '结果已生成', '请根据下方“手动清理步骤”进行人工、安全处理。');

    animateValue(el.junkCount, 0, totalCount, (val) => `${Math.round(val).toLocaleString('zh-CN')}`);
    animateValue(el.categoryCount, 0, data.length, (val) => `${Math.round(val)}`, 700);
    animateValue(el.boostEstimate, 0, boost, (val) => `${Math.round(val)}%`, 800);

    const reclaimTarget = totalMB / 1024;
    animateValue(el.reclaimSize, 0, reclaimTarget, (val) => `${val.toFixed(2)} GB`, 900);

    renderScore(score);
    renderCategories(data);
    renderDetailTable(data);
    renderGuides(data);
    renderStartupAdvice(startupCount, data);
    renderCharts(data);
  }

  function startScan() {
    if (isScanning) {
      return;
    }

    isScanning = true;
    el.scanBtn.disabled = true;
    el.scanBtn.textContent = '扫描中…';

    resetUiForScan();

    const data = buildSimulatedScanData();
    const startupCount = randomInt(6, 15);
    const stageTitles = [
      '建立安全会话',
      '模拟分析浏览器缓存',
      '模拟分析系统临时文件',
      '模拟分析软件缓存与日志',
      '模拟分析更新残留与下载副本',
      '汇总占用结构与优化建议'
    ];
    const stageDetails = [
      '已锁定“只展示、不操作”的安全模式。',
      '识别高频缓存增长来源，生成可视化统计。',
      '汇总常见系统临时文件与预览缓存类别。',
      '评估软件缓存、日志文件与后台常驻影响。',
      '整理安装包副本、更新残留、失效目录等条目。',
      '生成评分、手动清理步骤与启动项建议。'
    ];

    let percent = 0;
    let previousCompleted = 0;

    clearInterval(scanTimer);
    scanTimer = setInterval(() => {
      percent += 1;
      const stageIndex = Math.min(Math.floor(percent / (100 / stageTitles.length)), stageTitles.length - 1);
      updateStatus(percent, 'scanning', '模拟扫描中', stageTitles[stageIndex], stageDetails[stageIndex]);

      const completed = Math.min(data.length, Math.floor((percent / 100) * data.length));
      if (completed !== previousCompleted && completed > 0) {
        const partial = data.slice(0, completed);
        const partialMB = partial.reduce((sum, item) => sum + item.sizeMB, 0);
        const partialCount = partial.reduce((sum, item) => sum + item.count, 0);
        el.junkCount.textContent = Math.round(partialCount).toLocaleString('zh-CN');
        el.reclaimSize.textContent = `${(partialMB / 1024).toFixed(2)} GB`;
        el.categoryCount.textContent = `${completed}`;
        el.boostEstimate.textContent = `${Math.round(computeBoost(partialMB, startupCount * (completed / data.length)))}%`;
        previousCompleted = completed;
      }

      if (percent >= 100) {
        clearInterval(scanTimer);
        finalizeScan(data, startupCount);
        isScanning = false;
        el.scanBtn.disabled = false;
        el.scanBtn.textContent = '重新模拟扫描';
      }
    }, 52);
  }

  function setupDialog() {
    const openDialog = () => {
      if (typeof el.securityDialog.showModal === 'function') {
        el.securityDialog.showModal();
      } else {
        el.securityDialog.setAttribute('open', 'open');
      }
    };

    const closeDialog = () => {
      if (typeof el.securityDialog.close === 'function') {
        el.securityDialog.close();
      } else {
        el.securityDialog.removeAttribute('open');
      }
    };

    el.securityBtn.addEventListener('click', openDialog);
    el.closeDialogBtn.addEventListener('click', closeDialog);
    el.closeDialogActionBtn.addEventListener('click', closeDialog);
    el.securityDialog.addEventListener('click', (event) => {
      const rect = el.securityDialog.getBoundingClientRect();
      const isInDialog = rect.top <= event.clientY && event.clientY <= rect.top + rect.height
        && rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
      if (!isInDialog) {
        closeDialog();
      }
    });
  }

  function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    const particles = [];
    const particleCount = Math.min(84, Math.floor(window.innerWidth / 22));

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function resetParticles() {
      particles.length = 0;
      for (let i = 0; i < particleCount; i += 1) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.8 + 0.6
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(96, 196, 255, 0.55)';
        ctx.fill();

        for (let j = index + 1; j < particles.length; j += 1) {
          const other = particles[j];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 110) {
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(96, 196, 255, ${0.10 - distance / 1300})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      });

      requestAnimationFrame(draw);
    }

    resize();
    resetParticles();
    draw();

    window.addEventListener('resize', () => {
      resize();
      resetParticles();
    });
  }

  function bindEvents() {
    el.scanBtn.addEventListener('click', startScan);
  }

  function init() {
    bindEvents();
    setupDialog();
    initParticles();
    renderScore(98);
    updateStatus(0, 'idle', '待开始', '等待启动扫描', '点击右上角按钮开始安全模拟分析');
  }

  init();
})();
