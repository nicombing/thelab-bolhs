/* Grade 2 Personal Interactive Worksheet — Starter Content Pack */

window.G2_DATA = {
  defaultProfile: {
    studentName: "Hize",
    mascot: "explorer",
    greetingNote:
      "Check off your daily Routines, try a fun interactive Task, and build your step-by-step Projects. Every little step earns bright stars!"
  },

  mascots: {
    explorer: {
      name: "Hizekiya Eklam",
      tip: "Abang Hize anak baik, Papai dan Mamai mau abang menjadi anak yang hebat. Ayuk bentuk karaktermu dengan memulai kebiasaan yang baik",
      svg: `
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <!-- Colorful Up-style balloons floating behind -->
          <line x1="17" y1="26" x2="26" y2="48" stroke="#94a3b8" stroke-width="1.4"/>
          <line x1="63" y1="24" x2="54" y2="48" stroke="#94a3b8" stroke-width="1.4"/>
          <line x1="25" y1="18" x2="31" y2="44" stroke="#94a3b8" stroke-width="1.2"/>
          <circle cx="16" cy="20" r="8" fill="#fda4af"/>
          <circle cx="25" cy="13" r="6.5" fill="#7dd3fc"/>
          <circle cx="64" cy="18" r="8" fill="#fcd34d"/>
          <circle cx="56" cy="12" r="6" fill="#86efac"/>

          <!-- Shoulders & Explorer Shirt + Yellow Scout Neckerchief -->
          <path d="M18 72 C20 57 30 53 40 53 C50 53 60 57 62 72 Z" fill="#38bdf8"/>
          <path d="M30 54 L40 66 L50 54 Z" fill="#fbbf24" stroke="#d97706" stroke-width="1.5" stroke-linejoin="round"/>
          <circle cx="40" cy="60" r="3" fill="#f97316"/>

          <!-- Neck & Warm Cheerful Face (Jumbo / Up Boy Adventurer) -->
          <rect x="36" y="48" width="8" height="8" rx="3" fill="#f3be92"/>
          <circle cx="22" cy="40" r="4.5" fill="#f3be92"/>
          <circle cx="58" cy="40" r="4.5" fill="#f3be92"/>
          <circle cx="40" cy="39" r="18" fill="#f9cda6"/>

          <!-- Soft Curly Dark Hair Tufts -->
          <circle cx="24" cy="31" r="5" fill="#292524"/>
          <circle cx="56" cy="31" r="5" fill="#292524"/>
          <path d="M23 30 C26 20 54 20 57 30" fill="#292524"/>

          <!-- Adventure Explorer Cap -->
          <path d="M22 29 C23 16 57 16 58 29 Z" fill="#f59e0b"/>
          <ellipse cx="40" cy="29" rx="20" ry="4" fill="#d97706"/>
          <circle cx="40" cy="22.5" r="3.5" fill="#fef08a"/>

          <!-- Happy Eyes, Rosy Cheeks & Big Smile -->
          <circle cx="33" cy="38" r="2.7" fill="#1e293b"/>
          <circle cx="47" cy="38" r="2.7" fill="#1e293b"/>
          <circle cx="34" cy="37.2" r="0.9" fill="#ffffff"/>
          <circle cx="48" cy="37.2" r="0.9" fill="#ffffff"/>
          <ellipse cx="28" cy="43" rx="3.4" ry="2" fill="#fca5a5" opacity="0.75"/>
          <ellipse cx="52" cy="43" rx="3.4" ry="2" fill="#fca5a5" opacity="0.75"/>
          <path d="M33.5 45 Q40 51.5 46.5 45" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        </svg>
      `
    },
    fox: {
      name: "Finn the Curious Fox",
      tip: "Let's explore together! Small steps every day make big, awesome discoveries.",
      svg: `
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path d="M18 22 L28 12 L34 26 Z" fill="#ea580c"/>
          <path d="M62 22 L52 12 L46 26 Z" fill="#ea580c"/>
          <circle cx="40" cy="44" r="23" fill="#f97316"/>
          <path d="M19 46 Q40 36 61 46 Q54 66 40 67 Q26 66 19 46 Z" fill="#fff7ed"/>
          <circle cx="31" cy="40" r="3.5" fill="#1f2937"/>
          <circle cx="49" cy="40" r="3.5" fill="#1f2937"/>
          <circle cx="40" cy="49" r="4" fill="#1f2937"/>
        </svg>
      `
    },
    bunny: {
      name: "Sunny the Happy Bunny",
      tip: "Hop right in! Check off a morning habit or pick a story task to earn shiny stars.",
      svg: `
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="30" cy="20" rx="6" ry="15" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
          <ellipse cx="50" cy="20" rx="6" ry="15" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
          <circle cx="40" cy="47" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2.2"/>
          <circle cx="32" cy="44" r="3.4" fill="#1f2937"/>
          <circle cx="48" cy="44" r="3.4" fill="#1f2937"/>
          <ellipse cx="40" cy="51" rx="4" ry="3" fill="#fb7185"/>
          <path d="M35 56 Q40 60 45 56" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
      `
    },
    rocket: {
      name: "Zoom the Learning Rocket",
      tip: "3, 2, 1, Blast Off! Every finished habit and task powers up your star engine.",
      svg: `
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path d="M40 10 C52 22 54 42 50 56 H30 C26 42 28 22 40 10 Z" fill="#0f766e"/>
          <circle cx="40" cy="34" r="8" fill="#ccfbf1" stroke="#ffffff" stroke-width="2.5"/>
          <path d="M30 46 L18 58 L28 58 Z" fill="#f59e0b"/>
          <path d="M50 46 L62 58 L52 58 Z" fill="#f59e0b"/>
          <path d="M34 56 L40 70 L46 56 Z" fill="#fbbf24"/>
        </svg>
      `
    }
  },

  moods: [
    { id: "happy", label: "Happy & Bright" },
    { id: "proud", label: "Proud of Myself" },
    { id: "curious", label: "Super Curious" },
    { id: "calm", label: "Calm & Ready" },
    { id: "tired", label: "A Little Sleepy" }
  ],

  stamps: [
    "Super Star!",
    "Awesome Effort!",
    "Creative Thinker!",
    "Neat & Careful!",
    "Proud of You!"
  ],

  routineGroups: [
    { id: "morning", title: "Morning Ready", badge: "Start Bright" },
    { id: "learning", title: "Learning & Reading", badge: "Grow My Brain" },
    { id: "evening", title: "Evening Wind-Down", badge: "Rest Well" }
  ],

  defaultRoutines: [
    { id: "r-teras", group: "morning", title: "Membersihkan teras", active: true },
    { id: "r-bed", group: "morning", title: "Merapikan tempat Tidur", active: true },
    { id: "r-eggs", group: "morning", title: "Memanen Telur Ayam dan mencatat di app", active: true },
    { id: "r-guitar", group: "learning", title: "Learn Guitar for 30 minutes", active: true },
    { id: "r-read-write", group: "learning", title: "Read a book for 30 minutes or write a story at least 2 pages.", active: true },
    { id: "r-taekwondo", group: "learning", title: "Practice Taekwondo Poomsae", active: true },
    { id: "r-tidy-rooms", group: "evening", title: "Merapikan kamar dan ruang tengah", active: true },
    { id: "r-journal", group: "evening", title: "Menulis Journal", active: true }
  ],

  tasks: [
    {
      id: "task-1",
      number: 1,
      title: "How a Tiny Seed Wakes Up",
      subject: "Reading & Nature",
      readTime: "3 min read",
      teaser: "Follow a little bean seed as sunlight and water help it grow roots, a stem, and green leaves!",
      iconSvg: `
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 50h40"/>
          <path d="M32 50V26"/>
          <path d="M32 36c-8 0-12-5-12-11 6 0 12 4 12 11Z"/>
          <path d="M32 31c8 0 12-5 12-11-6 0-12 4-12 11Z"/>
          <circle cx="50" cy="14" r="5"/>
        </svg>
      `,
      sections: [
        {
          heading: "1. A Sleepy Little Seed",
          paragraphs: [
            "Deep inside the soft brown {{soil}}, a tiny bean seed is taking a nap. Inside the seed is a baby plant waiting for the right time to wake up.",
            "A seed needs two special helpers first: cool {{water}} and gentle {{warmth}}. When rain soaks into the soil, the seed coat gets soft and cracks open!"
          ]
        },
        {
          heading: "2. Roots Go Down, Stem Goes Up",
          paragraphs: [
            "First, little white {{roots}} push down into the dirt. Roots hold the plant steady and drink water like tiny straws.",
            "Next, a green {{stem}} stretches up toward the sky to find bright {{sunlight}}. Now the baby plant is called a {{seedling}}!"
          ],
          factBox: {
            title: "Fun Nature Clue!",
            text: "Green leaves are like tiny kitchens. They use sunlight, air, and water to cook food for the whole plant!"
          }
        }
      ],
      glossary: {
        soil: { pos: "noun", def: "The soft brown earth or dirt where plants grow.", ex: "We planted three bean seeds in the soil." },
        water: { pos: "noun", def: "A clear liquid that living things drink to stay healthy.", ex: "Plants drink water through their roots." },
        warmth: { pos: "noun", def: "Gentle, cozy heat from the sun.", ex: "Seeds need water and warmth to wake up." },
        roots: { pos: "noun", def: "The underground parts of a plant that drink water and hold it in place.", ex: "Strong roots keep a tall tree from falling." },
        stem: { pos: "noun", def: "The tall green stalk that carries water up to the leaves.", ex: "The stem grew taller every sunny day." },
        sunlight: { pos: "noun", def: "Bright light that shines down from the sun.", ex: "Green leaves love sunlight." },
        seedling: { pos: "noun", def: "A brand-new baby plant that just sprouted from a seed.", ex: "Our little seedling now has two green leaves!" }
      },
      tipBox: {
        title: "Grade 2 Sentence Helper",
        tip: "Use sequence words like First, Next, and Then to tell the story of how something grows!",
        example: "First, the seed drinks water. Next, roots grow down. Then, a green stem reaches for the sun."
      },
      warmup: [
        {
          question: "What two helpers wake up a sleeping seed in the soil?",
          options: [
            "Water and gentle warmth",
            "Snow and ice cream",
            "Loud music and toys",
            "Darkness and plastic"
          ],
          correctIndex: 0,
          explanation: "Yes! Water softens the seed coat and warmth helps the baby plant start growing."
        },
        {
          question: "Which part of a plant grows DOWN into the soil like tiny drinking straws?",
          options: [
            "Flowers",
            "Roots",
            "Clouds",
            "Bees"
          ],
          correctIndex: 1,
          explanation: "Great job! Roots grow downward to drink water and hold the plant steady."
        },
        {
          question: "What do we call a baby plant that has just sprouted?",
          options: [
            "A pebble",
            "A nest",
            "A seedling",
            "A shell"
          ],
          correctIndex: 2,
          explanation: "Spot on! A young plant that just grew from a seed is called a seedling."
        }
      ],
      activity: {
        type: "fill",
        title: "Word Bank Fill-In Game",
        instruction: "Tap a word from the green Word Bank, then tap the matching blank box!",
        bank: ["roots", "sunlight", "seedling", "soil"],
        items: [
          { before: "1. A tiny seed sleeps inside the brown ", answer: "soil", after: "." },
          { before: "2. The ", answer: "roots", after: " drink water underground." },
          { before: "3. Green leaves stretch up to catch ", answer: "sunlight", after: "." },
          { before: "4. A baby plant with its first leaves is a ", answer: "seedling", after: "." }
        ]
      },
      prompt: "Imagine you planted a magic sunflower seed in a pot on your windowsill. Write 2 to 3 sentences telling how you will care for it and what will grow first!",
      outline: [
        "Tell what you will give your seed (water, soil, sunlight).",
        "Tell which part grows first (roots or stem).",
        "Tell how your plant will look when it grows big!"
      ],
      starters: [
        "First, I will put my seed in soft soil and give it...",
        "Next, little roots will grow down and...",
        "Then, my happy seedling will grow..."
      ],
      powerWords: ["seed", "soil", "water", "roots", "stem", "sunlight", "seedling", "first", "next"]
    },

    {
      id: "task-2",
      number: 2,
      title: "Around My Cozy Home",
      subject: "English & Sentences",
      readTime: "3 min read",
      teaser: "Explore how homes keep families safe and dry, and practice using handy place words like in, on, and under!",
      iconSvg: `
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M10 30L32 12l22 18"/>
          <path d="M16 26v26h32V26"/>
          <rect x="27" y="36" width="10" height="16"/>
          <rect x="20" y="30" width="6" height="6"/>
        </svg>
      `,
      sections: [
        {
          heading: "1. Why Every Family Needs a Shelter",
          paragraphs: [
            "A home is a special {{shelter}} that keeps us {{safe}} and dry. When heavy rain splashes outside, a strong {{roof}} keeps our heads cozy and dry.",
            "Homes around the world look different! In snowy places, thick walls keep warm air {{inside}}. In rainy tropical places, steep roofs let rainwater slide off fast."
          ]
        },
        {
          heading: "2. Finding Things With Place Words",
          paragraphs: [
            "Inside our home, we use small helper words to tell where things are! A storybook sits {{on}} the desk, cozy slippers rest {{under}} the bed, and clean cups stay {{in}} the cupboard.",
            "When we keep our rooms tidy, it is easy to find our favorite books and toys whenever we want to play or read."
          ],
          factBox: {
            title: "Place Word Trick!",
            text: "Look closely: ON means touching the top, IN means inside a box or room, and UNDER means below something!"
          }
        }
      ],
      glossary: {
        shelter: { pos: "noun", def: "A safe place like a house or nest that protects you from weather.", ex: "Our house is a cozy shelter during a storm." },
        safe: { pos: "adjective", def: "Protected from harm, wind, or heavy rain.", ex: "We feel safe and warm inside." },
        roof: { pos: "noun", def: "The top covering of a house or building.", ex: "Raindrops tapped on the roof." },
        inside: { pos: "adverb", def: "In the inner part of a room or building.", ex: "Let's read inside while it rains." },
        on: { pos: "preposition", def: "Resting on top of a surface.", ex: "My notebook is on the table." },
        under: { pos: "preposition", def: "Directly below or beneath something.", ex: "The playful cat hid under the chair." },
        in: { pos: "preposition", def: "Surrounded by or inside something.", ex: "Put your crayons in the pencil box." }
      },
      tipBox: {
        title: "Sentence Builder Tip",
        tip: "Start every sentence with a CAPITAL letter and finish with a period (.) or exclamation mark (!).",
        example: "My favorite spot is in my bedroom. My teddy bear sits on my pillow."
      },
      warmup: [
        {
          question: "How does a steep roof help a house in a rainy place?",
          options: [
            "It lets heavy rainwater slide off quickly",
            "It turns rain into sand",
            "It makes the house float away",
            "It hides all the windows"
          ],
          correctIndex: 0,
          explanation: "Correct! Steep roofs guide rainwater down and off the house fast."
        },
        {
          question: "Choose the best place word: 'My pencil case is ___ my backpack.'",
          options: [
            "in",
            "between",
            "over",
            "through"
          ],
          correctIndex: 0,
          explanation: "Nice! Because the pencil case is inside the backpack, we use 'in'."
        },
        {
          question: "Choose the best place word: 'The lamp is sitting ___ the desk.'",
          options: [
            "under",
            "in",
            "on",
            "into"
          ],
          correctIndex: 2,
          explanation: "Yes! When something rests on top of a flat surface, we use 'on'."
        }
      ],
      activity: {
        type: "fill",
        title: "Place Words Puzzle",
        instruction: "Tap a place word from the bank, then tap the blank where it fits best!",
        bank: ["on", "in", "under", "roof"],
        items: [
          { before: "1. The strong ", answer: "roof", after: " keeps out the rain." },
          { before: "2. My slippers are hiding ", answer: "under", after: " the bed." },
          { before: "3. I put my storybook ", answer: "on", after: " the wooden table." },
          { before: "4. My sharp pencils live ", answer: "in", after: " my pencil box." }
        ]
      },
      prompt: "Describe your favorite cozy spot at home! Write 2 to 3 sentences telling what is in that room and use at least two place words (in, on, under, next to).",
      outline: [
        "Name your favorite room or spot at home.",
        "Tell one thing that is ON or IN that spot.",
        "Tell why you like spending time there."
      ],
      starters: [
        "My favorite cozy spot at home is...",
        "In this room, my favorite thing is on...",
        "I love this spot because..."
      ],
      powerWords: ["home", "cozy", "safe", "roof", "in", "on", "under", "room", "because"]
    },

    {
      id: "task-3",
      number: 3,
      title: "Feathers, Wings & Beaks",
      subject: "Science & Animals",
      readTime: "3 min read",
      teaser: "Discover the clever body tools that help birds fly high, stay warm, and pick up their favorite snacks!",
      iconSvg: `
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 36c6-12 18-16 28-10 5-5 10-5 14-2-4 5-8 10-16 14-8 4-18 3-26-2Z"/>
          <path d="M52 24l6 2-5 4"/>
          <circle cx="44" cy="24" r="1.8" fill="currentColor"/>
          <path d="M28 40v10M35 40v10"/>
        </svg>
      `,
      sections: [
        {
          heading: "1. Built to Fly Lightly",
          paragraphs: [
            "Have you ever wondered why birds can zoom through the sky while people stay on the ground? Birds have soft, light {{feathers}} and strong {{wings}} that push against the air.",
            "Even a bird's bones are super special! Many bird bones are {{hollow}} inside—like tiny straws—so a bird's body is very light and easy to lift."
          ]
        },
        {
          heading: "2. A Beak for Every Snack",
          paragraphs: [
            "Birds do not have teeth! Instead, every bird has a {{beak}} shaped like a handy tool. A sparrow has a short, strong beak for cracking seeds.",
            "A pelican has a huge stretchy beak for scooping fish, and a hummingbird has a thin beak like a straw for sipping sweet flower {{nectar}}. Birds also lay {{eggs}} in safe nests."
          ],
          factBox: {
            title: "Did You Know?",
            text: "Penguins and ostriches are real birds with feathers and beaks—even though they cannot fly! Penguins use their wings like flippers to swim fast."
          }
        }
      ],
      glossary: {
        feathers: { pos: "noun", def: "Light, soft coverings that keep birds warm and help them fly.", ex: "The blue jay has bright blue feathers." },
        wings: { pos: "noun", def: "The arms of a bird that flap to lift it into the air.", ex: "The eagle spread its wide wings." },
        hollow: { pos: "adjective", def: "Empty on the inside, making something much lighter.", ex: "Hollow bones help birds fly easily." },
        beak: { pos: "noun", def: "A bird's hard mouth used for eating, carrying twigs, and cracking seeds.", ex: "The parrot used its curved beak to open a nut." },
        nectar: { pos: "noun", def: "Sweet liquid made inside flowers.", ex: "Hummingbirds drink nectar from bright flowers." },
        eggs: { pos: "noun", def: "Round shells that baby birds hatch out of.", ex: "Mother robin kept three blue eggs warm in her nest." }
      },
      tipBox: {
        title: "Comparing Tip",
        tip: "Use 'but' to show how two things are different!",
        example: "Birds have feathers and beaks, but humans have skin and teeth."
      },
      warmup: [
        {
          question: "Why do hollow bones help birds fly?",
          options: [
            "They make the bird's body very light",
            "They make the bird super heavy",
            "They turn feathers into rocks",
            "They help birds chew apples with teeth"
          ],
          correctIndex: 0,
          explanation: "Awesome! Hollow bones keep a bird's body light so its wings can lift it up."
        },
        {
          question: "Which bird has a thin beak like a straw for sipping flower nectar?",
          options: [
            "A pelican",
            "A hummingbird",
            "A sparrow",
            "A penguin"
          ],
          correctIndex: 1,
          explanation: "Yes! Hummingbirds have long, thin beaks just right for reaching sweet nectar."
        },
        {
          question: "How do penguins use their wings?",
          options: [
            "To swim fast underwater like flippers",
            "To fly above airplanes",
            "To build brick houses",
            "To hold pencils"
          ],
          correctIndex: 0,
          explanation: "Right! Even though penguins don't fly in the sky, they are amazing swimmers."
        }
      ],
      activity: {
        type: "sort",
        title: "Sort Game: Bird Feature or Human Feature?",
        instruction: "Tap whether each clue belongs to a Bird or a Human!",
        groups: ["Bird", "Human"],
        items: [
          { label: "Has feathers on its body", answer: "Bird" },
          { label: "Has teeth for chewing crunchy apples", answer: "Human" },
          { label: "Has a beak shaped for its food", answer: "Bird" },
          { label: "Has heavy solid bones and walks on two feet", answer: "Human" },
          { label: "Lays eggs in a safe nest", answer: "Bird" }
        ]
      },
      prompt: "If you could be any bird for one day, which bird would you pick? Write 2 to 3 sentences telling what your beak and wings would help you do!",
      outline: [
        "Name the bird you would be (or invent one!).",
        "Tell what your wings or feathers help you do.",
        "Tell what your beak eats for lunch."
      ],
      starters: [
        "If I could be a bird for one day, I would be a...",
        "My wings and feathers would help me...",
        "I would use my beak to eat..."
      ],
      powerWords: ["bird", "feathers", "wings", "beak", "hollow", "fly", "swim", "nest", "but"]
    },

    {
      id: "task-4",
      number: 4,
      title: "Smart Saver at the Market",
      subject: "Life Skills & Math Words",
      readTime: "3 min read",
      teaser: "Join Leo at the Saturday market to sort Needs from Wants and plan how to save shiny coins!",
      iconSvg: `
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="32" cy="32" r="20"/>
          <circle cx="32" cy="32" r="13" stroke-dasharray="4 3"/>
          <path d="M32 23v18M28 27h6a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h6"/>
        </svg>
      `,
      sections: [
        {
          heading: "1. Needs vs. Wants",
          paragraphs: [
            "Every Saturday, families visit the {{market}} to buy things for the week. Before spending {{coins}} or paper bills, smart shoppers ask one helpful question: Is this a {{need}} or a {{want}}?",
            "A need is something we must have to stay healthy and safe—like fresh fruit, clean water, warm clothes, and school notebooks. A want is something fun to have—like a shiny sticker pack or an extra toy robot!"
          ]
        },
        {
          heading: "2. The Magic of Saving",
          paragraphs: [
            "When you get allowance or birthday money, you do not have to {{spend}} all of it right away. You can put part of it in a piggy bank to {{save}} for a bigger goal later!",
            "Even saving 2 coins every week adds up fast. In 5 weeks, 2 + 2 + 2 + 2 + 2 makes 10 coins!"
          ],
          factBox: {
            title: "Mini Math Challenge!",
            text: "If you have 10 coins and spend 4 coins on healthy apples, you still have 6 coins left to save!"
          }
        }
      ],
      glossary: {
        market: { pos: "noun", def: "A busy place where people buy and sell fresh food and goods.", ex: "We bought sweet bananas at the morning market." },
        coins: { pos: "noun", def: "Small round metal pieces of money.", ex: "She dropped three shiny coins into her jar." },
        need: { pos: "noun", def: "Something important we must have to stay healthy and safe.", ex: "Clean drinking water is a daily need." },
        want: { pos: "noun", def: "Something fun we would like to have, even if we can live without it.", ex: "A new superhero toy is a fun want." },
        spend: { pos: "verb", def: "To pay money to buy something.", ex: "I will spend 3 coins on a notebook." },
        save: { pos: "verb", def: "To keep money safely for later instead of spending it now.", ex: "I like to save coins for a special storybook." }
      },
      tipBox: {
        title: "Smart Plan Tip",
        tip: "Use 'because' to explain why you chose to buy or save something!",
        example: "I will buy apples because they are a healthy need, and I will save the rest."
      },
      warmup: [
        {
          question: "Which item below is a NEED for staying healthy?",
          options: [
            "Fresh fruit and clean water",
            "A giant glowing slime bucket",
            "Ten packs of glitter stickers",
            "A remote-control dinosaur"
          ],
          correctIndex: 0,
          explanation: "Yes! Healthy food and clean water are everyday needs."
        },
        {
          question: "If you have 10 coins and spend 4 coins on fruit, how many coins are left?",
          options: [
            "14 coins",
            "6 coins",
            "2 coins",
            "0 coins"
          ],
          correctIndex: 1,
          explanation: "Great math! 10 minus 4 equals 6 coins left."
        },
        {
          question: "Why is it helpful to save some coins in a piggy bank?",
          options: [
            "So your money grows for a bigger goal later",
            "Because coins melt in the sun",
            "So you never eat healthy food",
            "Because shops do not like coins"
          ],
          correctIndex: 0,
          explanation: "Spot on! Saving a little bit at a time helps you reach bigger goals."
        }
      ],
      activity: {
        type: "sort",
        title: "Market Basket Sort: Need or Want?",
        instruction: "Tap whether each market item is a NEED or a WANT!",
        groups: ["Need", "Want"],
        items: [
          { label: "Warm raincoat for stormy days", answer: "Need" },
          { label: "Extra superhero action figure", answer: "Want" },
          { label: "Fresh carrots and apples", answer: "Need" },
          { label: "Sparkly bubble wand", answer: "Want" },
          { label: "Clean drinking water", answer: "Need" }
        ]
      },
      prompt: "Imagine you have 10 gold coins at the market! Write 2 to 3 sentences telling 1 Need you will buy, 1 thing you want to Save for, and why.",
      outline: [
        "Tell 1 healthy or useful NEED you will buy.",
        "Tell how many coins you will SAVE in your jar.",
        "Explain WHY your plan is smart using 'because'."
      ],
      starters: [
        "With my 10 coins, first I will buy...",
        "I will save some of my coins for...",
        "This is a smart plan because..."
      ],
      powerWords: ["coins", "market", "need", "want", "save", "spend", "healthy", "because"]
    }
  ],

  projects: [
    {
      id: "project-1",
      number: 1,
      title: "My Nature Detective Leaf & Plant Log",
      badge: "Nature & Science Project",
      duration: "2–4 short sessions",
      teaser: "Pick one real leaf or plant near your home or school, observe its color and shape, draw it, and make a Show & Tell poster!",
      iconSvg: `
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M16 48C16 26 32 14 50 14c0 18-12 34-34 34Z"/>
          <path d="M14 50l24-24"/>
          <circle cx="44" cy="44" r="8"/>
          <path d="M50 50l6 6"/>
        </svg>
      `,
      step1: {
        title: "Choose Your Plant & Gather Tools",
        materials: [
          "Find 1 real plant, flower, or fallen leaf outside or in a pot",
          "Bring curious eyes (and a ruler or hand span to measure!)",
          "Wash your hands gently after touching soil or leaves"
        ],
        planLabel: "Which plant or leaf did you choose, and where did you find it?",
        planPlaceholder: "I chose a bright green leaf from the pot on our balcony..."
      },
      step2: {
        title: "Be a Nature Detective!",
        desc: "Look closely at your plant and record 3 detective clues below:",
        prompts: [
          { id: "color", label: "1. What colors do you see?", placeholder: "Dark green with light green lines..." },
          { id: "feel", label: "2. How does it feel? (smooth, fuzzy, bumpy?)", placeholder: "Smooth on top and a little bumpy..." },
          { id: "size", label: "3. How big is it? (smaller or bigger than your hand?)", placeholder: "About the size of three fingers..." }
        ]
      },
      step3: {
        title: "Sketch Your Plant on the Drawing Pad",
        desc: "Use the colors below to draw your leaf or plant! Try adding roots, a stem, or sunbeams too."
      },
      step4: {
        title: "My Nature Show & Tell",
        desc: "Write 2 to 3 sentences to introduce your plant on your printable Project Poster!",
        starters: [
          "My nature project is about...",
          "When I looked closely, I noticed that...",
          "To keep this plant healthy, it needs..."
        ]
      }
    },

    {
      id: "project-2",
      number: 2,
      title: "Design a Cozy Animal Shelter",
      badge: "Design & Creativity Project",
      duration: "2–4 short sessions",
      teaser: "Become a junior architect! Choose an animal friend, plan a weather-safe shelter, draw your blueprint, and explain how it works!",
      iconSvg: `
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 32L32 14l24 18"/>
          <path d="M16 26v24h32V26"/>
          <path d="M26 50V37a6 6 0 0 1 12 0v13"/>
          <circle cx="48" cy="14" r="4"/>
        </svg>
      `,
      step1: {
        title: "Pick Your Animal Friend & Materials",
        materials: [
          "Pick 1 animal (puppy, bunny, bird, turtle, or kitten)",
          "Decide what weather the shelter must block (rain, hot sun, or wind)",
          "Choose eco-friendly building ideas (wood, soft straw, leaves, or recycled boxes)"
        ],
        planLabel: "Which animal are you building for, and what is your shelter's name?",
        planPlaceholder: "I am designing the 'Sunny Bunny Hut' for a baby rabbit..."
      },
      step2: {
        title: "Check Your Smart Shelter Features",
        desc: "Answer these 3 architect questions to make sure your animal stays happy and safe:",
        prompts: [
          { id: "roof", label: "1. What shape is the roof so rain or sun stays out?", placeholder: "A steep triangle roof so rainwater slides off..." },
          { id: "materials", label: "2. What safe materials will you use?", placeholder: "Smooth wood, dry straw, and a soft blanket..." },
          { id: "cozy", label: "3. What special fun corner is inside for your animal?", placeholder: "A little carrot snack bowl and a cozy pillow..." }
        ]
      },
      step3: {
        title: "Draw Your Shelter Blueprint!",
        desc: "Sketch your animal shelter on the drawing pad. Don't forget the roof, a doorway, and your happy animal friend!"
      },
      step4: {
        title: "Architect Show & Tell",
        desc: "Write 2 to 3 sentences explaining why your animal will love this shelter!",
        starters: [
          "I designed a cozy shelter for a...",
          "My shelter keeps my animal safe because...",
          "My favorite part inside the shelter is..."
        ]
      }
    }
  ],

  campCategories: [
    { id: "eq", label: "Mentally Strong (EQ)", short: "EQ", color: "lavender", desc: "Name feelings, breathe calmly, bounce back from mistakes." },
    { id: "esteem", label: "Self-Esteem", short: "Self-Esteem", color: "amber", desc: "You are precious as you are—no made-up standard defines you." },
    { id: "patience", label: "Patience", short: "Patience", color: "teal", desc: "Wait your turn calmly and do neat, unhurried work." },
    { id: "speaking", label: "Public Speaking", short: "Speaking", color: "sky", desc: "You are precious & good enough—read or watch, summarize, and present!" },
    { id: "appreciate", label: "Appreciation", short: "Praise Others", color: "rose", desc: "Lift others up with 10 genuine praises every day." },
    { id: "brave", label: "Brave (Confidence)", short: "Brave", color: "peach", desc: "Stand tall, try new things, and speak up first." },
    { id: "physical", label: "Physical & Taekwondo", short: "Physical", color: "emerald", desc: "Grow tall, jog, exercise, and practice Taekwondo daily." }
  ],

  campDailyHabits: [
    { id: "breathing", label: "Breathing", sub: "Rocket Breath EQ reset", icon: "🌬️" },
    { id: "exercise", label: "Exercise", sub: "Height stretch & agility", icon: "🤸" },
    { id: "jogging", label: "Jogging", sub: "Daily run / cardio", icon: "🏃" },
    { id: "taekwondo", label: "Taekwondo", sub: "Poomsae & kicks", icon: "🥋" },
    { id: "journaling", label: "Journaling", sub: "Write today's thoughts", icon: "📓" },
    { id: "devotion", label: "Devotion", sub: "Quiet time & truth", icon: "📖" },
    { id: "praying", label: "Praying for Others", sub: "Pray for family & friends", icon: "🙏" },
    { id: "praise10", label: "10 Praises", sub: "Appreciate others 10x", icon: "💛", target: 10 },
    { id: "greet5", label: "Greet 5 People", sub: "Smile & say hello 5x", icon: "👋", target: 5 },
    { id: "sudoku", label: "Daily Sudoku", sub: "Easy 4×4 brain puzzle", icon: "🧩" }
  ],

  campPhases: [
    { id: 1, title: "Phase 1: I Am Precious", days: "Days 1–4 (Dec 22–25)", color: "amber", desc: "Know your true value and spot made-up world standards." },
    { id: 2, title: "Phase 2: Steady Heart", days: "Days 5–8 (Dec 26–29)", color: "lavender", desc: "Build EQ, patience, and a heart that appreciates others." },
    { id: 3, title: "Phase 3: My Voice Matters", days: "Days 9–12 (Dec 30–Jan 2)", color: "sky", desc: "Step out in the community and share your voice clearly." },
    { id: 4, title: "Phase 4: Strong & Confident", days: "Days 13–16 (Jan 3–6)", color: "emerald", desc: "Combine bravery, speaking, and Taekwondo in your finale!" }
  ],

  campSpeakingStages: [
    { stage: 1, minDay: 1, maxDay: 5, label: "Stage 1: Family Member", desc: "Tell your story or summary to 1 family member (Ayah, Ibu, or Adik)." },
    { stage: 2, minDay: 6, maxDay: 11, label: "Stage 2: Whole House + Podium", desc: "Set up a home podium/pulpit and present what you read or watched to the whole house!" },
    { stage: 3, minDay: 12, maxDay: 16, label: "Stage 3: Cousins, Aunts & Uncles", desc: "Present proudly to the whole extended family—you are precious & ready!" }
  ],

  campCoreValues: [
    { id: "independent", num: "1", title: "Be Independent", desc: "If friends don't want to play, enjoy playing by yourself! Do what is good for you without depending on others." },
    { id: "grateful", num: "2", title: "Grateful, Not Jealous", desc: "Other people's life is not your life. Be thankful for what you have and enjoy your own journey!" },
    { id: "leader", num: "3", title: "Be Yourself, Be a Leader", desc: "Never follow others into what is unfit for you. Stand firm as yourself—others will follow your good example!" }
  ],

  campCreativityChallenges: [
    "Straws & Tape: Build the tallest rocket tower or a strong bridge using drinking straws!",
    "Nails, Bolts & Scraps: Build a cool robot, vehicle, or sculpture out of nails, bolts, and scraps!",
    "Cardboard & Tubes: Build a space helmet, ramp, or mini house from scrap cardboard!",
    "Bottle Caps & Paper: Create a board game or rocket launchpad using bottle caps!",
    "Straws & Rubber Bands: Build a moving catapult or geometric dome out of straws!",
    "Nails, Washers & Wood Scraps: Design a working spinner, balance scale, or animal figure!",
    "Popsicle Sticks / Twigs: Build a sturdy bridge that can hold a small toy!",
    "Paperclips & Foil: Sculpt an astronaut, airplane, or satellite from foil and clips!",
    "Straws & Plastic Cup: Build a wind-powered car or rocket glider!",
    "Bolts, Nuts & Wire/String: Make a mini crane or hanging mobile from hardware scraps!",
    "Cardboard & Straws: Build a marble maze with twists and turns!",
    "Natural Scraps (Leaves, Pebbles, Twigs): Create a nature collage or mini village!",
    "Straws & Tape Challenge: Build a 3D cube or pyramid strong enough to hold a book!",
    "Nails, Bolts & Scraps Part 2: Invent a useful desk organizer or helper tool!",
    "Recycled Bottle Rocket: Turn an empty bottle and paper scraps into an Artemis rocket!",
    "Master Maker Finale: Combine straws, scraps, or bolts to build your dream invention!"
  ],

  campSudokuSolutions: [
    [1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1],
    [2,1,4,3, 4,3,2,1, 1,2,3,4, 3,4,1,2],
    [3,4,1,2, 1,2,3,4, 4,3,2,1, 2,1,4,3],
    [4,3,2,1, 2,1,4,3, 3,4,1,2, 1,2,3,4],
    [1,3,2,4, 4,2,1,3, 2,4,3,1, 3,1,4,2],
    [2,4,1,3, 3,1,2,4, 1,3,4,2, 4,2,3,1],
    [3,1,4,2, 2,4,3,1, 4,2,1,3, 1,3,2,4],
    [4,2,3,1, 1,3,4,2, 3,1,2,4, 2,4,1,3],
    [1,4,2,3, 2,3,1,4, 4,1,3,2, 3,2,4,1],
    [2,3,1,4, 1,4,2,3, 3,2,4,1, 4,1,3,2],
    [3,2,4,1, 4,1,3,2, 2,3,1,4, 1,4,2,3],
    [4,1,3,2, 3,2,4,1, 1,4,2,3, 2,3,1,4],
    [1,2,4,3, 3,4,2,1, 2,1,3,4, 4,3,1,2],
    [2,1,3,4, 4,3,1,2, 1,2,4,3, 3,4,2,1],
    [3,4,2,1, 1,2,4,3, 4,3,1,2, 2,1,3,4],
    [4,3,1,2, 2,1,3,4, 3,4,2,1, 1,2,4,3]
  ],

  campSudokuMasks: [
    [1,0,1,0, 0,1,0,1, 1,0,0,1, 0,1,1,0],
    [0,1,0,1, 1,0,1,0, 0,1,1,0, 1,0,0,1],
    [1,0,0,1, 0,1,1,0, 1,0,1,0, 0,1,0,1],
    [0,1,1,0, 1,0,0,1, 0,1,0,1, 1,0,1,0],
    [1,1,0,0, 0,0,1,1, 1,0,1,0, 0,1,0,1],
    [0,0,1,1, 1,1,0,0, 0,1,0,1, 1,0,1,0],
    [1,0,1,0, 0,1,0,1, 0,1,1,0, 1,0,0,1],
    [0,1,0,1, 1,0,1,0, 1,0,0,1, 0,1,1,0],
    [1,0,0,1, 1,0,1,0, 0,1,0,1, 0,1,1,0],
    [0,1,1,0, 0,1,0,1, 1,0,1,0, 1,0,0,1],
    [1,0,1,0, 1,0,0,1, 0,1,1,0, 0,1,0,1],
    [0,1,0,1, 0,1,1,0, 1,0,0,1, 1,0,1,0],
    [1,1,0,0, 0,1,0,1, 1,0,1,0, 0,0,1,1],
    [0,0,1,1, 1,0,1,0, 0,1,0,1, 1,1,0,0],
    [1,0,1,0, 0,0,1,1, 1,1,0,0, 0,1,0,1],
    [0,1,0,1, 1,1,0,0, 0,0,1,1, 1,0,1,0]
  ],

  campSchedulePresets: [
    "Place Visit / Museum", "Breathing", "Devotion", "Praying for Others", "Jogging", "Exercise",
    "Taekwondo", "Coop Eggs", "Journaling", "10 Praises", "Greet 5 People",
    "Daily Sudoku", "English Class", "Music Class", "Crochet Class",
    "Cooking Class", "Drawing Class", "Carpentry Class",
    "Reading", "Guitar", "Public Speaking", "Free Play", "Rest"
  ],

  campScheduleWeeks: [
    {
      id: "week1",
      label: "Week 1 (Dec 21 – Dec 25)",
      days: [
        { dateKey: "2026-12-21", label: "Mon • Dec 21" },
        { dateKey: "2026-12-22", label: "Tue • Dec 22" },
        { dateKey: "2026-12-23", label: "Wed • Dec 23" },
        { dateKey: "2026-12-24", label: "Thu • Dec 24" },
        { dateKey: "2026-12-25", label: "Fri • Dec 25" }
      ]
    },
    {
      id: "week2",
      label: "Week 2 (Dec 28 – Jan 1)",
      days: [
        { dateKey: "2026-12-28", label: "Mon • Dec 28" },
        { dateKey: "2026-12-29", label: "Tue • Dec 29" },
        { dateKey: "2026-12-30", label: "Wed • Dec 30" },
        { dateKey: "2026-12-31", label: "Thu • Dec 31" },
        { dateKey: "2027-01-01", label: "Fri • Jan 1" }
      ]
    }
  ],

  campClasses: [
    { id: "english", label: "English Class", sub: "Speaking, reading & vocabulary", icon: "📚" },
    { id: "music", label: "Music Class", sub: "Rhythm & theory (apart from guitar)", icon: "🎵" },
    { id: "crochet", label: "Crochet Class", sub: "Patience & yarn craft", icon: "🧶" },
    { id: "cooking", label: "Cooking Class", sub: "Kitchen skills & meal prep", icon: "🍳" },
    { id: "drawing", label: "Drawing Class", sub: "Sketching & art expression", icon: "🎨" },
    { id: "carpentry", label: "Carpentry Class", sub: "Wood, measuring & safe tools", icon: "🔨" }
  ],

  campWorkshops: [
    {
      phase: 1,
      title: "Workshop 1 (Days 1–4): You Are Precious — Breaking Made-Up Standards",
      goal: "Help Hizekiya see how ads, trends, and teasing invent fake standards—and anchor his worth in who he is.",
      script: "Say to Hizekiya: 'Before we start any mission, I want you to know a secret. Sometimes ads or people invent rules like you need expensive things or to be like everyone else to be cool. Those are made-up standards just to sell things or make people feel small. Your value is already 100% full—you are precious as you are, independent, and never need to be jealous of anyone else's life!'",
      activity: "Object Lesson — The Price Tag Game: Put a plain cup and a shiny sticker on the table. Ask: 'If I put a Rp 1.000.000 sticker on this cup, did the cup change?' Explain that people's words or ads are just stickers—they never change Hizekiya's real value inside.",
      questions: [
        "Have you ever seen an ad or heard someone say you 'need' something to be cool?",
        "If friends don't want to play, what is one fun thing you can enjoy independently?",
        "What are 3 things in your life today that you feel thankful for?"
      ],
      prep: "Straws & tape, nails/bolts/scraps for Maker exercises, a quiet 05:00 wake-up routine."
    },
    {
      phase: 2,
      title: "Workshop 2 (Days 5–8): Steady Heart, Gratitude & Market Courage",
      goal: "Practice EQ (calm breathing when frustrated), patience, praising others 10x, and speaking during real-world market transactions.",
      script: "Say to Hizekiya: 'Because you know you are precious, you don't need to get angry when things go wrong or feel jealous when someone else wins. Today we practice steering our heart calmly with Rocket Breath, lifting others up with 10 praises, and speaking clearly when we buy things at the market!'",
      activity: "Home Roleplay + Market Trip: Practice a 20-second cashier roleplay at home first ('Permisi, berapa harganya? Terima kasih!'), then let Hizekiya hand over the money and greet 5 people at the real market/store.",
      questions: [
        "When you felt frustrated today, how did Rocket Breath help your body?",
        "Who did you praise today, and how did their face look when you said it?",
        "How did it feel to pay at the market/store yourself?"
      ],
      prep: "Small cash for Hizekiya to hand to the cashier/seller, home podium/chair setup for Day 6+."
    },
    {
      phase: 3,
      title: "Workshop 3 (Days 9–12): Leader Not a Follower & Home Podium",
      goal: "Build leadership (standing firm when others do what is unfit) and step onto the home podium to present what he reads or watches.",
      script: "Say to Hizekiya: 'You don't need to follow the crowd when they do something unhelpful or unkind. Be yourself—stand firm in what is good, and others will follow your example! Your voice is worth hearing, so let's set up your podium and listen to your story.'",
      activity: "The Home Podium / Pulpit Setup: Place a small table, music stand, or chair as a podium in the living room. Let the whole house sit as an encouraging audience while Hizekiya presents his 1-minute reading or video summary.",
      questions: [
        "What does a leader do when friends try to pull them into something wrong?",
        "What was the most interesting part of the story or video you summarized today?",
        "Which part of your classes (English, Music, Crochet, Cooking, Drawing, Carpentry) did you enjoy most?"
      ],
      prep: "Home podium/pulpit spot, yarn & crochet hook, drawing paper, kitchen ingredients for Cooking Class."
    },
    {
      phase: 4,
      title: "Workshop 4 (Days 13–16): Community Confidence & Graduation Showcase",
      goal: "Bring everything together—speaking to cousins, aunts, and uncles, Taekwondo showcase, and celebrating 16 days of growth.",
      script: "Say to Hizekiya: 'Look at your 16-Day Growth Sheet! You woke up early, practiced Taekwondo, jogging, Sudoku, breathing, journaling, devotion, praying, greeting people, and praising others. You are ready to share your voice with cousins, aunts, and uncles—not to show off, but because you are a valued young leader!'",
      activity: "Family Showcase Night: Gather cousins, aunts, and uncles (in person or video call). Hizekiya presents his favorite book/video summary from the podium and demonstrates his Taekwondo Poomsae.",
      questions: [
        "Which habit on your 16-Day Growth Sheet are you most proud of?",
        "What is one way you grew braver from Day 1 to Day 16?",
        "Who can you thank or encourage today?"
      ],
      prep: "Print the 16-Day Growth Sheet, prepare Taekwondo uniform/space, invite extended family for his speech."
    }
  ],

  campDays: [
    {
      day: 1, dateKey: "2026-12-22", label: "Dec 22", phase: 1, title: "Day 1: You Are Precious",
      anchor: "Before you do anything today, remember: you are already precious just as you are. Nobody's made-up rule decides your worth!",
      scenario: {
        question: "An ad says you need an expensive toy to be cool. What is true?",
        options: ["I have to buy it to be cool.", "Ads invent standards to sell things—I am already precious!"],
        correctIndex: 1,
        feedback: "Yes! Ads create fake standards to sell products. Your value never comes from things you buy!"
      },
      missions: [
        { id: "d1-m1", cat: "esteem", text: "Look in the mirror, stand tall, and say out loud: 'I am precious, brave, and loved!'" },
        { id: "d1-m2", cat: "eq", text: "Name 2 feelings you felt today ('I felt ___ when ___') and notice your heart stay steady." }
      ]
    },
    {
      day: 2, dateKey: "2026-12-23", label: "Dec 23", phase: 1, title: "Day 2: Spot the Fake Standard",
      anchor: "People sometimes judge by height, clothes, or toys—but those are made-up standards. True value is inside your character!",
      scenario: {
        question: "Someone teases you and says 'You're not as fast as him.' What should you remember?",
        options: ["Their words shrink my value.", "Their words are just an opinion—my value is 100% full!"],
        correctIndex: 1,
        feedback: "Spot on! Other people's words don't change how precious you are."
      },
      missions: [
        { id: "d2-m1", cat: "appreciate", text: "Notice 1 way Ayah or Ibu helped you today and thank them with eye contact." },
        { id: "d2-m2", cat: "speaking", text: "Stage 1 Target: Read 1 short story page or watch 1 short video, summarize it below, and tell it to 1 family member!" }
      ]
    },
    {
      day: 3, dateKey: "2026-12-24", label: "Dec 24", phase: 1, title: "Day 3: Independent & Happy",
      anchor: "You are independent! If friends don't want to play with you, you can still have a great time doing what is good for you.",
      scenario: {
        question: "Some kids say 'We don't want to play with you right now.' What should you do?",
        options: ["Feel ruined and let them control my whole day.", "Smile, do something fun on my own, and keep doing what's good for me!"],
        correctIndex: 1,
        feedback: "Yes! You are independent—your joy doesn't depend on anyone else's mood."
      },
      missions: [
        { id: "d3-m1", cat: "esteem", text: "Spend 20 minutes happily doing an activity by yourself (reading, drawing, or guitar) without needing anyone else." },
        { id: "d3-m2", cat: "patience", text: "Wait your turn calmly today without interrupting while someone else is talking." }
      ]
    },
    {
      day: 4, dateKey: "2026-12-25", label: "Dec 25", phase: 1, title: "Day 4: Sharing My Light",
      anchor: "Because you know you are valued, you don't need to hide! You can share your ideas and joy with others.",
      scenario: {
        question: "Why do we practice Taekwondo and speaking?",
        options: ["To prove we are better than others.", "To grow strong and share our gifts as a valued person!"],
        correctIndex: 1,
        feedback: "Exactly! Training helps you grow and serve—never to prove your worth."
      },
      missions: [
        { id: "d4-m1", cat: "speaking", text: "Stage 1 Target: Read or watch something interesting for 15 minutes, summarize it below, and tell the story to Ayah or Ibu!" },
        { id: "d4-m2", cat: "brave", text: "Walk tall with your shoulders back and introduce yourself to 1 person." }
      ]
    },
    {
      day: 5, dateKey: "2026-12-26", label: "Dec 26", phase: 2, title: "Day 5: Grateful, Never Jealous",
      anchor: "Other people's life is not your life! Be grateful for what you have and enjoy it without jealousy.",
      scenario: {
        question: "A friend has a cool new gadget or something you don't have. What is the strongest mindset?",
        options: ["Feel jealous and wish I had their life.", "Be happy for them and enjoy the blessings I already have!"],
        correctIndex: 1,
        feedback: "Awesome! Gratitude makes your heart rich and free from jealousy."
      },
      missions: [
        { id: "d5-m1", cat: "eq", text: "Name 3 things in your life you are super grateful for today and enjoy them!" },
        { id: "d5-m2", cat: "appreciate", text: "Tell Adik or a family member 2 specific things they did great today." }
      ]
    },
    {
      day: 6, dateKey: "2026-12-27", label: "Dec 27", phase: 2, title: "Day 6: Unhurried Patience",
      anchor: "Patience shows strength! You don't need to rush—good things grow step by step.",
      missions: [
        { id: "d6-m1", cat: "patience", text: "Spend 15 minutes doing one careful activity (writing, drawing, or Lego) without rushing." },
        { id: "d6-m2", cat: "brave", text: "Market / Store Transaction: Pay at the cashier or market stall yourself—ask the price, hand the money, and say 'Thank you!' with eye contact!" }
      ]
    },
    {
      day: 7, dateKey: "2026-12-28", label: "Dec 28", phase: 2, title: "Day 7: Lifting Others Up",
      anchor: "Kids who know they are precious love cheering for others! Every praise you give makes the world brighter.",
      scenario: {
        question: "Your friend wins a game you wanted to win. What shows a steady, valued heart?",
        options: ["Get mad and say the game was unfair.", "Smile, clap, and say 'Great job!'"],
        correctIndex: 1,
        feedback: "Awesome EQ! Cheering for others shows real confidence."
      },
      missions: [
        { id: "d7-m1", cat: "eq", text: "Notice when someone looks tired or sad, and ask: 'Are you okay? Can I help?'" },
        { id: "d7-m2", cat: "speaking", text: "Stage 2 Target: Set up a home podium/pulpit! Summarize what you read or watched and present it to the whole house!" }
      ]
    },
    {
      day: 8, dateKey: "2026-12-29", label: "Dec 29", phase: 2, title: "Day 8: Market & Calm Heart",
      anchor: "Mistakes don't make you smaller—they are just fuel for learning!",
      missions: [
        { id: "d8-m1", cat: "eq", text: "When you make a mistake or lose a game today, smile and say: 'That's okay, I'll try again!'" },
        { id: "d8-m2", cat: "speaking", text: "Market / Shop Helper: Speak clearly to the seller/cashier to ask for an item or make the payment when Ayah/Ibu buys something!" }
      ]
    },
    {
      day: 9, dateKey: "2026-12-30", label: "Dec 30", phase: 3, title: "Day 9: Leader, Not a Follower",
      anchor: "You don't need to follow others into what is unfit for you! Be yourself—and others may follow your good lead.",
      scenario: {
        question: "Some kids are teasing someone or doing something unsafe and say 'Come on, do it too!' What does a leader do?",
        options: ["Follow them so I fit in.", "Say 'No thanks,' stay true to myself, and choose what is right!"],
        correctIndex: 1,
        feedback: "True leadership! You don't follow the crowd into what's wrong—you set a better example."
      },
      missions: [
        { id: "d9-m1", cat: "esteem", text: "Choose what is right for you today even if someone else wants to do something unhelpful." },
        { id: "d9-m2", cat: "appreciate", text: "Make eye contact and say 'Thank you!' clearly to a neighbor, helper, or shopkeeper." }
      ]
    },
    {
      day: 10, dateKey: "2026-12-31", label: "Dec 31", phase: 3, title: "Day 10: My Voice Matters",
      anchor: "Your thoughts and ideas are worth hearing. Speak clearly so people can enjoy what you have to say!",
      missions: [
        { id: "d10-m1", cat: "speaking", text: "Stage 2 Target: Stand at your home podium/pulpit and present your 1-minute summary to everyone in the house with eye contact!" },
        { id: "d10-m2", cat: "brave", text: "Volunteer to go FIRST in a family game, reading turn, or prayer today." }
      ]
    },
    {
      day: 11, dateKey: "2027-01-01", label: "Jan 1", phase: 3, title: "Day 11: Year-End Gratitude",
      anchor: "Looking back with thankfulness makes your heart strong and joyful for the new year!",
      missions: [
        { id: "d11-m1", cat: "appreciate", text: "Thank Ayah, Ibu, and Adik for 1 special memory from this year." },
        { id: "d11-m2", cat: "esteem", text: "Say 3 true, good things about yourself out loud without shyness." }
      ]
    },
    {
      day: 12, dateKey: "2027-01-02", label: "Jan 2", phase: 3, title: "Day 12: New Year Brave Voice",
      anchor: "Happy New Year! Step into this year knowing you are valued, loved, and ready to shine.",
      missions: [
        { id: "d12-m1", cat: "speaking", text: "Stage 3 Target: Summarize a favorite story or video below and present it to cousins, aunts, or uncles!" },
        { id: "d12-m2", cat: "patience", text: "Eat one meal slowly and mindfully today, listening well to others at the table." }
      ]
    },
    {
      day: 13, dateKey: "2027-01-03", label: "Jan 3", phase: 4, title: "Day 13: Friendly & Brave",
      anchor: "Real bravery is being friendly and kind even when you feel a little nervous.",
      missions: [
        { id: "d13-m1", cat: "esteem", text: "Start a friendly chat with a neighbor, cousin, or community friend ('Hi! How are you?')." },
        { id: "d13-m2", cat: "eq", text: "Share 1 way you stayed calm and strong when something didn't go your way today." }
      ]
    },
    {
      day: 14, dateKey: "2027-01-04", label: "Jan 4", phase: 4, title: "Day 14: Show & Tell Star",
      anchor: "You have practiced every day—your body, heart, and voice are growing stronger!",
      missions: [
        { id: "d14-m1", cat: "speaking", text: "Stage 3 Target: Big Family Show & Tell—present your summary to cousins, aunts, and uncles. You are precious & ready!" },
        { id: "d14-m2", cat: "appreciate", text: "Spot someone doing a good job today and praise them right away." }
      ]
    },
    {
      day: 15, dateKey: "2027-01-05", label: "Jan 5", phase: 4, title: "Day 15: Courageous Heart",
      anchor: "You don't need the world's applause to know you are awesome—you bring courage wherever you go!",
      missions: [
        { id: "d15-m1", cat: "brave", text: "Real-World Confidence: Handle a market/store payment or ask a clear question out loud in front of 3+ people!" },
        { id: "d15-m2", cat: "patience", text: "Wait calmly in a line or for your turn today without complaining once." }
      ]
    },
    {
      day: 16, dateKey: "2027-01-06", label: "Jan 6", phase: 4, title: "Day 16: Camp Commander Finale!",
      anchor: "16 days complete! You are precious, brave, kind, and strong—keep shining every day!",
      missions: [
        { id: "d16-m1", cat: "speaking", text: "Stage 3 Finale: Present your favorite Camp book/video summary + 3 lessons to the whole extended family (cousins, aunts & uncles)!" },
        { id: "d16-m2", cat: "physical", text: "Final Taekwondo Showcase: Perform your best Poomsae with a loud Kihap!" }
      ]
    }
  ]
};
