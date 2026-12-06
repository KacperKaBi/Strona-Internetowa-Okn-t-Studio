const stars = document.querySelector('[data-stars]');
if (stars) {
    const field = document.createDocumentFragment();
    for (let count = 0; count < 55; count++) {
        const star = document.createElement('span');
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.setProperty('--size', `${0.7 + Math.random() * 1.4}px`);
        star.style.animationDelay = `${-Math.random() * 5}s`;
        field.append(star);
    }
    stars.append(field);
}

const audioToggle = document.querySelector('[data-audio-toggle]');
if (audioToggle) {
    const audio = document.getElementById(audioToggle.dataset.audioToggle);
    audio.volume = 0.32;
    const syncAudio = () => {
        audioToggle.textContent = audio.paused ? 'Włącz muzykę' : 'Wyłącz muzykę';
        audioToggle.setAttribute('aria-pressed', String(!audio.paused));
    };
    audio.addEventListener('play', syncAudio);
    audio.addEventListener('pause', syncAudio);
    audioToggle.addEventListener('click', async () => {
        if (audio.paused) {
            try { await audio.play(); }
            catch { audioToggle.textContent = 'Spróbuj odtworzyć muzykę'; }
        } else {
            audio.pause();
        }
    });
}

const galleryDialog = document.querySelector('[data-gallery-dialog]');
if (galleryDialog) {
    const enlarged = galleryDialog.querySelector('img');
    document.querySelectorAll('[data-gallery] button').forEach(button => {
        button.addEventListener('click', () => {
            const image = button.querySelector('img');
            enlarged.src = image.src;
            enlarged.alt = image.alt;
            galleryDialog.showModal();
        });
    });
    galleryDialog.addEventListener('click', event => {
        if (event.target === galleryDialog) galleryDialog.close();
    });
}

const scene = document.querySelector('[data-scene]');
if (scene) {
    const pause = document.querySelector('[data-scene-pause]');
    const tabs = document.querySelectorAll('[data-scene-select]');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) {
        pause.textContent = 'Odtwórz';
        pause.setAttribute('aria-pressed', 'true');
        scene.dataset.paused = 'true';
    }
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            scene.dataset.scene = tab.dataset.sceneSelect;
            tabs.forEach(option => option.setAttribute('aria-pressed', String(option === tab)));
        });
    });
    pause.addEventListener('click', () => {
        const paused = scene.dataset.paused !== 'true';
        scene.dataset.paused = String(paused);
        if (!paused) scene.classList.add('allow-motion');
        pause.textContent = paused ? 'Wznów' : 'Wstrzymaj';
        pause.setAttribute('aria-pressed', String(paused));
    });
}

const checklist = document.querySelector('[data-bot-checklist]');
if (checklist) {
    const steps = Array.from(checklist.querySelectorAll('input'));
    const status = checklist.querySelector('[data-check-count]');
    const key = 'oknt-bot-setup';
    try {
        const saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
        steps.forEach(step => { step.checked = saved.has(step.value); });
    } catch { /* Lista działa także w przeglądarce z wyłączoną pamięcią. */ }
    const showProgress = () => {
        const finished = steps.filter(step => step.checked);
        status.textContent = `${finished.length} z ${steps.length} kroków ukończone.`;
        return finished;
    };
    showProgress();
    checklist.addEventListener('change', () => {
        const finished = showProgress();
        try { localStorage.setItem(key, JSON.stringify(finished.map(step => step.value))); }
        catch { /* Bieżące zaznaczenia pozostają widoczne. */ }
    });
}

const contact = document.querySelector('[data-contact-form]');
if (contact) {
    const output = contact.querySelector('[data-draft-output]');
    const draft = output.querySelector('textarea');
    const status = output.querySelector('[data-draft-status]');
    contact.querySelector('button[type=submit]').disabled = false;
    contact.addEventListener('submit', event => {
        event.preventDefault();
        const text = contact.elements.wiadomosc.value.trim();
        if (!text) {
            contact.elements.wiadomosc.focus();
            return;
        }
        draft.value = `Temat: ${contact.elements.temat.value}\n\n${text}`;
        output.hidden = false;
        status.textContent = 'Wklej tę wiadomość na Discordzie.';
        draft.focus();
    });
    output.querySelector('[data-copy-draft]').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(draft.value);
            status.textContent = 'Wiadomość skopiowana.';
        } catch {
            draft.focus();
            draft.select();
            status.textContent = 'Tekst jest zaznaczony. Możesz go teraz skopiować.';
        }
    });
}
