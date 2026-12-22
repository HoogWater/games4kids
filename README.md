# Spelletjes

Een app met spelletjes voor kinderen van 3 en 5, voor iPad en iPhone vanaf iOS 12. Werkt zonder internet, dus ook in de auto.

Nu erin, 17 spelletjes:

| Spel | Wat doe je |
| --- | --- |
| Puzzel, Memory, Tekenen | Ook met eigen foto's |
| Ballonnen | Knallen: allemaal, op kleur of alleen de grote |
| Waar is de… | Luister en tik het goede dier aan |
| Schaduwen, Garage | Sleep naar de juiste vorm of kleur |
| Doolhof | Rij de auto naar huis, elke keer een nieuw doolhof |
| Stippen | Van 1 naar 9 tot 16 |
| Hoort niet bij | Welke van de vier is anders? |
| Verschillen | Zoek er 3, 5 of 7 op steeds nieuwe prenten |
| Letters | Hoofdletters en eigen namen overtrekken |
| Autobingo | Tik aan wat je buiten ziet; de kaart blijft bewaard |
| Muziek | Xylofoon en trommels, met opnemen |
| Vier op een rij | Samen of tegen de app |
| Wie is dit? | Een foto komt luikje voor luikje tevoorschijn |
| Gek gezicht | Hoeden, brillen en snorren op een foto |

Namen voor Letters vul je in op de ouderpagina. Ze blijven op het apparaat.

## Online zetten (één keer)

1. Ga in deze repo naar **Settings > Pages** en kies bij **Source** voor **GitHub Actions**.
2. Zet de code op `main`. Na een minuut of twee staat de app op <https://hoogwater.github.io/games4kids/>.

Daarna gaat elke wijziging op `main` vanzelf online.

## Op een iPad of iPhone zetten

1. Open het adres hierboven in **Safari**.
2. Tik op **Deel** en kies **Zet op beginscherm**.
3. Open de app via het nieuwe **icoon**, met wifi aan. Het icoon heeft een eigen opslag, los van Safari.
4. Tik op het slotje rechtsonder en los de som op. Staat daar **Ja** bij *Klaar voor onderweg?*, dan werkt alles offline.
5. Voeg op dezelfde pagina foto's toe.

Controleer stap 4 voor een lange rit nog eens: iOS kan opgeslagen gegevens wissen als het apparaat vol raakt. Ook toegevoegde foto's en tekeningen kunnen dan verdwijnen. De originele foto's in de Foto's-app blijven staan.

Hoor je niets? Kijk of het apparaat op stil staat.

## Een spelletje toevoegen

1. Kopieer de map `app/spelletjes/_sjabloon` naar bijvoorbeeld `app/spelletjes/ballonnen`.
2. Pas `spel.json` aan: naam, kleur van het bord, volgorde in het menu en de uitleg voor de i-knop. `uitleg` is een lijst korte zinnen die ook voorgelezen worden; begin een zin met bijvoorbeeld `[oog]` om dat icoon ervoor te zetten. `tip` is voor ouders.
3. Teken een `icoon.svg` (vierkant).
4. Maak het spel in `index.html`.

Het menu en de offline-opslag vinden de nieuwe map vanzelf. Plaatjes en geluiden mogen gewoon in dezelfde map.

Lokaal bekijken, met Node 18 of nieuwer en zonder extra pakketten:

```
node gereedschap/bouw.js --bekijk
```

### Bouwstenen uit `Kit`

| Wat | Hoe |
| --- | --- |
| Confetti, muziek en "nog een keer" | `Kit.feest(opnieuw)` |
| Geluidjes | `Kit.geluid.goed()`, `.mis()`, `.tik()`, `.toon(hz, na, duur)` |
| Een woord uitspreken | `Kit.zeg('koe')` |
| Slepen, ook met meer vingers | `Kit.slepen(el, { begin, beweeg, einde })` |
| Plaatje laten kiezen (foto's en platen) | `Kit.toonPlaten(el, (src) => { })` |
| Alle eigen foto's | `Kit.album.lijst('foto')` |
| Knop met icoon | `Kit.knop('rond groen', 'Label', Kit.icoon('vink'), bijTik)` |
| Beginscherm met grote tegels en terugknop | `Kit.keuzes(tegels, bijTerug)` |
| Bolletjes voor de voortgang | `const vul = Kit.voortgang(8); vul(3)` |
| Dingen naar een doel slepen | `Kit.sleepspel(veld, dingen, doelen, bijRaak)` |
| Vakjes netjes verdelen | `Kit.raster(aantal, b, h, max)` |
| Kant-en-klare plaatjes met naam | `Kit.dingen`, `Kit.ding('koe')` |
| Iets onthouden | `Kit.onthoud('mijnspel', waarde)` |
| Lijst door elkaar | `Kit.schud(lijst)` |

### Let op iOS 12

Oude Safari-versies kennen veel nieuwe code niet, zoals `?.`, `??`, Pointer Events, `gap` in een flexbox en `aspect-ratio`. De bouwstap stopt met een melding als hij zoiets vindt. Hij kent niet alles, dus probeer een nieuw spel altijd op het oudste apparaat.

## Privacy

Foto's en tekeningen blijven op het apparaat en worden nergens heen gestuurd. Deze repo is openbaar: zet er dus geen foto's of namen van de kinderen in. Tekenen bewaart de laatste 60 tekeningen.
