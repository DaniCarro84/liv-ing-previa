function getCookieValue(name) {
    var key = name + "=";
    var parts = document.cookie.split(';');
    for (var i = 0; i < parts.length; i++) {
        var cookie = parts[i].trim();
        if (cookie.indexOf(key) === 0) {
            return cookie.substring(key.length, cookie.length);
        }
    }
    return null;
}

function hasConsent() {
    return getCookieValue('living_previa_consent') === 'aceptada';
}

function setConsentCookie() {
    var expire = new Date();
    expire = new Date(expire.getTime() + 7776000000);
    document.cookie = 'living_previa_consent=aceptada; expires=' + expire.toUTCString() + '; path=/liv-ing-previa/; SameSite=Lax';
}

function loadExternalScript(src, callback) {
    if (document.querySelector('script[src="' + src + '"]')) {
        if (typeof callback === 'function') callback();
        return;
    }
    var script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = callback || null;
    document.head.appendChild(script);
}

function initGoogleAdsAndAnalytics() {
    if (window.__livingGAInit) return;
    window.__livingGAInit = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
        window.dataLayer.push(arguments);
    };

    loadExternalScript('https://www.googletagmanager.com/gtag/js?id=AW-774070185', function () {
        window.gtag('js', new Date());
        window.gtag('config', 'AW-774070185');
    });

    loadExternalScript('https://www.google-analytics.com/analytics.js', function () {
        window.GoogleAnalyticsObject = 'ga';
        window.ga = window.ga || function () {
            (window.ga.q = window.ga.q || []).push(arguments);
        };
        window.ga.l = +new Date();
        window.ga('create', 'UA-88075789-1', 'auto');
        window.ga('send', 'pageview');
    });
}

function initFacebookPixel() {
    if (window.__livingFBInit) return;
    window.__livingFBInit = true;

    !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

    window.fbq('init', '221067215328060');
    window.fbq('track', 'PageView');
}

function initTrackersIfConsent() {}

function aceptar_cookies() {
    setConsentCookie();
    $('#overbox3').hide();
    initTrackersIfConsent();
}

$(function () {
    if (hasConsent()) {
        $('#overbox3').hide();
        initTrackersIfConsent();
    } else {
        $('#overbox3').show();
    }
});

function popbox3() {
    $('#overbox3').hide();
}
