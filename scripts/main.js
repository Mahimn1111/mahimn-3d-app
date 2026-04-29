/**
 * MAIN.JS - THE CONDUCTOR
 * Responsibility: GSAP Scroll Orchestration, UI Interactivity, 
 * and syncing the 3D Globe with the page narrative.
 */

// 1. INITIALIZE GSAP PLUGINS
gsap.registerPlugin(ScrollTrigger);

const initApp = () => {
    const globe = window.mainGlobe;
    if (!globe) {
        // If globe hasn't loaded yet, wait 100ms and retry
        setTimeout(initApp, 100);
        return;
    }

    // 2. NAVIGATION SCROLL EFFECT
    const nav = document.querySelector('.site-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // 3. GLOBE SCROLL STORYTELLING (GSAP)
    
    // Animation 1: Hero to Journey
    // Rotate the globe to focus on Europe/UK as we enter the Journey section
    gsap.to(globe.rotation, {
        y: Math.PI * 1.2, // Rotation value
        x: 0.2,
        scrollTrigger: {
            trigger: "#journey",
            start: "top bottom", // When top of section hits bottom of viewport
            end: "bottom top",
            scrub: 1.5,         // Smooth "catching up" effect
        }
    });

    // Animation 2: Focus on North America (USA/Canada) during Expertise
    gsap.to(globe.rotation, {
        y: Math.PI * 0.5,
        x: -0.1,
        scrollTrigger: {
            trigger: "#expertise",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5,
        }
    });

    // Animation 3: Zoom and Center during Case Studies
    // We move the globe position slightly to feel more "impassive" and grand
    gsap.to(globe.position, {
        x: 0,
        z: 5,
        scrollTrigger: {
            trigger: "#cases",
            start: "top bottom",
            end: "center center",
            scrub: 1,
        }
    });

    // 4. TEXT REVEAL ANIMATIONS (Premium Entry)
    const fadeElements = document.querySelectorAll('.premium-card, .expertise-card, .case-card');
    
    fadeElements.forEach((el) => {
        gsap.from(el, {
            y: 50,
            opacity: 0,
            duration: 1,
            ease: "power4.out",
            scrollTrigger: {
                trigger: el,
                start: "top 90%",
                toggleActions: "play none none reverse"
            }
        });
    });

    // 5. EMBASSY FORM INTERACTION
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button');
            const originalText = btn.innerText;
            
            // Premium feedback loop
            btn.innerText = "PROCESSING DOSSIER...";
            btn.style.opacity = "0.7";
            btn.disabled = true;

            setTimeout(() => {
                btn.innerText = "TRANSMISSION SUCCESSFUL";
                btn.style.background = "#22c55e"; // Green for success
                contactForm.reset();
                
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = "";
                    btn.style.opacity = "1";
                    btn.disabled = false;
                }, 3000);
            }, 2000);
        });
    }

    // 6. COORDINATE UPDATER (Hero Section Detail)
    const coordElements = document.querySelectorAll('.coord-label');
    window.addEventListener('mousemove', (e) => {
        const mouseX = (e.clientX / window.innerWidth).toFixed(4);
        const mouseY = (e.clientY / window.innerHeight).toFixed(4);
        if (coordElements[0]) coordElements[0].innerText = `LAT: ${23.0225 + parseFloat(mouseY)}° N`;
        if (coordElements[1]) coordElements[1].innerText = `LON: ${72.5714 + parseFloat(mouseX)}° E`;
    });
};

// 7. INITIALIZE WHEN EVERYTHING IS LOADED
window.addEventListener('load', initApp);