/**
 * 横手市 最新情報ポータル - メインJavaScript
 * jQuery & VEGAS スライダープラグイン連携
 */

$(document).ready(function () {

    /* =======================================================
       1. VEGAS スライダー初期化
       ======================================================= */
    $('#hero-header').vegas({
        slides: [
            { src: 'img/header1.jpg?v=20261106' },
            { src: 'img/header2.jpg?v=20261106' },
            { src: 'img/header3.jpg?v=20261106' },
            { src: 'img/header4.jpg?v=20261106' }
        ],
        delay: 5000,
        transition: 'fade2',
        transitionDuration: 2000,
        animation: 'kenburns',
        animationDuration: 8000,
        overlay: false,

        /* VEGAS初期化完了時：z-indexを強制上書き */
        init: function () { enforceZIndex(); },
        walk: function () { enforceZIndex(); }
    });

    function enforceZIndex() {
        $('#hero-header .vegas-container').css('z-index', '1');
        $('#hero-header .header-overlay').css('z-index', '5');
        $('#hero-header .header-content').css('z-index', '10');
        $('#hero-header .scroll-indicator').css('z-index', '10');
        /* VEGAS内部ラッパーをFlexboxで画面上下左右中央に配置 */
        $('#hero-header .vegas-content-scrollable').css({
            'height': '100%',
            'width': '100%',
            'overflow': 'hidden',
            'display': 'flex',
            'flex-direction': 'column',
            'justify-content': 'center',
            'align-items': 'center'
        });
        $('#hero-header .vegas-content').css({
            'height': '100%',
            'width': '100%',
            'min-height': '100%',
            'display': 'flex',
            'flex-direction': 'column',
            'justify-content': 'center',
            'align-items': 'center',
            'position': 'relative'
        });
    }

    /* =======================================================
       2. スムーススクロール
       ======================================================= */
    $('a[href^="#"]').on('click', function (e) {
        var targetId = $(this).attr('href');
        if (targetId && targetId.length > 1) {
            var $target = $(targetId);
            if ($target.length) {
                e.preventDefault();
                $('html, body').stop().animate({
                    scrollTop: $target.offset().top - 24
                }, 600, 'swing');
            }
        }
    });

    /* =======================================================
       3. サイドバー fixed 制御

       重要バグ修正：
       .sticky-inner が position:fixed になると通常フローから外れ、
       親 .sidebar の高さが 0 に崩壊する。
       → .sidebar に min-height を JS で動的に設定してプレースホルダーを維持。

       状態遷移：
         [A] ヘッダー内     → 通常フロー（クラスなし）
         [B] ヘッダー〜footer前 → .is-fixed（position:fixed, top:GAP_TOP）
         [C] フッター手前   → .is-bottom（position:absolute, bottom:0）
       ======================================================= */

    var $sidebarInner = $('.sticky-inner');
    var $sidebar      = $('.sidebar');
    var $header       = $('#hero-header');
    var $footer       = $('.gorgeous-footer');

    var GAP_TOP    = 24;  /* fixed時の上端オフセット(px) */
    var GAP_BOTTOM = 32;  /* フッター手前で止まる余白(px) */

    /* サイドバーの「自然な高さ」をキャッシュ（fixed外れた後も正確に）*/
    var cachedSidebarH = 0;

    function getSidebarH() {
        /* is-fixed 中は outerHeight が正しいが、is-bottom/通常時も取得可能 */
        var h = $sidebarInner.outerHeight(true);
        if (h > 10) cachedSidebarH = h;  /* 0崩壊したときはキャッシュを使う */
        return cachedSidebarH || h;
    }

    /* 現在の状態を記録（不要な再描画を防ぐ）*/
    var currentState = '';  /* 'normal' | 'fixed' | 'bottom' */

    function updateSidebar() {
        /* タブレット以下はJS制御を無効化 */
        if ($(window).width() <= 1024) {
            if (currentState !== 'disabled') {
                $sidebarInner.removeClass('is-fixed is-bottom').css({ left: '', position: '' });
                $sidebar.css('min-height', '');
                currentState = 'disabled';
            }
            return;
        }

        var scrollTop    = $(window).scrollTop();
        var headerBottom = $header.offset().top + $header.outerHeight(true);
        var footerTop    = $footer.offset().top;
        var sidebarH     = getSidebarH();

        /* fixed時の「止まるべきスクロール位置」
           scrollTop + GAP_TOP + sidebarH + GAP_BOTTOM >= footerTop
           → scrollTop >= footerTop - GAP_BOTTOM - sidebarH - GAP_TOP */
        var stopPoint = footerTop - GAP_BOTTOM - sidebarH - GAP_TOP;

        /* --- [A] ヘッダー内：通常フロー --- */
        if (scrollTop < headerBottom - GAP_TOP) {
            if (currentState !== 'normal') {
                $sidebarInner.removeClass('is-fixed is-bottom').css({ left: '', position: '' });
                $sidebar.css('min-height', '');
                currentState = 'normal';
            }
            return;
        }

        /* --- [C] フッター手前：absolute で自然停止 --- */
        if (scrollTop >= stopPoint) {
            if (currentState !== 'bottom') {
                /* absoluteに切り替える前に min-height を固定して親の幅・高さを保持 */
                $sidebar.css('min-height', sidebarH + 'px');
                $sidebarInner.removeClass('is-fixed').addClass('is-bottom').css('left', '');
                currentState = 'bottom';
            }
            return;
        }

        /* --- [B] ヘッダー〜フッター間：fixed 固定 --- */
        /* .sidebar の現在の左端位置（viewport基準 = document基準、横スクロールなし）*/
        var sidebarLeft = $sidebar.offset().left;

        if (currentState !== 'fixed') {
            /* fixed 前に min-height でプレースホルダー崩壊を防ぐ */
            $sidebar.css('min-height', sidebarH + 'px');
            $sidebarInner.removeClass('is-bottom').addClass('is-fixed');
            currentState = 'fixed';
        }
        /* left は常に最新値で更新（リサイズ対応）*/
        $sidebarInner.css('left', sidebarLeft + 'px');
    }

    /* =======================================================
       4. ScrollSpy（サイドバーのアクティブハイライト）
       ======================================================= */
    function updateScrollSpy() {
        var scrollTop  = $(window).scrollTop();
        var windowH    = $(window).height();
        var triggerPos = scrollTop + windowH * 0.3;
        var activeId   = null;

        $('.main-content .content-item').each(function () {
            var $s  = $(this);
            var sid = $s.attr('id');
            if (!sid) return;
            var top    = $s.offset().top;
            var bottom = top + $s.outerHeight(true);
            if (triggerPos >= top && triggerPos < bottom) {
                activeId = sid;
            }
        });

        /* 最後のセクション以降 → 最後をアクティブ */
        if (!activeId) {
            var $last = $('.main-content .content-item:last-child');
            if ($last.length && scrollTop + windowH >= $last.offset().top + $last.outerHeight()) {
                activeId = $last.attr('id');
            }
        }

        if (activeId) {
            $('.sidebar-nav a').removeClass('active');
            $('.sidebar-nav a[href="#' + activeId + '"]').addClass('active');
        }
    }

    /* =======================================================
       5. ナビゲーションバーのスクロール透過制御
       ======================================================= */
    function updateNavbar() {
        if ($(window).scrollTop() > 50) {
            $('.global-navbar').addClass('is-scrolled');
        } else {
            $('.global-navbar').removeClass('is-scrolled');
        }
    }

    /* =======================================================
       6. イベントバインド
       ======================================================= */
    $(window).on('scroll.portal resize.portal', function () {
        updateNavbar();
        updateSidebar();
        updateScrollSpy();
    });

    /* 初期化（レンダリング完了後に実行）*/
    updateNavbar();
    updateSidebar();
    setTimeout(function () {
        /* サイドバーの自然な高さを先にキャッシュしてから制御開始 */
        cachedSidebarH = $sidebarInner.outerHeight(true);
        updateNavbar();
        updateSidebar();
        updateScrollSpy();
    }, 200);

});
