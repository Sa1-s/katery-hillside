# Katery, Coonoor: 1.22 acres

One-page website for 1.22 acres of land at Katery, Coonoor, in English, Hindi and Tamil. Plain HTML, CSS and JavaScript, with no build step.

## Before you share it

Check `js/config.js`:

- `whatsapp` and `phone`: where visit requests and calls go
- `contactName`: who buyers will speak to (optional)
- `mapUrl`: replace the general Katery search with a Google Maps link to the exact spot

## See it on your computer

```
python -m http.server 8000
```

Then open http://localhost:8000. To open in a language directly, add `?lang=hi` or `?lang=ta`.

## Where things are

| To change | Edit |
| --- | --- |
| Contact, price per cent, size used by the calculator | `js/config.js` |
| English page text | `index.html` |
| Hindi and Tamil text, photo captions | `js/i18n.js` |
| Colours and layout | `css/style.css` |
| Scroll effects, price squares and form | `js/main.js` |
| Photos, drone film, scroll frames | `media/` |

If the price or area changes, also update the written figures in `index.html` and `js/i18n.js`.

## Live site

https://sa1-s.github.io/katery-hillside/

GitHub Pages serves the `main` branch from the root folder. Every push to `main` updates the live site in a minute or two. There is no build step.

English uses Times New Roman from the visitor's device, with Tinos as the matching fallback. Hindi and Tamil use Tiro. Tinos and Tiro are free to use under open licences.
