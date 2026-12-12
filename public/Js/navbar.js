
document.addEventListener("DOMContentLoaded", () => {

    // GET NAVBAR
    const nav = document.querySelector(".sn-navbar");

    // STOP IF NAVBAR DOES NOT EXIST
    if (!nav) return;

    const currentPath = window.location.pathname;

    // GET ALL NAVIGATION LINKS
    const links = [
        ...document.querySelectorAll(".sn-links .nav-link")
    ];

    let best = null;

    // ACTIVE NAVIGATION LINK
    links.forEach(link => {

        const href = link.getAttribute("href");

        const matches =
            href === "/"
                ? currentPath === "/"
                : currentPath === href ||
                  currentPath.startsWith(href + "/");

        // MOST SPECIFIC MATCH WINS
        if (
            matches &&
            (!best || href.length > best.getAttribute("href").length)
        ) {
            best = link;
        }

    });

    // ADD ACTIVE CLASS
    if (best) {

        best.classList.add("active");

        best.setAttribute("aria-current", "page");

    }

    // SCROLL SHADOW EFFECT
    const onScroll = () => {

        nav.classList.toggle(
            "sn-scrolled",
            window.scrollY > 8
        );

    };

    // INITIAL CHECK
    onScroll();

    // SCROLL EVENT
    window.addEventListener("scroll", onScroll, {
        passive: true
    });

});
