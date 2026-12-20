const header = document.querySelector('header');
const nav = header.querySelector('nav');
const navLinks = document.getElementById('navLinks');
const menuToggle = document.getElementById('mobileMenuToggle');
const goToTop = document.getElementById('goToTop');
const compactNav = window.matchMedia('(max-width: 63.999rem)');
// The footer already contains the back-to-top control.
const pageContent = document.querySelectorAll('.skip-link, main, footer');

const currentRoleDuration = document.getElementById('current-role-duration');
const [startYear, startMonth] = document.getElementById('current-role-start').dateTime.split('-').map(Number);
const today = new Date();
const currentMonth = today.getMonth() + 1;
// Role dates have month precision, so count both the first and current calendar months.
const workedMonths = (today.getFullYear() - startYear) * 12 + currentMonth - startMonth + 1;

if (workedMonths > 0) {
    const years = Math.floor(workedMonths / 12);
    const months = workedMonths % 12;
    const duration = [];
    if (years) duration.push(years + (years === 1 ? ' year' : ' years'));
    if (months) duration.push(months + (months === 1 ? ' month' : ' months'));
    currentRoleDuration.textContent = duration.join(' ');
}

function setMenu(open) {
    header.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navLinks.inert = compactNav.matches && !open;
    pageContent.forEach(element => { element.inert = open; });
}

function syncMenu() {
    const drawerHadFocus = navLinks.contains(document.activeElement);
    const toggleHadFocus = document.activeElement === menuToggle;
    navLinks.classList.toggle('glass', compactNav.matches);
    setMenu(false);

    if (compactNav.matches && drawerHadFocus) menuToggle.focus();
    if (!compactNav.matches && toggleHadFocus) nav.querySelector('.logo').focus();
}

syncMenu();
document.documentElement.classList.add('nav-ready');
requestAnimationFrame(() => document.documentElement.classList.add('page-ready'));
compactNav.addEventListener('change', syncMenu);

menuToggle.addEventListener('click', () => {
    const open = !header.classList.contains('menu-open');
    setMenu(open);
    if (open) navLinks.querySelector('a').focus({ preventScroll: true });
});

document.addEventListener('click', event => {
    if (!header.classList.contains('menu-open')) return;
    const link = event.target.closest('a');

    if (!nav.contains(event.target)) {
        setMenu(false);
        menuToggle.focus({ preventScroll: true });
    } else if (link) {
        setMenu(false);
    }
});

document.addEventListener('keydown', event => {
    if (!header.classList.contains('menu-open')) return;

    if (event.key === 'Escape') {
        setMenu(false);
        menuToggle.focus({ preventScroll: true });
    }

    if (event.key === 'Tab') {
        const focusable = [...nav.querySelectorAll('a, button')];
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

const sectionLinks = [...navLinks.querySelectorAll('a')];
const sections = [...document.querySelectorAll('main > section')];
let viewedSection = '';
let activeSection;

function updateScrollState() {
    const { scrollHeight, clientHeight } = document.documentElement;
    const atBottom = window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - 4;
    const current = atBottom ? 'contact' : viewedSection;

    goToTop.hidden = window.scrollY <= 300;

    if (current === activeSection) return;
    activeSection = current;
    sectionLinks.forEach(link => {
        if (link.hash === '#' + current) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

window.addEventListener('scroll', updateScrollState, { passive: true });
updateScrollState();

goToTop.addEventListener('click', () => {
    nav.querySelector('.logo').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
});

if ('IntersectionObserver' in window) {
    let sectionObserver;

    function observeActiveSection() {
        sectionObserver?.disconnect();
        const readingLine = Math.min(
            Math.ceil(nav.getBoundingClientRect().height + parseFloat(getComputedStyle(header).top) + 22),
            window.innerHeight - 1
        );

        sectionObserver = new IntersectionObserver(() => {
            const current = sections.findLast(section => section.getBoundingClientRect().top <= readingLine);
            viewedSection = current?.id || '';
            updateScrollState();
        }, { rootMargin: '-' + readingLine + 'px 0px -' + (window.innerHeight - readingLine - 1) + 'px 0px' });

        sections.forEach(section => sectionObserver.observe(section));
    }

    observeActiveSection();
    window.addEventListener('resize', observeActiveSection);

    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.06 });

        document.querySelectorAll('[data-reveal]').forEach(element => revealObserver.observe(element));
    }
}
