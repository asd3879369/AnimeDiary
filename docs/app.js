/* --- 追番日記 官方網頁互動腳本 --- */

document.addEventListener('DOMContentLoaded', () => {
    // 1. 初始化 Lucide 圖標
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // 2. 設定與自動解析 GitHub 資訊
    // 預設手動設定 (若非託管於 GitHub Pages 時的備用方案)
    const DEFAULT_CONFIG = {
        username: 'your-github-username',
        repo: 'tracker',
        installerFilename: 'Setup_追番日記.exe'
    };

    let gitInfo = { ...DEFAULT_CONFIG };

    // 解析當前 URL 是否為 GitHub Pages (例如: username.github.io/repo/)
    const hostname = window.location.hostname;
    const pathname = window.location.pathname;

    if (hostname.includes('.github.io')) {
        const username = hostname.split('.')[0];
        // 去除前後斜線並取得第一段路徑作為 repo 名稱
        const pathSegments = pathname.split('/').filter(s => s.length > 0);
        if (pathSegments.length > 0) {
            gitInfo.username = username;
            gitInfo.repo = pathSegments[0];
        }
    }

    // 建立動態下載連結
    // 優先指向 GitHub Releases 最新版本下載
    const githubReleaseUrl = `https://github.com/${gitInfo.username}/${gitInfo.repo}/releases/latest/download/${gitInfo.installerFilename}`;
    // 本地測試時的備用相對連結
    const localFallbackUrl = `https://raw.githubusercontent.com/${gitInfo.username}/${gitInfo.repo}/main/dist/${gitInfo.installerFilename}`;

    // 3. 作業系統偵測與下載按鈕優化
    const downloadBtn = document.getElementById('primary-download-btn');
    const osBadgeText = document.getElementById('os-detection-badge');

    function detectOS() {
        const userAgent = window.navigator.userAgent;
        const platform = window.navigator.platform || '';
        const isWindows = /Win/.test(userAgent) || /Win/.test(platform);
        const isMac = /Mac/.test(userAgent) || /Mac/.test(platform);
        const isLinux = /Linux/.test(userAgent) || /Linux/.test(platform);

        if (isWindows) {
            if (downloadBtn) {
                downloadBtn.href = githubReleaseUrl;
                // 設定一個後備機制：若 Releases 尚未建立，可讓使用者知道
                downloadBtn.setAttribute('data-release-url', githubReleaseUrl);
            }
            if (osBadgeText) osBadgeText.textContent = '支援 Windows 10 / 11 系統';
        } else {
            // 非 Windows 系統
            if (downloadBtn) {
                downloadBtn.href = githubReleaseUrl;
                downloadBtn.innerHTML = `<i data-lucide="download"></i> 下載 Windows 安裝檔 (.exe)`;
                if (window.lucide) window.lucide.createIcons();
            }
            if (osBadgeText) {
                let userSystem = '其他系統';
                if (isMac) userSystem = 'macOS 系統';
                if (isLinux) userSystem = 'Linux 系統';
                osBadgeText.textContent = `偵測到 ${userSystem} (此軟體目前僅支援 Windows)`;
                osBadgeText.style.color = '#ef4444'; // 提示紅色
            }
        }
    }

    detectOS();

    // 下載按鈕點擊事件輔助 (如果 GitHub Releases 404，給予下載提示)
    if (downloadBtn) {
        downloadBtn.addEventListener('click', (e) => {
            // 由於動態指向 Releases，若使用者尚未發布 Release 會出現 404。
            // 我們在主控台印出資訊，方便開發者除錯
            console.log(`正在引導下載: ${downloadBtn.href}`);
            console.log(`請確保您已在 GitHub 建立名為 "${gitInfo.repo}" 的儲存庫，並發布 Release 與上傳檔案 "${gitInfo.installerFilename}"`);
        });
    }

    // 額外下載管道 (原始檔案下載備用)
    const fallbackDownloadBtn = document.getElementById('secondary-download-btn');
    if (fallbackDownloadBtn) {
        fallbackDownloadBtn.href = `https://github.com/${gitInfo.username}/${gitInfo.repo}`;
    }

    // 4. Navbar 滾動視覺效果
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 5. FAQ 手風琴摺疊選單
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // 關閉所有其他的 FAQ
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.maxHeight = null;
                }
            });

            // 切換當前 FAQ
            if (isActive) {
                item.classList.remove('active');
                answer.style.maxHeight = null;
            } else {
                item.classList.add('active');
                // 使用 scrollHeight 動態計算展開高度
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // 6. 滾動揭露動畫 (Scroll Reveal)
    const revealElements = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        const triggerBottom = window.innerHeight * 0.85;

        revealElements.forEach(el => {
            const elTop = el.getBoundingClientRect().top;
            if (elTop < triggerBottom) {
                el.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    // 初始化時先執行一次，揭露第一螢幕可見元素
    revealOnScroll();
});
