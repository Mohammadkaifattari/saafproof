# SaafProof

**CodeStorm Hack Day Karachi, Task 4: Saaf Karachi**

Report a garbage pile, a volunteer cleans it, and SaafProof checks from photos whether "done" is really done.

Live: https://saafproof.karvanx.com

Demo video: https://youtu.be/kOTSPwN-tLY

> "Ho gaya" kehna aasan hai. SaafProof tasveer se saboot maangta hai.
> (Saying "done" is easy. SaafProof asks the photo for proof.)

![Five phone screens: home page, Gemini reading the report photo, the labelled heat demo, a clean-up with some garbage left, and the same place clean](docs/screens.jpg)

The photos in these screens are samples: the lane is AI generated and the garbage is drawn onto it. The answers on the slips are Gemini's own.

The app is made for a phone and works in simple Roman Urdu and English, with a button on every page to change the language. The reasons that Gemini writes stay in Roman Urdu, and the English version says so. The home page opens with a short scroll story: a clean lane fills with sewer water, and then someone says it was cleaned.

## What it does

| Official requirement | Where |
| --- | --- |
| Report a garbage pile with a photo and location | `/report` |
| Volunteers claim a clean-up and mark it done | `/piles` and `/pile/[id]` |
| Heat warning with nearby water and shade | `/garmi`, and again before a claim |
| Bonus: Gemini spots what can be recycled | inside the report step |

**Our own idea: two voices on one slip.** To mark a clean-up done, the volunteer takes a new photo. Gemini compares it with the report photo. The slip then shows both sides: "Madadgar kehta hai: ho gaya" (the volunteer says it is done) and "Gali kehti hai: thora kachra baqi" (the street says some garbage is left). If anything is left, the place goes back on the list with exactly what remains, and earlier attempts stay in its history.

## Choices we made

- **Safety is decided on the server.** Volunteers only get ordinary dry garbage. Sewage, sludge, medical waste, animal remains, burning waste, sharp objects and open manholes go to the authority, with a ready WhatsApp message or a call to 1334. Gemini can add a hazard, never remove one.
- **Only one person gets a clean-up.** The claim is a single atomic database step, so two people pressing together cannot both win. It frees itself after 24 hours.
- **The browser cannot claim that the AI agreed.** The server reads Gemini's answer from its own store.
- **No invented answers.** If Gemini is busy, the volunteer marks the result by hand and it is labelled "AI jaanch nahi hui" (not checked by AI). If the connection drops while Gemini answers, the app asks once more and gets the saved answer. If the weather cannot be loaded, the page says so instead of looking safe. The 43 degree heat demo is always labelled.
- **Private photos.** Photos are shrunk in the browser, which also removes hidden GPS data, and open only through links signed by our server. IP addresses and browser tokens are stored only as keyed hashes.

## Known limits

- Gemini can be wrong. A person can always add a problem that it missed.
- We found only 10 usable drinking water points for all of Karachi in OpenStreetMap. The app shows nothing further than 2 kilometres and says to carry water when there is none. Nearby mosques are listed as places that may have water. Nobody has checked the current state of any of these places.
- There is no login. A clean-up belongs to the browser that claimed it.

## Run it

You need Node.js 24, a MongoDB database, a Cloudinary account and a Gemini API key.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

`npm run misaali` puts three sample reports on the list, one for each state, always labelled "Namoona" (sample). Running it again resets the same three. The garbage in their photos is drawn onto an AI generated lane.

The app asks `gemini-3.5-flash-lite` and `gemini-3.5-flash` first, because they answer in seconds. `GEMINI_MODEL` names the models after them: one, or several with commas between them. When a model is slow, fails or has used up its free quota, the next one is asked too, and the first usable answer wins. `/api/health` lists the names of any settings that are absent.

## Built with

- **AI in the app:** Google Gemini through `@google/genai`
- **AI coding tool:** Claude Code
- **Demo video:** the screens are the real app. The narrator is an AI voice
- **Data:** [Open-Meteo](https://open-meteo.com) for the weather, [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors for the map and for water points, mosques and shade
- **Scroll story:** the scroll-craft skill for Claude Code. Its engine is in `vendor/scrollcraft.js`, unchanged
- **Libraries:** Next.js, React, TypeScript, Mongoose, Zod, Cloudinary, Leaflet, Overpass font through Fontsource, Anton and Noto Nastaliq Urdu fonts through next/font
- **Hosting:** Vercel, MongoDB Atlas, Cloudinary

## What was made when

The app was built during the event. Research, the design reference, the sample photos and the prompt for comparing photos (`system-prompt.txt`) were prepared earlier. **The sample photos (`public/samples`) are AI generated** and do not show a real place. They are labelled "Namoone ki tasveer, AI se bani" on screen. The one real photo is in About Us: it is Muhammad Kaif's own photo of a street in their area.
