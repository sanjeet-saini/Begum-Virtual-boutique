<p align="center"><img src="img/logo.webp" alt="Begum logo" width="180"></p>

# Begum: virtual boutique

**Live:** https://sanjeet-saini.github.io/Begum-Virtual-boutique/

Ek fashion dukaan jisme aap room-room ghoomte ho. Dresses rail par latki hain aur asli kapde jaisi hilti hain, price tags jhoolte hain, aur "Add to bag" dabane par product udkar shopping bag me girta hai.

Sab kuch photos aur JavaScript se bana hai. Koi framework ya build step nahi hai.

> **Ye demo hai.** Checkout me asli payment ya order nahi hota. Naam, daam, size chart aur sales report ka data sample hai.

---

## Kaise chalayein

> `index.html` par seedha double-click karne se website **nahi chalegi**. Browser is tarah JavaScript modules aur photos load nahi karne deta. Neeche ka koi ek tareeka use karo.

### Tareeka 1: VS Code + Live Server (sabse aasaan)

1. VS Code me **File > Open Folder** se `Begum` folder kholo.
2. Extensions me **Live Server** (Ritwick Dey) install karo.
3. `index.html` par right-click karke **Open with Live Server** dabao.

### Tareeka 2: Terminal (Node.js chahiye)

```bash
npm start
```

Terminal me jo link aaye (aam taur par `http://localhost:3000`), use browser me kholo.

Internet chalu rakhna, kyunki Three.js aur fonts online se aate hain.

---

## Features

**Boutique**
- 4 rooms, 16 products: Christmas (3), Bags (5), New Year (3), Shoes (5)
- Swipe, arrow buttons ya keyboard ke left/right se camera side me slide hota hai
- Mouse ya ungli pherne par kapde aur tags hilte hain

**Product**
- Product aage aata hai, peeche ka room blur ho jaata hai
- Dress ke size XS se XL, shoes ke 36 se 40. Size chune bina button band rehta hai
- Size guide: cm/inch chart, "Find my size", naapne ka tareeka
- "On model" photo (abhi sirf red gown) aur fabric detail zoom

**Kharidaari**
- Shopping bag neeche se aata hai, product usme girta hai, cart par number badhta hai
- Shop page: search, category filter, price sort, "On model" checkbox
- Cart, delivery, payment choice aur order summary (demo)

**Menu**
- English, Hindi, Arabic
- Night mode
- Sales report: 7/14/30 din, channel filter, top products, CSV export

---

## Folder me kya hai

```
Begum/
├── index.html              page ka dhaancha
├── css/style.css           rang, layout, buttons
├── js/
│   ├── data.js             dukaan ka naam, rooms, products, daam, bhasha  <- zyada badlaav yahin
│   ├── scene.js            camera, room slide, product aage laana, shopping bag
│   ├── cloth.js            kapde ki physics
│   ├── soft.js             WebGL na ho to 2D canvas wala tareeka
│   ├── ui.js               product panel, cart, checkout, shop page, menu
│   └── report.js           sales report
├── favicon.ico             browser tab ka icon
├── img/                    website me use hone wali photos (background hata hua)
├── originals/              asli photos (sirf PC par, GitHub par nahi)
├── tools/prepare_photos.py originals/ se img/ banane wala script (sirf PC par)
└── package.json            npm start ke liye
```

---

## Ye bani kaise hai

### 1. Photos
Room, dress, bag aur shoes ki photos AI image tool se bani hain. Products plain grey background par hain, taaki background saaf hat sake.

### 2. Background hatana
`tools/prepare_photos.py` (Python + OpenCV):
- photo ke kinaron se grey rang seekhta hai
- us rang ko hata deta hai, straps ke beech ki khaali jagah se bhi
- kinare smooth karke transparent WebP banata hai

New Year room ki photo me rail ki jagah shelves thi. Script shelves hata kar parda poora karta hai aur Christmas room ki rail wahan laga deta hai.

### 3. Kapde ki physics (`js/cloth.js`)
Har dress ki photo ek jaali par chipki hai: 30 x 46 = 1,380 points. Har second 60 baar:
1. har point apni purani raftaar se aage badhta hai (**Verlet integration**)
2. hawa aur ungli use dhakelti hain
3. ek halki spring use uski asli jagah ki taraf kheenchti hai. Upar mazboot, neeche dheeli
4. padosi points ek doosre se doori banaye rakhte hain

Hanger wala hissa pakka hai, isliye dress upar se tiki rehti hai aur neeche se lehrati hai. Kapda mudne par roshni bhi badalti hai.

### 4. Tags, camera aur bag (`js/scene.js`)
- **Price tag:** dhaage se latka pendulum, gravity ke saath
- **Room slide aur product aage aana:** spring physics
- **Shopping bag:** photo do parts me kati hai, peeche ka aur aage ka. Product dono ke beech girta hai, isliye andar jaata dikhta hai

### 5. Do tarah ki drawing
- **WebGL (Three.js 0.170):** aam taur par yahi chalta hai
- **2D canvas (`js/soft.js`):** WebGL band ho to website khud is par aa jaati hai. Physics wahi rehti hai

---

## Apne hisaab se badalna

**Dukaan ka naam:** `js/data.js` me `BRAND` badlo. Deewar, tags aur shopping bag par apne aap aa jayega. Browser tab aur loading screen ke liye `index.html` me bhi "Begum" badlo.

**Daam ya product ka naam:** `js/data.js` ki `PRODUCTS` list me `price` ya `name` badlo.

**Naya product jodna:**
1. Transparent background wali photo `img/` me rakho, jaise `img/silver.webp`
2. `PRODUCTS` me kisi milti-julti line ko copy karke badlo:

| Field | Matlab |
|---|---|
| `id` | alag naam, kisi aur product ka na ho |
| `room` | 0 Christmas, 1 Bags, 2 New Year, 3 Shoes |
| `kind` | `dress` (kapda lehrayega) ya `bag` (bag aur shoes) |
| `img` | photo ka naam, bina `.webp` ke |
| `at` | room ki photo (941 x 1672) me jagah. Dress ke liye hook ka upari sira, bag ke liye tala |
| `h` | unchai, pixel me |
| `hook` | photo ki chaudai me hook kahan hai, 0 se 1 |
| `pin` | dress ka kitna upari hissa (hanger) hile nahi |
| `loose` | 1 se zyada ho to kapda zyada lehrata hai |
| `tag` | price tag photo me kahan lage, `[x, y]` 0 se 1 |
| `tagK` | price tag ka size. Chhoti cheez ke liye 1 se kam, jaise 0.62 |
| `sizes` | alag size list, jaise shoes ke liye |
| `model` | "On model" photo ka naam (zaroori nahi) |

**Photos dobara banana:**
```bash
pip install opencv-python numpy
python tools/prepare_photos.py
```

---

## GitHub par publish karna

1. github.com par nayi **public** repository banao, jaise `begum-boutique`. README add mat karna, wo pehle se hai.
2. VS Code ke terminal me, `USERNAME` ki jagah apna naam likhkar:

```bash
git init
git add .
git commit -m "Begum virtual boutique"
git branch -M main
git remote add origin https://github.com/USERNAME/begum-boutique.git
git push -u origin main
```

3. GitHub par repository ke **Settings > Pages** kholo. **Source** me *Deploy from a branch*, branch `main`, folder `/ (root)` chuno aur Save dabao.
4. Thodi der me website yahan milegi: `https://USERNAME.github.io/begum-boutique/`

---

## Abhi kya baaki hai

- Asli order lena (WhatsApp ya payment gateway)
- Baaki products ki "On model" photos
- Asli daam aur size chart

**Naam ke baare me:** "Begum Pret" naam ka ek Indian designer label pehle se hai. Asli dukaan ke liye ye naam lene se pehle trademark check karwa lena.

## Credits

- [Three.js](https://threejs.org) (MIT license)
- Fonts: Rozha One, Anek Latin, Anek Devanagari, Alexandria (Google Fonts)
- Product aur room photos: AI se bani
- Code: Claude ki madad se bana
