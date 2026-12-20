// Prüft, ob die Icon-Schrift (Font Awesome) geladen werden konnte.
// Falls nicht (z.B. Schriftdatei fehlt oder ist beim Upload beschädigt worden), bekommt <html> die
// Klasse "no-fa" – main.css zeigt dann Emojis statt der unsichtbaren Icons an.
(function () {
    if (!document.fonts || !document.fonts.load) return;

    function faGeladen() {
        for (const face of document.fonts) {
            if (face.family.replace(/["']/g, '') === 'Font Awesome 6 Free'
                && String(face.weight) === '900' && face.status === 'loaded') {
                return true;
            }
        }
        return false;
    }

    document.fonts.load('900 1em "Font Awesome 6 Free"')
        .catch(() => {})
        .then(() => {
            if (!faGeladen()) document.documentElement.classList.add('no-fa');
        });
})();
