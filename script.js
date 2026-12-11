const sections = new Map([
    ['about', 'about'],
    ['certs', 'certs'],
    ['portfolio', 'portfolio'],
    ['contact', 'socials'],
    ['socials', 'socials'],
]);

const navLinks = document.querySelectorAll('nav a');
const terminal = document.getElementById('terminal');
const form = document.getElementById('cli-form');
const input = document.getElementById('cli-input');
const output = document.getElementById('cli-output');
const intro = document.getElementById('terminal-intro');
const introCommand = document.getElementById('typed-cmd');
const sudoLine = document.getElementById('sudo-line');
const introPassword = document.getElementById('typed-pass');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let introTimer;

document.getElementById('boot-logo').append(document.querySelector('.ascii-logo').cloneNode(true));

function playIntro() {
    if (intro.open) return;

    const command = 'sudo ./portfolio.sh';
    const password = '*'.repeat(11);
    const start = performance.now();
    const passwordStart = command.length * 42 + 130;
    const end = passwordStart + password.length * 55 + 330;

    introCommand.textContent = reducedMotion.matches ? command : '';
    introPassword.textContent = reducedMotion.matches ? password : '';
    sudoLine.hidden = !reducedMotion.matches;
    intro.showModal();
    if (reducedMotion.matches) return;

    introTimer = window.setInterval(() => {
        const elapsed = performance.now() - start;
        introCommand.textContent = command.slice(0, Math.floor(elapsed / 42));
        if (elapsed >= passwordStart) {
            sudoLine.hidden = false;
            introPassword.textContent = password.slice(0, Math.floor((elapsed - passwordStart) / 55));
        }
        if (elapsed >= end) intro.close();
    }, 30);
}

intro.addEventListener('close', () => window.clearInterval(introTimer));
if (!location.hash && !reducedMotion.matches) playIntro();

function animateOnEntry() {
    if (!('IntersectionObserver' in window)) return;
    if (reducedMotion.matches) {
        reducedMotion.addEventListener('change', animateOnEntry, { once: true });
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('entered-view');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.hero-copy, .hero-portrait, .section-heading, .work-card, .badge-card, .training-photo').forEach(element => {
        observer.observe(element);
    });
}

if (intro.open) {
    intro.addEventListener('close', animateOnEntry, { once: true });
} else {
    animateOnEntry();
}

function updateNavigation() {
    const hash = location.hash.slice(1) || 'about';
    const currentSection = hash === 'top' ? 'about' : sections.get(hash);
    navLinks.forEach(link => {
        if (link.hash === '#' + currentSection) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    if (hash === 'terminal') terminal.open = true;
}

window.addEventListener('hashchange', updateNavigation);
updateNavigation();

document.querySelector('.terminal-link').addEventListener('click', () => {
    terminal.open = true;
});

const replies = new Map([
    ['help', 'help — List commands\nwhoami — View profile\nls — List sections\ncat <section> — Go to a section\nstatus — View training focus\nboot — Replay the startup intro\nmatrix — Toggle terminal colors\nclear — Clear output\nsudo — Request administrative access'],
    ['whoami', 'Danilo Milašević | IT Student @ JU SMŠ “Mladost” | Tivat, Montenegro'],
    ['ls', 'about  certs  portfolio  contact'],
    ['status', 'Current focus: Hack The Box Academy — Certified Web Exploitation Specialist (CWES)'],
]);

function appendOutput(message, className) {
    const line = document.createElement('div');
    line.className = 'cli-line ' + className;
    line.textContent = message;
    output.append(line);
    output.scrollTop = output.scrollHeight;
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const rawInput = input.value.trim();
    if (!rawInput) return;

    input.value = '';
    appendOutput('danilo@tivat:~$ ' + rawInput, 'cli-command');

    const [command, argument] = rawInput.toLowerCase().split(/\s+/);
    switch (command) {
        case 'boot':
            playIntro();
            break;
        case 'clear':
            output.replaceChildren();
            break;
        case 'cat': {
            const section = sections.get(argument);
            if (!section) {
                appendOutput('Usage: cat about | certs | portfolio | contact', 'cli-error');
                break;
            }
            appendOutput('Opened ' + argument + '.', 'cli-success');
            const destination = document.getElementById(section);
            const heading = destination.querySelector('h1, h2');
            if (location.hash !== '#' + argument) history.pushState(null, '', '#' + argument);
            updateNavigation();
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
            destination.scrollIntoView();
            break;
        }
        case 'matrix':
            document.body.classList.toggle('matrix-mode');
            appendOutput('Terminal color mode toggled.', 'cli-success');
            break;
        case 'sudo':
            appendOutput('Permission denied: danilo is not in the sudoers file.', 'cli-error');
            break;
        default:
            if (replies.has(command)) {
                appendOutput(replies.get(command), 'cli-response');
            } else {
                appendOutput('Command not found: ' + command + '. Type help for available commands.', 'cli-error');
            }
    }
});

window.addEventListener('popstate', updateNavigation);
