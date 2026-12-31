export const AUDIO_CONFIG = {
  src: '/assets/audio/our-song.mp3',
  title: 'Dilruba Dilnasheen',
  defaultVolume: 0.52,
  proposalVolume: 0.78,
  finalVolume: 0.72,
  fadeInMs: 2600,
};

export const INTRO_CONFIG = {
  line1: 'Some journeys are not measured in miles...',
  line2: '...they are measured in memories, smiles, little fights, and endless love.',
  welcomeTitle: 'Welcome to Our Little Forever, Devi Ji ❤️',
  ctaLabel: 'Begin Our Journey ✨',
};

export const CHECKPOINTS = [
  {
    id: 'beginning',
    number: '01',
    title: 'Our Beginning',
    locationName: 'Cherry Blossom Sanctuary',
    atmosphere: 'blossom-morning',
    photo: '/assets/photos/memory-01.jpg',
    fallbackCaption: 'Our Beginning',
    messages: [
      'Every beautiful story has a beginning...',
      'And somehow, mine became the most beautiful when you entered it.',
    ],
    // Camera flies into the cherry blossom garden facing the floating frame
    cameraPos: [-18, 4.4, 33],
    lookAt: [-16, 3.2, 24],
    framePos: [-16, 4.0, 24],
    frameRot: [0, 0.15, 0],
    timeOfDay: 0.08, // Soft golden-pink morning
  },
  {
    id: 'little-fights',
    number: '02',
    title: 'Our Little Fights',
    locationName: 'Wooden Bridge Over the River',
    atmosphere: 'golden-bridge',
    photo: '/assets/photos/memory-02.jpg',
    fallbackCaption: 'Our Little Fights',
    messages: [
      'Sometimes we fight over the smallest things...',
      'Sometimes neither of us wants to say sorry first.',
      "But even after all those little arguments, you're still my favourite person to annoy. ❤️",
    ],
    // Low-altitude over the river near the wooden bridge
    cameraPos: [-3.5, 3.8, 13.0],
    lookAt: [1.8, 3.0, 4.2],
    framePos: [1.8, 3.7, 4.2],
    frameRot: [0, -0.35, 0],
    timeOfDay: 0.3, // Warm golden afternoon
  },
  {
    id: 'love-behind',
    number: '03',
    title: 'The Love Behind Everything',
    locationName: 'Lantern Rose Garden',
    atmosphere: 'rose-lanterns',
    photo: '/assets/photos/memory-03.jpg',
    fallbackCaption: 'The Love Behind Everything',
    messages: [
      "Behind every little fight, there's a heart that cares.",
      "Behind every silly argument, there's a person I never want to lose.",
      'No matter how many times we disagree, I will always choose us.',
    ],
    cameraPos: [17, 4.2, -5.5],
    lookAt: [15, 3.1, -14],
    framePos: [15, 3.8, -14],
    frameRot: [0, -0.2, 0],
    timeOfDay: 0.56, // Romantic peach-rose sunset
  },
  {
    id: 'my-devi-ji',
    number: '04',
    title: 'My Devi Ji',
    locationName: 'Misty Mountain Overlook',
    atmosphere: 'mountain-dusk',
    photo: '/assets/photos/memory-04.jpg',
    fallbackCaption: 'My Devi Ji',
    messages: [
      'Shraddha...',
      'You are not just someone who makes my days beautiful.',
      "You're the person with whom I want to experience every ordinary and extraordinary moment of life.",
      'My favourite smile, my favourite person, my Devi Ji.',
    ],
    cameraPos: [-13, 8.2, -23],
    lookAt: [-16, 7.0, -32],
    framePos: [-16, 7.7, -32],
    frameRot: [0, 0.25, 0],
    timeOfDay: 0.76, // Lavender twilight
  },
  {
    id: 'promise-tomorrow',
    number: '05',
    title: 'A Promise For Tomorrow',
    locationName: 'Illuminated Garden Gazebo',
    atmosphere: 'gazebo-twilight',
    photo: '/assets/photos/memory-05.jpg',
    fallbackCaption: 'A Promise For Tomorrow',
    messages: [
      'We have so many memories behind us...',
      'So many dreams ahead of us...',
      'And if I get to choose, I want every tomorrow to have you in it.',
    ],
    cameraPos: [7.5, 4.6, -37.0],
    lookAt: [2.2, 3.3, -44.5],
    framePos: [2.2, 4.0, -44.5],
    frameRot: [0, 0.32, 0],
    timeOfDay: 0.9, // Deep starry twilight
  },
];

export const PROPOSAL_CONFIG = {
  locationName: 'Heart of Our Forever',
  cameraPos: [0, 5.5, -66],
  lookAt: [0, 4.5, -80],
  gardenCenter: [0, 0, -80],
  timeOfDay: 1.0, // Full magical starry night
  heading: 'My Dearest Shraddha, My Devi Ji ❤️',
  paragraphs: [
    'We have laughed together, fought over silly things, annoyed each other, cared for each other, and created memories that I will always treasure.',
    "But there's one thing I never want to change...",
    'I want you beside me in every chapter that life writes for us.',
    "I don't just want another beautiful year with you.",
    'I want countless years, endless memories, silly fights, random laughter, adventures, and a lifetime of choosing each other.',
    'So, my Devi Ji...',
  ],
  question:
    'Will you stay with me, hold my hand, and make every tomorrow a little more beautiful with me?\nWill you be my forever?',
  yesLabel: '❤️ YES, FOREVER!',
  noLabel: '🥺 NO',
  noMessages: [
    'Arey Devi Ji, think again! 🥺',
    'Itna bhi gussa mat ho! ❤️',
    'Wrong button, my queen! 😂',
    'You know the answer already! 💕',
    "Nice try, but you're stuck with me! 😌",
    'Ye button kaam nahi karega, Devi Ji! ✨',
  ],
  celebrationTitle: 'SHE SAID YES!',
  celebrationSubtitle: 'My heart is yours, forever and always ❤️',
};

export const FINAL_CONFIG = {
  photo: '/assets/photos/final-couple.jpg',
  fallbackCaption: 'Ayush & Shraddha — Forever',
  heading: 'HAPPY NEW YEAR, MY DEVI JI ❤️',
  paragraphs: [
    'One more year has begun, and my biggest wish is still the same...',
    'To see you smile, to stand beside you, to support your dreams, to annoy you a little, to fight over silly things, and to make up with even more love.',
    "I don't know exactly what every tomorrow holds for us.",
    'But I know one thing... I want to experience it with you.',
    'Through every season, every challenge, every laugh, every little fight, and every beautiful moment... I want us to keep choosing each other.',
    'Thank you for being my happiness, my favourite person, and my beautiful Devi Ji.',
    "Here's to us, to our dreams, and to a lifetime of togetherness.",
  ],
  signature: 'I LOVE YOU, SHRADDHA. ❤️',
  foreverYours: 'Forever yours.',
  tagline: 'OUR FOREVER STARTS HERE ✨',
  replayLabel: 'Replay Our Journey ✨',
};
