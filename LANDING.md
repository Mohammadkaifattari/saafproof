# Home page

Pehle kahani, phir landing, phir About Us. scroll-craft skill se. Interview, fingerprint gate, nayi tasveer aur video nahi.

## Hissa 1: Kahani (kul 4 se 5 screen)
Ek hi ruki hui poori screen. `saaf.jpg` aur `gali-pani.jpg` ek dusre ke bilkul upar, dono chaukor, same size, same object-position. Dono ka angle ek hai, is liye sirf `gali-pani.jpg` ki opacity badalne se gali pani se bharti dikhegi.

1. Saaf gali: "Azan ho gayi. Aap namaz ke liye nikle."
2. Scroll par gali pani se bhar jaye: "Aur gali ka ye haal hai."
3. Tasveer dheere se gutter ke dhakkan ki taraf qareeb aaye (transform-origin 47% 70%, scale 1 se 1.25). Sab se ahem lamha, is ko sab se zyada jagah: "Pair rakhein to cheentay. Ruk jayein to jamaat nikal jaye."
4. Screen saada petrol rang ho jaye: "Phir suna: safai ho gayi. Kya waqai?"

Pehli screen se hi upar logo aur "Seedha app kholein" button. Chhota label: "Misaali tasveer, AI se bani".

## Hissa 2: Landing
- Hero: `saaf.jpg`, logo ki jaali band ho kar green ho, bara text "Safai hui? Saboot dekhein.", button "Kachra dikhayein" aur "Safai mein madad karein".
- Kaise kaam karta hai, 3 qadam: Kachre ki photo aur jagah dein. Madadgar safai kare aur nayi photo lagaye. App dono photos mila kar bataye: saaf ho gaya, ya thora kaam baqi.
- Garmi: ek line aur "Garmi aur pani" page ka button.

## Hissa 3: About Us
- Heading: "Ye app kyun banayi"
- Text: "Main Muhammad Kaif hoon, Karachi ka Software Engineer. Namaz ke liye nikalta hoon to raste mein aksar yehi haal milta hai. Hamare ilaqe mein ye masla aam hai. Is liye SaafProof banayi: safai ka sirf daawa na ho, saboot bhi ho."
- Saath `meri-gali.jpg`, zyada se zyada 240px chauri, neeche likha ho "Asli tasveer, meri gali". Isay kahin aur ya bara nahi lagana.

## Qawaid
- Rang, font, logo ARCHITECTURE.md wale. Gradient, glow, "scroll karein" ka nishan, 01/06 ginti nahi.
- Kahani ki har screen par ek hi baat, text tasveer par saaf parha jaye.
- Sirf transform aur opacity animate. Reduced motion mein kahani baghair harkat ke dikhe.
- 390px pehle, phir desktop. Neeche wale tabs hamesha chalein. Baqi pages ko haath nahi lagana.
- Waqt zyada se zyada 40 minute. Theek na chale to purana saada home page wapas.
- README: scroll-craft ka naam, misaali tasveerein AI ki hain, gali ki tasveer meri apni hai.
