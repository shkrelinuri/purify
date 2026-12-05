export type Teaching = {
  id: number;
  type: "quran" | "hadith";
  reference: string;
  text_en: string;
  status: "needs_review" | "approved" | "rejected";
  sort_order: number;
};

export const teachings: Teaching[] = [
  [
    1,
    "quran",
    "Qur'an 24:30",
    "Tell the believing men to lower their gaze and guard their chastity. That is purer for them. Allah knows well what they do.",
  ],
  [
    2,
    "hadith",
    "Sahih al-Bukhari 6474",
    "Whoever guarantees me what is between his jaws and what is between his legs, I guarantee him Paradise.",
  ],
  [
    3,
    "quran",
    "Qur'an 39:53",
    "Say: O My servants who have wronged themselves, do not lose hope in Allah's mercy. Allah forgives all sins. He is the Forgiving, the Merciful.",
  ],
  [
    4,
    "hadith",
    "Sahih Muslim 2822",
    "Paradise is surrounded by hardships, and the Fire is surrounded by desires.",
  ],
  [
    5,
    "quran",
    "Qur'an 94:5–6",
    "So surely with hardship comes ease. Surely with hardship comes ease.",
  ],
  [
    6,
    "hadith",
    "Sahih al-Bukhari 6309, Sahih Muslim 2747",
    "Allah is more pleased with the repentance of His servant than one of you who finds his lost camel in the desert.",
  ],
  [
    7,
    "quran",
    "Qur'an 13:28",
    "Truly, it is in the remembrance of Allah that hearts find rest.",
  ],
  [
    8,
    "hadith",
    "Sahih al-Bukhari 660, Sahih Muslim 1031",
    "Among the seven whom Allah will shade on the Day when there is no shade but His: a man who is invited by a woman of beauty and status, and he says, 'I fear Allah.'",
  ],
  [
    9,
    "quran",
    "Qur'an 29:69",
    "Those who strive for Our sake, We will surely guide them to Our paths.",
  ],
  [
    10,
    "hadith",
    "Sahih al-Bukhari 6464, Sahih Muslim 783",
    "The most beloved deeds to Allah are those done consistently, even if they are small.",
  ],
  [
    11,
    "quran",
    "Qur'an 65:2–3",
    "Whoever is mindful of Allah, He will make a way out for him, and provide for him from where he never expected.",
  ],
  [
    12,
    "hadith",
    "Sahih al-Bukhari 5066, Sahih Muslim 1400",
    "O young people, whoever of you can afford to marry should marry, for it helps lower the gaze and guard chastity. Whoever cannot, let him fast, for it is a shield for him.",
  ],
  [
    13,
    "quran",
    "Qur'an 2:222",
    "Allah loves those who turn back to Him in repentance, and He loves those who keep themselves pure.",
  ],
  [
    14,
    "hadith",
    "Sahih Muslim 2759",
    "Allah stretches out His hand at night to accept the repentance of the one who sinned during the day, and stretches out His hand during the day to accept the repentance of the one who sinned at night.",
  ],
  [
    15,
    "quran",
    "Qur'an 79:40–41",
    "As for the one who feared standing before his Lord and held his soul back from its desires, Paradise will be his home.",
  ],
  [
    16,
    "hadith",
    "Jami' at-Tirmidhi 2499",
    "Every son of Adam makes mistakes, and the best of those who make mistakes are those who repent.",
  ],
  [
    17,
    "quran",
    "Qur'an 2:186",
    "When My servants ask you about Me, I am near. I answer the call of the one who calls on Me.",
  ],
  [
    18,
    "hadith",
    "Jami' at-Tirmidhi 2516",
    "Be mindful of Allah and He will protect you. Be mindful of Allah and you will find Him before you.",
  ],
  [
    19,
    "quran",
    "Qur'an 2:286",
    "Allah does not burden any soul with more than it can bear.",
  ],
  [
    20,
    "hadith",
    "Sahih al-Bukhari 1, Sahih Muslim 1907",
    "Actions are judged by intentions, and every person will have what they intended.",
  ],
  [
    21,
    "quran",
    "Qur'an 25:70",
    "Except those who repent, believe and do good deeds: for them Allah will replace their bad deeds with good ones.",
  ],
  [
    22,
    "quran",
    "Qur'an 2:153",
    "O you who believe, seek help through patience and prayer. Truly, Allah is with the patient.",
  ],
  [
    23,
    "quran",
    "Qur'an 57:4",
    "He is with you wherever you are, and Allah sees what you do.",
  ],
  [24, "quran", "Qur'an 50:16", "We are closer to him than his jugular vein."],
  [
    25,
    "hadith",
    "Sahih al-Bukhari 6491, Sahih Muslim 131",
    "Whoever intends to do a bad deed and does not do it, Allah records it with Him as a complete good deed.",
  ],
  [
    26,
    "quran",
    "Qur'an 7:201",
    "When those who are mindful of Allah are touched by a whisper from Shaytan, they remember Allah, and at once they see clearly.",
  ],
  [
    27,
    "hadith",
    "Sahih Muslim 2564",
    "Allah does not look at your bodies or your appearance, but He looks at your hearts and your deeds.",
  ],
  [
    28,
    "quran",
    "Qur'an 12:33",
    "Yusuf said: My Lord, prison is dearer to me than what they invite me to.",
  ],
  [
    29,
    "hadith",
    "Sahih al-Bukhari 6502",
    "Allah said: My servant keeps coming closer to Me with voluntary deeds until I love him. And when I love him, I become the hearing with which he hears and the sight with which he sees.",
  ],
  [
    30,
    "quran",
    "Qur'an 23:1–5",
    "Successful indeed are the believers: those who are humble in their prayer, who turn away from idle talk, who give charity, and who guard their chastity.",
  ],
  [
    31,
    "quran",
    "Qur'an 4:28",
    "Allah wants to lighten your burden, for mankind was created weak.",
  ],
  [
    32,
    "quran",
    "Qur'an 3:133",
    "Hurry towards forgiveness from your Lord and a Garden as wide as the heavens and the earth, prepared for those who are mindful of Him.",
  ],
  [33, "quran", "Qur'an 96:14", "Does he not know that Allah sees?"],
].map(([id, type, reference, text], index) => ({
  id: id as number,
  type: type as "quran" | "hadith",
  reference: reference as string,
  text_en: text as string,
  status: "needs_review",
  sort_order: index + 1,
}));

export const challenges = [
  "Read one page of Qur'an, slowly, with its meaning.",
  "Pray every prayer on time today.",
  "After one prayer, say SubhānAllāh, Alhamdulillāh and Allāhu Akbar 33 times each.",
  "Train for 30 minutes. A tired body has fewer urges.",
  "No phone in bed tonight. Charge it in another room.",
  "Do one good deed in secret that only Allah sees.",
  "Make dua for someone else by name.",
  "Walk outside for 20 minutes without your phone.",
  "Call your parents and ask how they are.",
  "Say Astaghfirullāh 100 times during the day.",
  "Delete one app or unfollow accounts that pull you back.",
  "Tell one trusted friend you're working on yourself.",
];

export const triggers = [
  "Bored",
  "Alone",
  "Late night",
  "Stressed",
  "Social media",
  "Tired",
  "Phone in bed",
  "Other",
];

export const milestoneMessages: Record<number, string> = {
  0: "You've started. Getting through the next 24 hours is your first win. Keep this page close.",
  1: "Day 1. Deciding is the hardest part, and you've done it. The first days can bring strong urges. That's normal, not a sign you're failing.",
  3: "Three days. Urges may still come in waves. Each wave passes if you don't feed it, usually within minutes.",
  7: "One full week. You've proven to yourself that you can. Many people notice more energy and less guilt by now.",
  14: "Two weeks. For many people urges come less often now. Watch out for 'just one look' thoughts. They're a trap, not a reward.",
  30: "30 days. A real habit is forming. Many people describe clearer thinking, a better mood, and prayer that feels lighter.",
  40: "40 days. Keep your guard up. Confidence is good, carelessness isn't.",
  60: "60 days. The old habit is losing its grip. Put this strength into building something: training, Qur'an, a skill.",
  90: "90 days. Huge. Your brain has had months to learn new patterns. You're not the same person who started.",
  180: "Half a year. Think how many urges you beat to get here. Now help someone else start.",
  365: "One year. Alhamdulillah. Remember the One who helped you get here, and stay humble. The Shaytan doesn't quit.",
};
