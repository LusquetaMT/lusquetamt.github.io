
const Analytics = (() => {

    const MEASUREMENT_ID = "G-BEGMKD003S";
    const CONSENT_KEY = "portfolio_analytics_consent";

    let initialized = false;


    // ==============================
    // CAMPAIGN REFERENCES
    // ==============================

    const REFERRALS = {
        hdvs: {
            source: "discord",
            medium: "organic",
            content: "HiddenDevs"
        },
        rdvs: {
            source: "discord",
            medium: "organic",
            content: "RoDevs"
        },
        twt: {
            source: "twitter",
            medium: "organic",
            content: "profile"
        },
        dvfr: {
            source: "roblox_devforum",
            medium: "organic",
            content: "profile"
        }
    };


    function getCampaignParameters() {

        const params = new URLSearchParams(location.search);

        // Preserve explicit UTM campaigns.
        if ([...params.keys()].some(key => key.startsWith("utm_"))) {
            return {};
        }

        const ref = params.get("ref")?.toLowerCase();

        if (!ref || !Object.hasOwn(REFERRALS, ref)) {
            return {};
        }

        const campaign = REFERRALS[ref];

        return {
            campaign_source: campaign.source,
            campaign_medium: campaign.medium,
            campaign_name: "Commissions",
            campaign_content: campaign.content
        };

    }


    // ==============================
    // COOKIE MANAGEMENT
    // ==============================

    function clearAnalyticsCookies() {

        const cookies = document.cookie.split(";");

        cookies.forEach(cookie => {

            const name = cookie.split("=")[0].trim();

            if (name === "_ga" || name.startsWith("_ga_")) {

                const paths = new Set(["/"]);

                let path = "";

                location.pathname.split("/").filter(Boolean)
                    .forEach(segment => {
                        path += "/" + segment;
                        paths.add(path);
                        paths.add(path + "/");
                    });

                paths.forEach(path => {

                    const expiration =
                        `${name}=; Max-Age=0; path=${path}`;

                    document.cookie = expiration;

                    document.cookie =
                        `${expiration}; domain=${location.hostname}`;

                });

            }

        });

    }


    // ==============================
    // ANALYTICS INITIALIZATION
    // ==============================

    function initialize() {

        if (initialized) return;

        if (getConsent() !== "accepted") return;

        initialized = true;

        window.dataLayer = window.dataLayer || [];

        window.gtag = function () {
            window.dataLayer.push(arguments);
        };

        window.gtag("js", new Date());

        window.gtag("config", MEASUREMENT_ID, {
            send_page_view: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            ...getCampaignParameters()
        });

        const script = document.createElement("script");

        script.async = true;
        script.src =
            `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;

        document.head.appendChild(script);

    }


    function track(eventName, parameters = {}) {

        if (!initialized) return;

        if (getConsent() !== "accepted") return;

        window.gtag("event", eventName, parameters);

    }


    function setConsent(accepted) {

        localStorage.setItem(
            CONSENT_KEY,
            accepted ? "accepted" : "rejected"
        );

        if (accepted) {

            window[`ga-disable-${MEASUREMENT_ID}`] = false;

            initialize();

        } else {

            window[`ga-disable-${MEASUREMENT_ID}`] = true;

            clearAnalyticsCookies();

            if (initialized) {

                initialized = false;

                location.reload();

            }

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


// ==============================
// PROJECT & SHOWCASE TELEMETRY
// ==============================

document.addEventListener("DOMContentLoaded", () => {

    const projects = {
        "project-4": "slime_farm",
        "project-5": "brainrots",
        "project-6": "piggy_break",
        "project-7": "anime_battlegrounds",
        "project-8": "ai_framework"
    };

    const milestones = [5, 15, 30, 60];

    const viewedProjects = new Set();
    const viewedSections = new Set();
    const visibilityTimers = new Map();

    const hasConsent = () =>
        Analytics.getConsent() === "accepted";


    document.querySelectorAll(".showcase").forEach(video => {

        const source = video.querySelector("source")?.src
            || video.src;

        const projectKey = source.match(/project-\d+/)?.[0];

        const projectName = projects[projectKey];

        if (!projectName) return;

        const card = video.closest("article");

        card.dataset.project = projectName;

        let watchTime = 0;
        let previousTime = null;
        let playTracked = false;

        const reachedMilestones = new Set();


        video.addEventListener("playing", () => {

            previousTime = video.currentTime;

        });


        video.addEventListener("timeupdate", () => {

            const currentTime = video.currentTime;

            const delta = previousTime === null
                ? 0
                : currentTime - previousTime;

            previousTime = currentTime;

            if (
                !hasConsent() ||
                document.hidden ||
                video.paused ||
                video.seeking
            ) return;

            // Ignore seeks and loop resets.
            if (delta <= 0 || delta > 2) return;

            watchTime += delta / video.playbackRate;


            // Qualified showcase playback.
            if (!playTracked && watchTime >= 3) {

                playTracked = true;

                Analytics.track("showcase_play", {
                    project_name: projectName
                });

            }


            // Engagement milestones.
            milestones.forEach(seconds => {

                if (
                    watchTime >= seconds &&
                    !reachedMilestones.has(seconds)
                ) {

                    reachedMilestones.add(seconds);

                    Analytics.track("showcase_engagement", {
                        project_name: projectName,
                        watch_seconds: seconds
                    });

                }

            });

        });


        const resetBaseline = () => {
            previousTime = null;
        };

        video.addEventListener("pause", resetBaseline);
        video.addEventListener("seeking", resetBaseline);

        document.addEventListener(
            "visibilitychange",
            resetBaseline
        );

    });


    // ==============================
    // PROJECT VISIBILITY
    // ==============================

    const projectObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            const card = entry.target;
            const projectName = card.dataset.project;

            if (visibilityTimers.has(card)) {

                clearTimeout(visibilityTimers.get(card));
                visibilityTimers.delete(card);

            }

            if (
                !entry.isIntersecting ||
                entry.intersectionRatio < 0.5 ||
                viewedProjects.has(projectName)
            ) return;


            const timer = setTimeout(() => {

                visibilityTimers.delete(card);

                if (!hasConsent() || document.hidden) return;

                viewedProjects.add(projectName);

                Analytics.track("project_view", {
                    project_name: projectName
                });

            }, 2000);

            visibilityTimers.set(card, timer);

        });

    }, {
        threshold: 0.5
    });


    document.querySelectorAll(".projects article[data-project]")
        .forEach(card => projectObserver.observe(card));


    // ==============================
    // SECTION VISIBILITY
    // ==============================

    const sectionObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            const section = entry.target.closest("section");

            const sectionName = section.id;

            if (
                !entry.isIntersecting ||
                entry.intersectionRatio < 0.5 ||
                !hasConsent() ||
                document.hidden ||
                viewedSections.has(sectionName)
            ) return;

            viewedSections.add(sectionName);

            Analytics.track("section_view", {
                section_name: sectionName
            });

        });

    }, {
        threshold: 0.5
    });


    document.querySelectorAll("section[id] > h2")
        .forEach(heading => sectionObserver.observe(heading));

});
