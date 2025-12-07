const OpenAI = require("openai");
async function genCode(req, decryptedPayload){
    // return { 
    //     success: true, 
    //     html: 
    //     `
    //     <!DOCTYPE html>
    //         <html lang="en">
    //         <head>
    //         <meta charset="UTF-8">
    //         <title>Cat Gallery</title>
    //         <meta name="viewport" content="width=device-width, initial-scale=1.0">
    //         <style>
    //             :root {
    //             --bg: #f7fafc;
    //             --card-bg: #fff;
    //             --accent: #ffb347;
    //             --shadow: 0 2px 12px rgba(0,0,0,0.08);
    //             --border: #eee;
    //             --text: #222;
    //             --overlay-bg: rgba(0,0,0,0.75);
    //             }

    //             body {
    //             font-family: 'Segoe UI', 'Roboto', Arial, sans-serif;
    //             background: var(--bg);
    //             color: var(--text);
    //             margin: 0;
    //             min-height: 100vh;
    //             }

    //             header {
    //             text-align: center;
    //             padding: 2rem 1rem 1rem;
    //             background: linear-gradient(90deg, #ffe3a3 0%, #ffd6e0 100%);
    //             }

    //             h1 {
    //             font-size: 2.5rem;
    //             margin: 0;
    //             letter-spacing: 2px;
    //             font-weight: 800;
    //             color: #cd6200;
    //             }

    //             .gallery-controls {
    //             display: flex;
    //             justify-content: center;
    //             gap: 1rem;
    //             margin: 1.5rem 0 1rem;
    //             flex-wrap: wrap;
    //             }

    //             .gallery-controls input[type="text"] {
    //             padding: 0.5rem 1rem;
    //             border-radius: 20px;
    //             border: 1px solid var(--border);
    //             font-size: 1rem;
    //             width: 220px;
    //             outline: none;
    //             transition: border 0.2s;
    //             }

    //             .gallery-controls input[type="text"]:focus {
    //             border: 1.5px solid var(--accent);
    //             }

    //             .gallery-controls button {
    //             background: var(--accent);
    //             border: none;
    //             border-radius: 20px;
    //             padding: 0.5rem 1.5rem;
    //             color: #fff;
    //             font-weight: 600;
    //             font-size: 1rem;
    //             cursor: pointer;
    //             transition: background 0.2s, box-shadow 0.2s;
    //             box-shadow: 0 2px 6px rgba(255,179,71,0.12);
    //             }

    //             .gallery-controls button:hover {
    //             background: #ffa600;
    //             box-shadow: 0 4px 16px rgba(255,179,71,0.16);
    //             }

    //             main {
    //             max-width: 1100px;
    //             margin: 0 auto;
    //             padding: 1rem;
    //             }

    //             .gallery {
    //             display: grid;
    //             grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    //             gap: 1.5rem;
    //             }

    //             .cat-card {
    //             background: var(--card-bg);
    //             border-radius: 16px;
    //             box-shadow: var(--shadow);
    //             overflow: hidden;
    //             display: flex;
    //             flex-direction: column;
    //             transition: transform 0.15s, box-shadow 0.15s;
    //             cursor: pointer;
    //             border: 1.5px solid transparent;
    //             }

    //             .cat-card:hover,
    //             .cat-card:focus {
    //             transform: translateY(-3px) scale(1.02);
    //             box-shadow: 0 6px 24px rgba(255,179,71,0.12);
    //             border-color: var(--accent);
    //             outline: none;
    //             }

    //             .cat-img {
    //             width: 100%;
    //             height: 200px;
    //             object-fit: cover;
    //             background: #eee url('https://media.giphy.com/media/OmK8lulOMQ9XO/giphy.gif') center/60px no-repeat;
    //             display: block;
    //             transition: filter 0.2s;
    //             }

    //             .cat-card:hover .cat-img {
    //             filter: brightness(0.95) saturate(1.1);
    //             }

    //             .cat-info {
    //             padding: 1rem 1.2rem;
    //             flex: 1;
    //             display: flex;
    //             flex-direction: column;
    //             gap: 0.2rem;
    //             }

    //             .cat-name {
    //             font-size: 1.15rem;
    //             font-weight: 700;
    //             color: #d17b00;
    //             }

    //             .cat-desc {
    //             font-size: 0.96rem;
    //             color: #555;
    //             margin-top: 0.3rem;
    //             }

    //             .no-results {
    //             text-align: center;
    //             color: #999;
    //             font-size: 1.2rem;
    //             margin-top: 2rem;
    //             }

    //             /* Modal */
    //             .modal {
    //             display: none;
    //             position: fixed;
    //             z-index: 50;
    //             left: 0;
    //             top: 0;
    //             width: 100vw;
    //             height: 100vh;
    //             background: var(--overlay-bg);
    //             align-items: center;
    //             justify-content: center;
    //             transition: background 0.2s;
    //             }

    //             .modal.active {
    //             display: flex;
    //             }

    //             .modal-content {
    //             background: var(--card-bg);
    //             border-radius: 18px;
    //             max-width: 95vw;
    //             max-height: 90vh;
    //             padding: 1.5rem 2rem 1.2rem;
    //             box-shadow: 0 12px 60px rgba(0,0,0,0.16);
    //             position: relative;
    //             display: flex;
    //             flex-direction: column;
    //             align-items: center;
    //             gap: 0.75rem;
    //             animation: popIn 0.3s;
    //             }

    //             @keyframes popIn {
    //             0% { transform: scale(0.92); opacity: 0; }
    //             100% { transform: scale(1); opacity: 1; }
    //             }

    //             .modal-img {
    //             width: 330px;
    //             max-width: 85vw;
    //             max-height: 60vh;
    //             object-fit: cover;
    //             border-radius: 12px;
    //             box-shadow: 0 2px 14px rgba(0,0,0,0.10);
    //             background: #eee url('https://media.giphy.com/media/OmK8lulOMQ9XO/giphy.gif') center/80px no-repeat;
    //             }

    //             .modal-name {
    //             font-size: 1.5rem;
    //             font-weight: 900;
    //             color: #b85c00;
    //             margin: 0.2rem 0 0;
    //             text-align: center;
    //             }

    //             .modal-desc {
    //             font-size: 1.05rem;
    //             color: #555;
    //             text-align: center;
    //             max-width: 400px;
    //             }

    //             .modal-close {
    //             position: absolute;
    //             top: 0.9rem;
    //             right: 1.2rem;
    //             background: none;
    //             border: none;
    //             font-size: 2rem;
    //             color: #888;
    //             cursor: pointer;
    //             transition: color 0.2s;
    //             z-index: 2;
    //             }

    //             .modal-close:hover {
    //             color: #e88a00;
    //             }

    //             @media (max-width: 600px) {
    //             header {
    //                 padding: 1.2rem 0.5rem 0.8rem;
    //             }
    //             h1 {
    //                 font-size: 1.6rem;
    //             }
    //             .gallery-controls {
    //                 gap: 0.5rem;
    //             }
    //             .gallery-controls input[type="text"] {
    //                 width: 120px;
    //             }
    //             .modal-content {
    //                 padding: 1rem 0.3rem 0.7rem;
    //             }
    //             }
    //         </style>
    //         </head>
    //         <body>
    //         <header>
    //             <h1>Cat Gallery</h1>
    //         </header>

    //         <div class="gallery-controls">
    //             <input type="text" id="search" placeholder="Search by name or breed..." aria-label="Search cats">
    //             <button id="refresh-btn" title="Refresh gallery" aria-label="Refresh gallery">Refresh</button>
    //         </div>

    //         <main>
    //             <div id="gallery" class="gallery" aria-live="polite"></div>
    //             <div id="no-results" class="no-results" style="display:none;">No cats found. Try a different search!</div>
    //         </main>

    //         <div id="modal" class="modal" role="dialog" aria-modal="true" tabindex="-1">
    //             <div class="modal-content" role="document">
    //             <button class="modal-close" id="modal-close" title="Close" aria-label="Close modal">&times;</button>
    //             <img id="modal-img" class="modal-img" src="" alt="Cat photo">
    //             <div class="modal-name" id="modal-name"></div>
    //             <div class="modal-desc" id="modal-desc"></div>
    //             </div>
    //         </div>

    //         <script>
    //             // Sample cat data
    //             const catData = [
    //             { name: "Luna", breed: "British Shorthair", desc: "A lovely British Shorthair, famed for her plush blue-gray fur and gentle temperament.", img: "https://cdn2.thecatapi.com/images/ozEvzdVM-.jpg" },
    //             { name: "Oliver", breed: "Maine Coon", desc: "Big, fluffy, and playful. Maine Coons are gentle giants and Oliver is no exception.", img: "https://cdn2.thecatapi.com/images/ji.jpg" },
    //             { name: "Mochi", breed: "Scottish Fold", desc: "Known for their adorable folded ears. Mochi is sweet and loves boxes.", img: "https://cdn2.thecatapi.com/images/6t.jpg" },
    //             { name: "Willow", breed: "Siamese", desc: "A talkative Siamese with striking blue eyes and a penchant for cuddles.", img: "https://cdn2.thecatapi.com/images/ai6Jps4sx.jpg" },
    //             { name: "Felix", breed: "Persian", desc: "Felix is a laid-back Persian with a magnificent coat and a regal attitude.", img: "https://cdn2.thecatapi.com/images/-tKOT0A0N.jpg" },
    //             { name: "Misty", breed: "Norwegian Forest Cat", desc: "An adventurous Norwegian Forest Cat who loves to climb and gaze out the window.", img: "https://cdn2.thecatapi.com/images/bpc.jpg" },
    //             { name: "Tiger", breed: "Bengal", desc: "Tiger has a wild, spotted coat and a love for playing in water.", img: "https://cdn2.thecatapi.com/images/O3btzLlsO.jpg" },
    //             { name: "Neko", breed: "Japanese Bobtail", desc: "Neko brings good luck and joy, just like her breed's legend.", img: "https://cdn2.thecatapi.com/images/Yu6Ufb4DX.jpg" },
    //             { name: "Socks", breed: "Tuxedo", desc: "A dapper Tuxedo cat, always ready for a formal occasion—or a nap.", img: "https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg" },
    //             { name: "Ginger", breed: "Ginger Tabby", desc: "Ginger is playful, curious, and always getting into mischief.", img: "https://cdn2.thecatapi.com/images/2r5.jpg" },
    //             { name: "Shadow", breed: "Bombay", desc: "Sleek and mysterious, Shadow is a Bombay cat with a panther-like gait.", img: "https://cdn2.thecatapi.com/images/5ru.jpg" },
    //             { name: "Cleo", breed: "Abyssinian", desc: "Cleo has a ticked golden coat and a love for high places.", img: "https://cdn2.thecatapi.com/images/0XYvRd7oD.jpg" }
    //             ];

    //             // Shuffle function
    //             function shuffle(arr) {
    //             let a = arr.slice();
    //             for (let i = a.length - 1; i > 0; i--) {
    //                 let j = Math.floor(Math.random() * (i + 1));
    //                 [a[i], a[j]] = [a[j], a[i]];
    //             }
    //             return a;
    //             }

    //             let cats = [];
    //             let filteredCats = [];
    //             const galleryEl = document.getElementById('gallery');
    //             const searchEl = document.getElementById('search');
    //             const noResultsEl = document.getElementById('no-results');
    //             const refreshBtn = document.getElementById('refresh-btn');
    //             const modal = document.getElementById('modal');
    //             const modalImg = document.getElementById('modal-img');
    //             const modalName = document.getElementById('modal-name');
    //             const modalDesc = document.getElementById('modal-desc');
    //             const modalClose = document.getElementById('modal-close');

    //             // Render gallery
    //             function renderGallery(list) {
    //             galleryEl.innerHTML = '';
    //             if (!list.length) {
    //                 galleryEl.style.display = 'none';
    //                 noResultsEl.style.display = '';
    //                 return;
    //             }
    //             noResultsEl.style.display = 'none';
    //             galleryEl.style.display = 'grid';

    //             list.forEach(cat => {
    //                 const card = document.createElement('div');
    //                 card.className = 'cat-card';
    //                 card.tabIndex = 0;
    //                 card.setAttribute('role', 'button');
    //                 card.setAttribute('aria-label', cat.name + ' - ' + cat.breed);

    //                 const img = document.createElement('img');
    //                 img.className = 'cat-img';
    //                 img.src = cat.img;
    //                 img.alt = cat.name + ', ' + cat.breed;
    //                 img.loading = 'lazy';
    //                 img.onerror = function() {
    //                 img.src = 'https://media.giphy.com/media/OmK8lulOMQ9XO/giphy.gif';
    //                 };

    //                 const info = document.createElement('div');
    //                 info.className = 'cat-info';

    //                 const name = document.createElement('div');
    //                 name.className = 'cat-name';
    //                 name.textContent = cat.name;

    //                 const breed = document.createElement('div');
    //                 breed.style.fontSize = '0.99rem';
    //                 breed.style.color = '#a05d00';
    //                 breed.textContent = cat.breed;

    //                 const desc = document.createElement('div');
    //                 desc.className = 'cat-desc';
    //                 desc.textContent = cat.desc;

    //                 info.appendChild(name);
    //                 info.appendChild(breed);
    //                 info.appendChild(desc);

    //                 card.appendChild(img);
    //                 card.appendChild(info);

    //                 // Modal open
    //                 card.addEventListener('click', () => openModal(cat));
    //                 card.addEventListener('keydown', e => {
    //                 if (e.key === 'Enter' || e.key === ' ') {
    //                     e.preventDefault();
    //                     openModal(cat);
    //                 }
    //                 });

    //                 galleryEl.appendChild(card);
    //             });
    //             }

    //             // Filter cats
    //             function filterCats(query) {
    //             query = query.trim().toLowerCase();
    //             if (!query) return cats;
    //             return cats.filter(cat =>
    //                 cat.name.toLowerCase().includes(query) ||
    //                 cat.breed.toLowerCase().includes(query)
    //             );
    //             }

    //             // Modal functions
    //             function openModal(cat) {
    //             modalImg.src = cat.img;
    //             modalImg.alt = cat.name + ', ' + cat.breed;
    //             modalName.textContent = cat.name + " (" + cat.breed + ")";
    //             modalDesc.textContent = cat.desc;
    //             modal.classList.add('active');
    //             document.body.style.overflow = 'hidden';
    //             modalClose.focus();
    //             }

    //             function closeModal() {
    //             modal.classList.remove('active');
    //             document.body.style.overflow = '';
    //             modalImg.src = '';
    //             }

    //             modalClose.addEventListener('click', closeModal);
    //             modal.addEventListener('click', e => {
    //             if (e.target === modal) closeModal();
    //             });

    //             window.addEventListener('keydown', e => {
    //             if (modal.classList.contains('active') && (e.key === 'Escape' || e.key === 'Esc')) {
    //                 closeModal();
    //             }
    //             });

    //             // Debounced search
    //             let searchTimer = null;
    //             searchEl.addEventListener('input', function() {
    //             clearTimeout(searchTimer);
    //             searchTimer = setTimeout(() => {
    //                 filteredCats = filterCats(searchEl.value);
    //                 renderGallery(filteredCats);
    //             }, 180);
    //             });

    //             // Refresh gallery
    //             refreshBtn.addEventListener('click', function() {
    //             cats = shuffle(catData);
    //             filteredCats = filterCats(searchEl.value);
    //             renderGallery(filteredCats);
    //             });

    //             // Initialize
    //             function initGallery() {
    //             cats = shuffle(catData);
    //             filteredCats = cats;
    //             renderGallery(cats);
    //             }

    //             // Focus trap for modal
    //             modal.addEventListener('keydown', function(e) {
    //             if (!modal.classList.contains('active')) return;
    //             const focusable = modal.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
    //             if (!focusable.length) return;
    //             const first = focusable[0];
    //             const last = focusable[focusable.length - 1];
    //             if (e.key === 'Tab') {
    //                 if (e.shiftKey) {
    //                 if (document.activeElement === first) {
    //                     last.focus();
    //                     e.preventDefault();
    //                 }
    //                 } else {
    //                 if (document.activeElement === last) {
    //                     first.focus();
    //                     e.preventDefault();
    //                 }
    //                 }
    //             }
    //             });

    //             // Start
    //             initGallery();
    //         </script>
    //         </body>
    //         </html>
    //     ` 
    // }; 
    const client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    });
    try {
        const { phrase } = decryptedPayload;

        if (!phrase || phrase.trim() === "") {
            throw new Error("Phrase is required");
        }

        const prompt = `
            Create a complete standalone HTML page with inline JS and CSS.
            Requirements:
            - Runnable directly in a browser
            - Include all JS and CSS inline
            - Output ONLY the HTML
            - Use completely free APIs that do not require API keys or authentication
            - Do not use emojis
            - Use madeup data for charts and graphs where needed instead of APIs
            User request: ${phrase}
        `;

        const response = await client.chat.completions.create({
        model: "gpt-4.1",
        messages: [
            { role: "system", content: "You generate production-ready HTML pages." },
            { role: "user", content: prompt }
        ],
        temperature: 0.7
        });

        const html = response.choices[0].message.content.trim();

        return { success: true, html };
    } catch (err) {
        console.error("Error generating HTML:", err.message);
        return { success: false, error: err.message };
    }
}

global.GenCode_object = {
    "versions": {
      "versionData": [{
        "*": {
          "steps":[
            {
            "config": {
              "features": {
                "multistep": false,
                "parameters": true,
                "pagination": false,
              },
              "communication": {
                "encryption":false
              },
              "verification" : {
                  "otp" : false,
                  "accessToken" : false
              }
            },
            "data": {
              "parameters": {
                "fields": 
                  [
                  ]
              },
              "apiInfo": 
                {
                  "query": {
                    "queryNature": "",
                    "queryPayload": null,
                    "database" : "projectDB"
                  },
                  "utilityFunctions": {
                    "callbackFunction": null,
                    "payloadFunction": []
                  },
                  postProcessFunction: genCode
                }
              ,
              "requestMetaData": {
                "requestMethod": "POST",
                "permission": null,
                "pagination": {
                  "pageSize": 10
                }
              }
            },
            "response": {
              "successMessage": "Code generated successfully!",
              "errorMessage": "There was an error generating the configuration."
            }
            }
            ]
        },
      }]
    }
  }
  module.exports = {GenCode_object}