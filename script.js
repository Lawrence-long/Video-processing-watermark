document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const passwordContainer = document.getElementById('password-container');
    const mainContainer = document.getElementById('main-container');
    const verifyBtn = document.getElementById('verify-btn');
    const passwordInput = document.getElementById('password');
    const passwordError = document.getElementById('password-error');
    const videoUrlInput = document.getElementById('video-url');
    const parseBtn = document.getElementById('parse-btn');
    const loading = document.getElementById('loading');
    const errorMessage = document.getElementById('error-message');
    const resultContainer = document.getElementById('result-container');
    const videoTitle = document.getElementById('video-title');
    const coverPreview = document.getElementById('cover-preview');
    const videoPreview = document.getElementById('video-preview');
    const downloadCoverBtn = document.getElementById('download-cover');
    const downloadVideoBtn = document.getElementById('download-video');
    
    // 存储当前解析的视频和封面URL
    let currentVideoUrl = '';
    let currentCoverUrl = '';
    let currentVideoTitle = '';
    
    // 检查是否已经验证过密码（使用sessionStorage保存状态）
    if (sessionStorage.getItem('passwordVerified') === 'true') {
        passwordContainer.classList.add('hidden');
        mainContainer.classList.remove('hidden');
    }
    
    // 密码验证功能
    verifyBtn.addEventListener('click', function() {
        const password = passwordInput.value.trim();
        const correctPassword = '123456';
        
        if (password === correctPassword) {
            // 密码正确，显示主界面
            passwordContainer.classList.add('hidden');
            mainContainer.classList.remove('hidden');
            // 保存验证状态
            sessionStorage.setItem('passwordVerified', 'true');
            // 清空错误信息
            passwordError.textContent = '';
        } else {
            // 密码错误，显示错误信息
            passwordError.textContent = '密码错误，请重试';
            passwordInput.value = '';
            passwordInput.focus();
        }
    });
    
    // 回车键触发密码验证
    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            verifyBtn.click();
        }
    });
    
    // 解析链接功能
    parseBtn.addEventListener('click', function() {
        const inputText = videoUrlInput.value.trim();
        if (!inputText) {
            showError('请输入分享链接');
            return;
        }
        
        // 使用正则表达式提取URL
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const matches = inputText.match(urlRegex);
        
        if (!matches || matches.length === 0) {
            showError('未找到有效的链接，请检查输入');
            return;
        }
        
        // 获取第一个匹配的URL
        const extractedUrl = matches[0].replace(/["']/g, '').split(/[\s\n]/)[0];
        
        // 开始解析
        parseVideo(extractedUrl);
    });
    
    // 回车键触发解析
    videoUrlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            parseBtn.click();
        }
    });
    
    // 解析视频函数
    function parseVideo(url) {
        // 显示加载动画，隐藏结果和错误信息
        loading.classList.remove('hidden');
        resultContainer.classList.add('hidden');
        errorMessage.classList.add('hidden');
        
        // 构建API请求URL
        const apiKey = '9292418a7e49440ab3a9ebcf7b7520b6'; // API密钥
        const apiUrl = `https://api.guijianpan.com/waterRemoveDetail/xxmQsyByAk?ak=${apiKey}&link=${encodeURIComponent(url)}`;
        
        // 发送API请求
        fetch(apiUrl)
            .then(response => response.json())
            .then(data => {
                // 隐藏加载动画
                loading.classList.add('hidden');
                
                // 检查API返回状态
                if (data.code !== '10000' || !data.content || !data.content.success) {
                    showError(data.msg || '解析失败，请检查链接是否有效');
                    return;
                }
                
                // 保存当前视频信息
                currentVideoUrl = data.content.url;
                currentCoverUrl = data.content.cover;
                currentVideoTitle = data.content.title;
                
                // 显示解析结果
                videoTitle.textContent = currentVideoTitle;
                coverPreview.src = currentCoverUrl;
                videoPreview.src = currentVideoUrl;
                resultContainer.classList.remove('hidden');
            })
            .catch(error => {
                loading.classList.add('hidden');
                showError('请求失败，请检查网络连接或稍后重试');
                console.error('API请求错误:', error);
            });
    }
    
    // 下载封面图片
    downloadCoverBtn.addEventListener('click', function() {
        if (currentCoverUrl) {
            downloadResource(currentCoverUrl, `${getCleanFileName(currentVideoTitle)}_封面.jpg`);
        }
    });
    
    // 下载视频
    downloadVideoBtn.addEventListener('click', function() {
        if (currentVideoUrl) {
            downloadResource(currentVideoUrl, `${getCleanFileName(currentVideoTitle)}.mp4`);
        }
    });
    
    // 下载资源函数
    function downloadResource(url, filename) {
        // 显示下载中提示
        showMessage('正在准备下载，请稍候...');
        
        // 使用fetch获取资源
        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                // 创建blob URL
                const blobUrl = URL.createObjectURL(blob);
                
                // 创建一个隐藏的a标签用于下载
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = blobUrl;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                
                // 清理
                setTimeout(() => {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(blobUrl);
                    hideMessage();
                }, 100);
            })
            .catch(error => {
                console.error('下载失败:', error);
                showError('下载失败，请重试');
            });
    }
    
    // 显示消息
    function showMessage(message) {
        // 复用错误消息区域显示普通消息
        errorMessage.textContent = message;
        errorMessage.style.color = '#4a90e2';
        errorMessage.classList.remove('hidden');
    }
    
    // 隐藏消息
    function hideMessage() {
        errorMessage.classList.add('hidden');
        errorMessage.style.color = '#e74c3c'; // 恢复错误消息的颜色
    }
    
    // 显示错误信息
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }
    
    // 清理文件名（移除不允许的字符）
    function getCleanFileName(name) {
        return name.replace(/[\\/:*?"<>|]/g, '_').substring(0, 50);
    }
});