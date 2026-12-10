
const Analytics = (() => {

    const MEASUREMENT_ID = "G-BEGMKD003S";
    const CONSENT_KEY = "portfolio_analytics_consent";

    let initialized = false;

    function initialize() {

        if (initialized) return;

        initialized = true;

        window.dataLayer = window.dataLayer || [];

        window.gtag = function () {
            window.dataLayer.push(arguments);
        };

        gtag("js", new Date());

        gtag("config", MEASUREMENT_ID, {
            send_page_view: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });

        const script = document.createElement("script");

        script.async = true;
        script.src =
            `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;

        document.head.appendChild(script);

    }

    function track(eventName, parameters = {}) {

        if (!initialized) return;

        window.gtag("event", eventName, parameters);

    }

    function setConsent(accepted) {

        localStorage.setItem(
            CONSENT_KEY,
            accepted ? "accepted" : "rejected"
        );

        if (accepted) {

            initialize();

        } else if (initialized) {

            window[`ga-disable-${MEASUREMENT_ID}`] = true;

            location.reload();

        }

    }

    function getConsent() {

        return localStorage.getItem(CONSENT_KEY);

    }

    return {
        initialize,
        track,
        setConsent,
        getConsent
    };

})();


// ==============================
// CONSENT MANAGEMENT
// ==============================

document.addEventListener("DOMContentLoaded", () => {

    const banner = document.querySelector("#analytics-consent");
    const accept = document.querySelector("#analytics-accept");
    const reject = document.querySelector("#analytics-reject");
    const settings = document.querySelector("#analytics-settings");

    const consent = Analytics.getConsent();

    if (consent === "accepted") {

        Analytics.initialize();

    } else if (consent === null) {

        banner.hidden = false;

    }

    accept.addEventListener("click", () => {

        Analytics.setConsent(true);
        banner.hidden = true;

    });

    reject.addEventListener("click", () => {

        banner.hidden = true;
        Analytics.setConsent(false);

    });

    settings.addEventListener("click", () => {

        banner.hidden = false;

    });

});
