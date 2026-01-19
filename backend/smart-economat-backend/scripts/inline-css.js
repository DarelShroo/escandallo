const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, '../frontend/index.html');
const fontsPath = path.join(__dirname, '../frontend/css/fonts.css');
const tailwindPath = path.join(__dirname, '../frontend/css/tailwind.prod.css');

try {
    let html = fs.readFileSync(htmlPath, 'utf8');
    const fontsCss = fs.readFileSync(fontsPath, 'utf8');
    const tailwindCss = fs.readFileSync(tailwindPath, 'utf8');

    // Strip existing resource hints to prevent duplication (Idempotency)
    html = html.replace(/<link rel="(module)?preload".*?>\s*/gs, '');

    // Inject Resource Hints (Preload/Modulepreload)
    const resourceHints = `
    <link rel="preload" as="image" href="/assets/header/image/logo.webp">
    <link rel="preload" as="font" type="font/ttf" href="/fonts/poppins-400.ttf" crossorigin>
    <link rel="preload" as="font" type="font/ttf" href="/fonts/poppins-500.ttf" crossorigin>
    <link rel="preload" as="font" type="font/ttf" href="/fonts/poppins-700.ttf" crossorigin>
    <link rel="modulepreload" href="/scripts/index.js">
    <link rel="modulepreload" href="/router/router.js">
    <!-- Route-Aware Visibility: Hide Login content on deep links to improve LCP -->
    <script>
    if (location.pathname !== '/' && location.pathname !== '/login') {
        document.documentElement.classList.add('app-loading');
    }
    </script>
    <style>
    html.app-loading body > main { display: none !important; }
    </style>
    `;
    const charsetRegex = /<meta charset="UTF-8" \/>/;
    html = html.replace(charsetRegex, `<meta charset="UTF-8" />\n${resourceHints}`);

    // Inline Fonts
    const fontsLinkRegex = /<link rel="stylesheet" href="\/css\/fonts\.css" \/>/;
    html = html.replace(fontsLinkRegex, `<style>\n${fontsCss}\n</style>`);
    
    // Inline Notification CSS
    const notificationPath = path.join(__dirname, '../frontend/css/components/notification.css');
    const notificationCss = fs.readFileSync(notificationPath, 'utf8');
    const notificationLinkRegex = /<link rel="stylesheet" href="\/css\/components\/notification\.css" \/>/;
    html = html.replace(notificationLinkRegex, `<style>\n${notificationCss}\n</style>`);

    // Helper to inline CSS by appending to head if not present (simulated by just appending style tags)
    // We append them before the closing </head>
    const stylesToInline = [
        '../frontend/css/login/login.css',
        '../frontend/css/login/media-queries-login.css',
        '../frontend/css/header/header.css',
        '../frontend/css/header/media-queries.css',
        '../frontend/css/footer/footer.css'
    ];

    let additionalStyles = '';
    stylesToInline.forEach(stylePath => {
        try {
            const fullPath = path.join(__dirname, stylePath);
            if (fs.existsSync(fullPath)) {
                const content = fs.readFileSync(fullPath, 'utf8');
                additionalStyles += `<style>\n${content}\n</style>\n`;
                console.log(`Inlined: ${stylePath}`);
            } else {
                console.warn(`Style not found: ${stylePath}`);
            }
        } catch (e) {
            console.error(`Error reading ${stylePath}:`, e);
        }
    });
    
    // Helper to fixed image paths
    const fixPaths = (htmlContent) => {
        return htmlContent.replace(/\.\.\/assets/g, '/assets');
    };

    // Read and Process Templates for SSG
    const loginPath = path.join(__dirname, '../frontend/templates/login.html');
    const headerPath = path.join(__dirname, '../frontend/templates/header.html');
    const footerPath = path.join(__dirname, '../frontend/templates/footer.html');
    const mainPath = path.join(__dirname, '../frontend/templates/main.html');
    const pedidosPath = path.join(__dirname, '../frontend/templates/pedidos.html');
    const recepcionListPath = path.join(__dirname, '../frontend/templates/recepcion-list.html');

    let loginHtml = fs.existsSync(loginPath) ? fixPaths(fs.readFileSync(loginPath, 'utf8')) : '';
    let headerHtml = fs.existsSync(headerPath) ? fixPaths(fs.readFileSync(headerPath, 'utf8')) : '';
    let footerHtml = fs.existsSync(footerPath) ? fixPaths(fs.readFileSync(footerPath, 'utf8')) : '';
    let mainHtml = fs.existsSync(mainPath) ? fixPaths(fs.readFileSync(mainPath, 'utf8')) : '';
    let pedidosHtml = fs.existsSync(pedidosPath) ? fixPaths(fs.readFileSync(pedidosPath, 'utf8')) : '';
    let recepcionListHtml = fs.existsSync(recepcionListPath) ? fixPaths(fs.readFileSync(recepcionListPath, 'utf8')) : '';

    // Inject Preloaded Templates Script
    const preloadedTemplates = {
        'templates/login.html': loginHtml,
        'templates/header.html': headerHtml,
        'templates/footer.html': footerHtml,
        'templates/main.html': mainHtml,
        'templates/pedidos.html': pedidosHtml,
        'templates/recepcion-list.html': recepcionListHtml
    };
    const preloadedScript = `<script>window.__PRELOADED_TEMPLATES__ = ${JSON.stringify(preloadedTemplates)};</script>`;
    html = html.replace('</head>', `${preloadedScript}\n</head>`);

    // Remove Mermaid CSS (Blocking Resource, ~150KB)
    html = html.replace(/<link[^>]*href="\/css\/vendor\/mermaid\.min\.css"[^>]*>/, '');

    // SSG Injection: Robust Regex Replacement
    // 1. Header
    const headerRegex = /<div id="header"><\/div>/;
    if (headerRegex.test(html)) {
        html = html.replace(headerRegex, `<div id="header">${headerHtml}</div>`);
        console.log('✅ Injected Header HTML');
    }

    // 2. Main (Login)
    // Find the #main div and replace its inner content (specifically the Nav fallback)
    // We look for the main div opening tag and the closing nav tag, assuming standard structure
    const mainContentRegex = /(<div id="main"[^>]*>)([\s\S]*?)(<\/div>)/;
    // Actually, finding the matching closing div is hard with regex.
    // simpler: Replace the specific fallback nav block we know exists
    const navRegex = /<!-- Navigation Bar[\s\S]*?<\/nav>/;
    
    if (navRegex.test(html)) {
        html = html.replace(navRegex, loginHtml);
        console.log('✅ Injected Login HTML (Replaced Nav)');
    } else {
        // If nav is missing, checks if we have an empty main or if it's already injected
        if (html.includes('id="main"') && !html.includes('Inicia sesión')) {
             // Fallback: Replace empty or standard main div content
             // This is risky without Cheerio, but we'll try to match the opening tag and append
             html = html.replace(/(<div id="main"[^>]*>)/, `$1${loginHtml}`);
             console.log('⚠️ Injected Login HTML (Appended to #main intro)');
        } else {
             console.log('ℹ️ Login HTML already present or target not found.');
        }
    }

    // 3. Footer
    const footerRegex = /<div id="footer"><\/div>/;
    if (footerRegex.test(html)) {
        html = html.replace(footerRegex, `<div id="footer">${footerHtml}</div>`);
        console.log('✅ Injected Footer HTML');
    }

    // Insert additional styles before </head> or <body>
    if (html.includes('</head>')) {
        html = html.replace('</head>', `${additionalStyles}</head>`);
    } else {
        html = html.replace('<body>', `${additionalStyles}<body>`);
    }

    // Inline Tailwind
    const tailwindLinkRegex = /<link rel="stylesheet" href="\/css\/tailwind\.prod\.css" \/>/;
    html = html.replace(tailwindLinkRegex, `<style>\n${tailwindCss}\n</style>`);

    fs.writeFileSync(htmlPath, html);
    console.log('CSS inlined successfully.');
} catch (error) {
    console.error('Error inlining CSS:', error);
    process.exit(1);
}
