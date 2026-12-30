<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/speedtest-gauge-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Speedtest Gauge Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=speedtest-gauge-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/speedtest-gauge-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/speedtest-gauge-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/speedtest-gauge-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

Your last speed test as **two dials**, next to the speed you pay for: how fast the line is right now, how it did over the last week, and a button to measure again.

![Preview](images/preview.png)

- **Download and upload** as dials; a small mark shows the speed you booked, with the share you actually get.
- **Last 7 days** as a chart, with average, maximum and minimum. Failed measurements are counted and left out of the average.
- **Ping, jitter and server**, if your integration provides them.
- **Finds upload, ping and server by itself** through the device of the download sensor.
- Any unit (kbit/s, MB/s, Gbit/s …) is converted to Mbit/s; texts in **all languages of Home Assistant**.

Works with [Speedtest.net](https://www.home-assistant.io/integrations/speedtestdotnet/), [Fast.com](https://www.home-assistant.io/integrations/fastdotcom/) and any other sensor that reports a data rate.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Speedtest Gauge Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Speedtest Gauge Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=speedtest-gauge-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/speedtest-gauge-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`speedtest-gauge-card.js`](https://github.com/matthiasnattke/speedtest-gauge-card/raw/main/speedtest-gauge-card.js) and, for languages other than English and German, [`speedtest-gauge-card-lang.js`](https://github.com/matthiasnattke/speedtest-gauge-card/raw/main/speedtest-gauge-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/speedtest-gauge-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick the download sensor of a speed test.

| Option | Description |
|---|---|
| `download` | Download sensor (required) |
| `title` | Card title (`''` hides it) |
| `compact` | `true` hides the history |
| `plan_down`, `plan_up` | Speed in your contract, in Mbit/s |
| `max` | End of the dials in Mbit/s. Without it, the card picks a fitting value |
| `button` | Button that starts a measurement. Without it, the card asks Home Assistant to update the download sensor |
| `upload`, `ping`, `jitter`, `server` | Sensors, only if the card does not find them by itself |

```yaml
type: custom:speedtest-gauge-card
download: sensor.speedtest_download
plan_down: 1000
plan_up: 500
```

> [!NOTE]
> A speed test uses a lot of data: on a fast line, one measurement can take more than 1 GB.

## Deutsch

Der letzte Speedtest als zwei Tachos, mit Vergleich zur gebuchten Geschwindigkeit, dem Verlauf der letzten sieben Tage und einer Taste zum Messen. Einrichten lässt sich alles im grafischen Editor, die Texte folgen der Sprache des Benutzers.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- The dials and the history have a text for screen readers with all values.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
