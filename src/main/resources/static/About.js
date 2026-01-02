document.addEventListener("DOMContentLoaded", function () {
    const firstSection = document.querySelector(".First-Section");
    const secondSection = document.querySelector(".Second-Section");

    function revealSection(section) {
        const sectionTop = section.getBoundingClientRect().top;
        const triggerPoint = window.innerHeight - 100;

        if (sectionTop < triggerPoint) {
            section.classList.add("active");
        }
    }

    window.addEventListener("scroll", function () {
        revealSection(firstSection);
        revealSection(secondSection);
    });

    // Check on page load
    revealSection(firstSection);
    revealSection(secondSection);
});

document.addEventListener("DOMContentLoaded", function () {
    function revealOnScroll(sectionClass) {
        const section = document.querySelector(sectionClass);
        if (!section) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        section.classList.add("active");
                    }
                });
            },
            { threshold: 0.2 }
        );

        observer.observe(section);
    }

    revealOnScroll(".First-Section");
    revealOnScroll(".Second-Section");
    revealOnScroll(".Third-Section");
});
