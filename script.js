
// ==============================
// 01. VIDEO SHOWCASES
// ==============================

const videos = [...document.querySelectorAll(".showcase")];

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


function play(video) {

    // Pause all other showcases.
    videos.forEach(other => {
        if (other !== video) {
            other.pause();
        }
    });

    video.play().catch(() => {});

}


function toggle(video) {

    if (video.paused) {
        play(video);
    } else {
        video.pause();
    }

}


// ==============================
// 02. VIDEO INTERACTIONS
// ==============================

videos.forEach(video => {

    // Play when hovering with a mouse.
    video.addEventListener("pointerenter", event => {

        if (
            event.pointerType === "mouse" &&
            !reducedMotion.matches
        ) {
            play(video);
        }

    });


    // Pause when the mouse leaves.
    video.addEventListener("pointerleave", event => {

        if (event.pointerType === "mouse") {
            video.pause();
        }

    });


    // Allow playback on touch devices.
    video.addEventListener("click", () => {
        toggle(video);
    });


    // Keyboard accessibility.
    video.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();
            toggle(video);

        }

    });

});


// ==============================
// 03. PERFORMANCE OPTIMIZATION
// ==============================

// Pause videos outside the viewport.

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) {
                entry.target.pause();
            }

        });

    });

    videos.forEach(video => {
        observer.observe(video);
    });

}


// Pause videos when switching browser tabs.

document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

        videos.forEach(video => {
            video.pause();
        });

    }

});


// ==============================
// 04. DISCORD CONTACT
// ==============================

const copyDiscordButton = document.querySelector("#copy-discord");

copyDiscordButton.addEventListener("click", async () => {

    const status = document.querySelector("#copy-status");

    try {

        await navigator.clipboard.writeText("Luxquetazz");

        status.textContent = "Discord username copied.";

    } catch {

        status.textContent = "Discord username: Luxquetazz";

    }

});
